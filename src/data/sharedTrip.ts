import type { Activity, Answers, CellarWine, Event, Member, Tasting, Trip, Wine, WineFacts, WineProfile } from '../shared/types';

type Kind = 'event' | 'activity' | 'wine' | 'guess' | 'tasting' | 'cellar' | 'profile';
type WineData = Omit<Wine, 'guesses' | 'tastings'>;
type Contribution<T> = { wineId: string; member: Member; value: T };
type RecordRow = { kind: Kind; id: string; data: unknown };
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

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
  const activities = rows.filter(row => row.kind === 'activity').map(row => row.data as Activity);
  const wines = rows.filter(row => row.kind === 'wine').map(row => {
    const data = row.data as WineData;
    return { ...data, guesses: {}, tastings: {} } as Wine;
  });
  const byId = new Map(wines.map(wine => [wine.id, wine]));
  for (const row of rows) {
    if (row.kind === 'guess') { const item = row.data as Contribution<Answers>; const wine = byId.get(item.wineId); if (wine) wine.guesses[item.member] = item.value; }
    if (row.kind === 'tasting') { const item = row.data as Contribution<Tasting>; const wine = byId.get(item.wineId); if (wine) wine.tastings[item.member] = item.value; }
  }
  const events = rows.filter(row => row.kind === 'event').map(row => row.data as Event);
  const cellar = rows.filter(row => row.kind === 'cellar').map(row => row.data as CellarWine);
  const profiles = rows.filter(row => row.kind === 'profile').map(row => row.data as WineProfile);
  return { events, activities, wines, cellar, profiles };
}

export function saveEvent(event: Event, previous?: Event): Promise<boolean> {
  return saveRecord('event', event.id, event, previous ?? null);
}
export function saveActivity(activity: Activity, previous?: Activity): Promise<boolean> {
  return saveRecord('activity', activity.id, activity, previous ?? null);
}

function wineData(wine: Wine): WineData {
  const { guesses: _guesses, tastings: _tastings, ...data } = wine;
  return data;
}
export function saveWine(wine: Wine, previous?: Wine): Promise<boolean> {
  return saveRecord('wine', wine.id, wineData(wine), previous ? wineData(previous) : null);
}
export async function deleteWine(wine: Wine, member: Member): Promise<boolean> {
  const response = await request('rpc/vinklubben_delete_wine', {
    method: 'POST',
    body: JSON.stringify({ p_id: wine.id, p_member: member, p_expected: wineData(wine) }),
  });
  return await response.json() as boolean;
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
  return saveRecord('cellar', wine.id, wine, previous ?? null);
}

export function saveProfile(profile: WineProfile, previous?: WineProfile): Promise<boolean> {
  return saveRecord('profile', profile.member, profile, previous ?? null);
}
