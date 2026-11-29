import type { Activity, Answers, CellarWine, Event, Member, Place, Tasting, Trip, Wine, WineFacts } from './domain';
import { itinerary } from './itinerary';

type Kind = 'event' | 'place' | 'wine' | 'guess' | 'tasting' | 'cellar';
type WineData = Omit<Wine, 'guesses' | 'tastings'>;
type Contribution<T> = { wineId: string; member: Member; value: T };
type RecordRow = { kind: Kind; id: string; data: unknown };
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const defaultEvent: Event = {
  id: 'aarhus-2026', name: 'Aarhus vintur', type: 'Vintur', startDate: '2026-12-04', endDate: '2026-12-05',
  participants: ['Lars', 'Jonathan', 'Steffensen', 'Gram'],
};

async function request(path: string, options?: RequestInit): Promise<Response> {
  if (!url || !key) throw new Error('Supabase er ikke konfigureret.');
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...options, headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...options?.headers },
  });
  if (!response.ok) throw new Error('Der er ikke forbindelse til de fælles data. Prøv igen.');
  return response;
}

async function saveRecord(kind: Kind, id: string, data: unknown, expected: unknown): Promise<boolean> {
  const response = await request('rpc/vinklubben_save_record', { method: 'POST', body: JSON.stringify({ p_kind: kind, p_id: id, p_data: data, p_expected: expected ?? null }) });
  return await response.json() as boolean;
}

export async function loadTrip(): Promise<Trip> {
  const response = await request('vinklubben_records?select=kind,id,data');
  const rows = await response.json() as RecordRow[];
  const places = rows.filter(row => row.kind === 'place').map(row => ({ ...(row.data as Place), eventId: (row.data as Place & { eventId?: string }).eventId ?? defaultEvent.id }));
  const placeById = new Map(places.map(place => [place.id, place]));
  const wines = rows.filter(row => row.kind === 'wine').map(row => {
    const data = row.data as WineData;
    const activityId = data.activityId ?? data.placeId;
    return { ...data, activityId, eventId: data.eventId ?? placeById.get(activityId)?.eventId ?? defaultEvent.id, guesses: {}, tastings: {} } as Wine;
  });
  const byId = new Map(wines.map(wine => [wine.id, wine]));
  for (const row of rows) {
    if (row.kind === 'guess') { const item = row.data as Contribution<Answers>; const wine = byId.get(item.wineId); if (wine) wine.guesses[item.member] = item.value; }
    if (row.kind === 'tasting') { const item = row.data as Contribution<Tasting>; const wine = byId.get(item.wineId); if (wine) wine.tastings[item.member] = item.value; }
  }
  const events = rows.filter(row => row.kind === 'event').map(row => row.data as Event);
  if (!events.length && (places.length || wines.length)) events.push(defaultEvent);
  const cellar = rows.filter(row => row.kind === 'cellar').map(row => {
    const entry = { ...row.data as CellarWine };
    delete entry.eventId;
    return entry;
  });
  return { events, places, wines, cellar, itineraryAdded: true };
}

export async function seedItinerary(): Promise<void> {
  await saveRecord('event', defaultEvent.id, defaultEvent, null);
  for (const place of itinerary) {
    const name = place.name.toLocaleLowerCase('da-DK');
    const type = name.includes('pause') || name.includes('egen hånd') ? 'Pause' : name.includes('padel') ? 'Aktivitet' : name.includes('middag') ? 'Middag' : name.includes('øl') ? 'Bar' : 'Besøg';
    const activity = { ...place, eventId: defaultEvent.id, type };
    await saveRecord('place', activity.id, activity, null);
  }
}

export function saveEvent(event: Event, previous?: Event): Promise<boolean> {
  return saveRecord('event', event.id, event, previous ?? null);
}
export function savePlace(place: Activity, previous?: Activity): Promise<boolean> {
  return saveRecord('place', place.id, place, previous ?? null);
}
export const saveActivity = savePlace;

function wineData(wine: Wine): WineData {
  const { guesses: _guesses, tastings: _tastings, ...data } = wine;
  return data;
}
export function saveWine(wine: Wine, previous?: Wine): Promise<boolean> {
  return saveRecord('wine', wine.id, wineData(wine), previous ? wineData(previous) : null);
}
export function saveFacts(wine: Wine, facts: WineFacts): Promise<boolean> {
  return saveRecord('wine', wine.id, { ...wineData(wine), facts }, wineData(wine));
}
export function saveGuess(wine: Wine, member: Member, value: Answers): Promise<boolean> {
  const wrap = (v: Answers): Contribution<Answers> => ({ wineId: wine.id, member, value: v });
  const previous = wine.guesses[member];
  return saveRecord('guess', `${wine.id}:${member}`, wrap(value), previous ? wrap(previous) : null);
}
export function saveTasting(wine: Wine, member: Member, value: Tasting): Promise<boolean> {
  const wrap = (v: Tasting): Contribution<Tasting> => ({ wineId: wine.id, member, value: v });
  const previous = wine.tastings[member];
  return saveRecord('tasting', `${wine.id}:${member}`, wrap(value), previous ? wrap(previous) : null);
}
export function saveCellarWine(wine: CellarWine, previous?: CellarWine): Promise<boolean> {
  const sharedEntry = { ...wine };
  delete sharedEntry.eventId;
  const previousEntry = previous ? { ...previous } : null;
  if (previousEntry) delete previousEntry.eventId;
  return saveRecord('cellar', wine.id, sharedEntry, previousEntry);
}
