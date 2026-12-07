import type { Activity, Answers, CellarWine, Event, Group, Member, Membership, Person, Tasting, Trip, Wine, WineFacts, WineProfile } from '../shared/types';

type Kind = 'event' | 'activity' | 'wine' | 'guess' | 'tasting' | 'cellar' | 'profile';
type WineData = Omit<Wine, 'guesses' | 'tastings'>;
type Contribution<T> = { wineId: string; member: Member; value: T };
type RecordRow = { kind: Kind; id: string; data: unknown };
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export class SharedDataError extends Error {
  constructor(message: string) { super(message); this.name = 'SharedDataError'; }
}

async function request(path: string, options?: RequestInit): Promise<Response> {
  if (!url || !key) throw new SharedDataError('Supabase mangler URL eller publiceringsn?gle.');
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...options, headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...options?.headers },
  });
  if (!response.ok) throw new Error('Der er ikke forbindelse til de fælles data. Prøv igen.');
  return response;
}

async function saveRecord(groupId: string, kind: Kind, id: string, data: unknown, expected: unknown): Promise<boolean> {
  const response = await request('rpc/vinklubben_save_record', { method: 'POST', body: JSON.stringify({ p_group_id: groupId, p_kind: kind, p_id: id, p_data: data, p_expected: expected ?? null }) });
  return await response.json() as boolean;
}

export async function loadTrip(groupId: string): Promise<Trip> {
  const response = await request(`vinklubben_records?select=kind,id,data&group_id=eq.${encodeURIComponent(groupId)}`);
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
  const profiles = rows.filter(row => row.kind === 'profile').map(row => {
    const { name: _legacyName, ...profile } = row.data as WineProfile & { name?: string };
    return profile;
  });
  return { events, activities, wines, cellar, profiles };
}

export function saveEvent(groupId: string, event: Event, previous?: Event): Promise<boolean> {
  return saveRecord(groupId, 'event', event.id, event, previous ?? null);
}
export async function deleteEvent(groupId: string, event: Event, member: Member): Promise<boolean> {
  const response = await request('rpc/vinklubben_delete_event', {
    method: 'POST',
    body: JSON.stringify({ p_group_id: groupId, p_id: event.id, p_member: member, p_expected: event }),
  });
  return await response.json() as boolean;
}
export function saveActivity(groupId: string, activity: Activity, previous?: Activity): Promise<boolean> {
  return saveRecord(groupId, 'activity', activity.id, activity, previous ?? null);
}

function wineData(wine: Wine): WineData {
  const { guesses: _guesses, tastings: _tastings, ...data } = wine;
  return data;
}
export function saveWine(groupId: string, wine: Wine, previous?: Wine): Promise<boolean> {
  return saveRecord(groupId, 'wine', wine.id, wineData(wine), previous ? wineData(previous) : null);
}
export async function deleteWine(groupId: string, wine: Wine, member: Member): Promise<boolean> {
  const response = await request('rpc/vinklubben_delete_wine', {
    method: 'POST',
    body: JSON.stringify({ p_group_id: groupId, p_id: wine.id, p_member: member, p_expected: wineData(wine) }),
  });
  return await response.json() as boolean;
}
export function saveFacts(groupId: string, wine: Wine, facts: WineFacts): Promise<boolean> {
  return saveRecord(groupId, 'wine', wine.id, { ...wineData(wine), facts }, wineData(wine));
}
export function saveGuess(groupId: string, wine: Wine, member: Member, value: Answers): Promise<boolean> {
  const wrap = (v: Answers): Contribution<Answers> => ({ wineId: wine.id, member, value: v });
  const previous = wine.guesses[member];
  return saveRecord(groupId, 'guess', `${wine.id}:${member}`, wrap(value), previous ? wrap(previous) : null);
}
export function saveTasting(groupId: string, wine: Wine, member: Member, value: Tasting): Promise<boolean> {
  const wrap = (v: Tasting): Contribution<Tasting> => ({ wineId: wine.id, member, value: v });
  const previous = wine.tastings[member];
  return saveRecord(groupId, 'tasting', `${wine.id}:${member}`, wrap(value), previous ? wrap(previous) : null);
}
export function saveCellarWine(groupId: string, wine: CellarWine, previous?: CellarWine): Promise<boolean> {
  return saveRecord(groupId, 'cellar', wine.id, wine, previous ?? null);
}

export function saveProfile(groupId: string, profile: WineProfile, previous?: WineProfile): Promise<boolean> {
  return saveRecord(groupId, 'profile', profile.member, profile, previous ?? null);
}

export async function loadDirectory(): Promise<{ people: Person[]; groups: Group[]; memberships: Membership[] }> {
  const [peopleResponse, groupsResponse, membershipsResponse] = await Promise.all([
    request('vinklubben_people?select=id,name&order=name'),
    request('vinklubben_groups?select=id,name&order=name'),
    request('vinklubben_memberships?select=group_id,person_id'),
  ]);
  const people = await peopleResponse.json() as Person[];
  const groups = await groupsResponse.json() as Group[];
  const rows = await membershipsResponse.json() as { group_id: string; person_id: string }[];
  return { people, groups, memberships: rows.map(row => ({ groupId: row.group_id, personId: row.person_id })) };
}

export async function createPerson(name: string): Promise<Person> {
  const person = { id: crypto.randomUUID(), name: name.trim() };
  await request('vinklubben_people', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(person) });
  return person;
}
export async function renamePerson(person: Person, name: string): Promise<boolean> {
  const response = await request(`vinklubben_people?id=eq.${encodeURIComponent(person.id)}&name=eq.${encodeURIComponent(person.name)}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ name: name.trim() }) });
  return (await response.json() as Person[]).length === 1;
}
export async function createGroup(name: string, personId: string): Promise<Group> {
  const group = { id: crypto.randomUUID(), name: name.trim() };
  await request('rpc/vinklubben_create_group', { method: 'POST', body: JSON.stringify({ p_id: group.id, p_name: group.name, p_person_id: personId }) });
  return group;
}
export async function joinGroup(groupId: string, personId: string): Promise<void> {
  await request('vinklubben_memberships', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' }, body: JSON.stringify({ group_id: groupId, person_id: personId }) });
}
