import { useEffect, useRef, useState } from 'react';
import { People, peopleContext } from './shared/people';
import { emptyTrip } from './shared/defaults';
import { pointAwards, scores } from './scores/scoring';
import { SharedDataError, loadTrip, loadDirectory, createPerson, createGroup, joinGroup, renamePerson, saveCellarWine, saveEvent, saveGuess, saveProfile, saveTasting, saveWine, deleteWine, deleteEvent } from './data/sharedTrip';
import type { Activity, Answers, CellarWine, Event, Group, Member, Membership, Person, Tasting, Trip, Wine } from './shared/types';
import type { PhotoVersions, ProfilePhotoPurpose } from './profiles/memberPhotos';
import { Profiles } from './profiles/Profiles';
import { HomePage } from './home/HomePage';
import { PlanPage } from './events/PlanPage';
import { WinesPage } from './wines/WinesPage';
import { CellarPage } from './cellar/CellarPage';
import { ScoresPage } from './scores/ScoresPage';
import { EventForm } from './events/EventForms';
import { CellarForm } from './cellar/CellarForm';
import { WineForm, WineDetail } from './wines/Forms';
import { Identity } from './ui/Identity';
import { BottomNav, TopBar } from './ui/Navigation';
import type { Tab } from './ui/Navigation';

const identityKey = 'vinklubben-member';
function readMember(): Member | null {
  try { return localStorage.getItem(identityKey); } catch { return null; }
}

export default function App() {
  const [people, setPeople] = useState<Person[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [directoryReady, setDirectoryReady] = useState(false);
  const [connectionError, setConnectionError] = useState(false);
  const [connectionMessage, setConnectionMessage] = useState('');
  const [loadedGroupId, setLoadedGroupId] = useState<string | null>(null);
  const [groupId, setGroupId] = useState<string | null>(null);
  const [trip, setTrip] = useState<Trip>(emptyTrip);
  const [connected, setConnected] = useState(false);
  const busy = useRef(false);
  const [busyState, setBusyState] = useState(false);
  const [member, setMember] = useState<Member | null>(readMember);
  const [photoVersions, setPhotoVersions] = useState<PhotoVersions>({});
  const [tab, setTab] = useState<Tab>('home');
  const [activeEventId, setActiveEventId] = useState('');
  const [selectedWine, setSelectedWine] = useState<string | null>(null);
  const [expandedActivities, setExpandedActivities] = useState<string[]>([]);
  const [activityForm, setActivityForm] = useState<Activity | 'new' | null>(null);
  const [eventForm, setEventForm] = useState<Event | 'new' | null>(null);
  const [cellarForm, setCellarForm] = useState<CellarWine | 'new' | null>(null);
  const [wineForm, setWineForm] = useState<Wine | 'new' | null>(null);
  const [cameraPhoto, setCameraPhoto] = useState<File | null>(null);
  const [cameraPhotoVersion, setCameraPhotoVersion] = useState(0);
  const [error, setError] = useState('');
  useEffect(() => { try { if (member) localStorage.setItem(identityKey, member); else localStorage.removeItem(identityKey); } catch { setError('Identiteten kunne ikke gemmes på denne enhed.'); } }, [member]);
  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const directory = await loadDirectory();
        const next = groupId ? await loadTrip(groupId) : null;
        if (active) { setPeople(directory.people); setGroups(directory.groups); setMemberships(directory.memberships); setDirectoryReady(true); setConnectionError(false); setConnectionMessage(''); if (next) { setTrip(next); setLoadedGroupId(groupId); setActiveEventId(current => next.events.some(event => event.id === current) ? current : [...next.events].filter(event => event.startDate && (event.endDate || event.startDate) >= localDate).sort((a, b) => a.startDate.localeCompare(b.startDate) || (a.startTime || '').localeCompare(b.startTime || ''))[0]?.id ?? next.events[0]?.id ?? ''); } setConnected(true); }
      } catch (error) { if (active) { setConnected(false); setDirectoryReady(false); setConnectionError(true); setConnectionMessage(error instanceof SharedDataError ? error.message : 'Ukendt fejl ved l\u00e6sning af Supabase-data.'); } }
    }
    void refresh();
    const timer = window.setInterval(() => { void refresh(); }, 10000);
    return () => { active = false; window.clearInterval(timer); };
  }, [groupId]);
  async function saveShared(action: () => Promise<boolean>): Promise<boolean> {
    if (busy.current) { setError('En anden gemning er i gang. Prøv igen om et øjeblik.'); return false; }
    if (!connected) { setError('Ingen forbindelse til de fælles data. Prøv igen, når forbindelsen er tilbage.'); return false; }
    busy.current = true; setBusyState(true); setError('');
    try {
      const success = await action();
      if (!success) { setError('En anden har ændret posten, mens du redigerede. Kopiér dine ændringer, og åbn posten igen for at prøve på ny.'); return false; }
      try { setTrip(await loadTrip(groupId!)); } catch { setError('Gemt, men listen kunne ikke opdateres. Genindlæs siden for at se ændringen.'); }
      return true;
    } catch { setError('Kunne ikke gemme. Kontrollér forbindelsen, og prøv igen. Dine indtastninger står stadig i formularen.'); return false; }
    finally { busy.current = false; setBusyState(false); }
  }
  const today = new Date();
  const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const nextEvent = [...trip.events].filter(event => event.startDate && (event.endDate || event.startDate) >= localDate).sort((a, b) => a.startDate.localeCompare(b.startDate) || (a.startTime || '').localeCompare(b.startTime || ''))[0];
  const currentEvent = trip.events.find(event => event.id === activeEventId) ?? trip.events[0];
  const currentActivities = currentEvent ? trip.activities.filter(activity => activity.eventId === currentEvent.id) : [];
  const currentWines = currentEvent ? trip.wines.filter(item => item.eventId === currentEvent.id) : [];
  const groupWines = trip.wines.filter(item => !item.eventId);
  const currentCellar = trip.cellar;
  const wine = trip.wines.find(item => item.id === selectedWine);
  const orderedActivities = [...currentActivities].sort((a, b) =>
    (a.date || '9999').localeCompare(b.date || '9999') ||
    (a.time || '99:99').localeCompare(b.time || '99:99'),
  );
  const members = memberships.filter(item => item.groupId === groupId).map(item => item.personId);
  const peopleValue = peopleContext(people, members);
  const totals = scores(trip, members, peopleValue.nameOf);
  const ranking = members.map(name => ({ name, points: totals[name] })).sort((a, b) => b.points - a.points);
  const awards = pointAwards(trip, members, peopleValue.nameOf);
  const [profileTarget, setProfileTarget] = useState<Member | null>(null);
  function updatePhotoVersion(photoMember: Member, purpose: ProfilePhotoPurpose, version: number) {
    setPhotoVersions(current => ({ ...current, [photoMember]: { ...current[photoMember], [purpose]: version } }));
  }
  function navigate(next: Tab) { if (next === 'profiles' || next === 'person') setProfileTarget(null); setTab(next); setSelectedWine(null); setActivityForm(null); setEventForm(null); setCellarForm(null); setWineForm(null); setCameraPhoto(null); window.scrollTo(0, 0); }
  function openNextEvent() { if (nextEvent) setActiveEventId(nextEvent.id); navigate('plan'); }
  function selectEvent(id: string) {
    setActiveEventId(id);
    const event = trip.events.find(item => item.id === id);
    if (event && (event.endDate || event.startDate) < localDate) setExpandedActivities([]);
  }
  if (!member || !groupId) return <Identity people={people} groups={groups} memberships={memberships} member={member} setMember={value => { setMember(value); setGroupId(null); setLoadedGroupId(null); }} selectGroup={setGroupId} photoVersions={photoVersions} connected={directoryReady} connectionError={connectionError} connectionMessage={connectionMessage} createPerson={async name => { const person = await createPerson(name); setPeople(current => [...current, person]); setMember(person.id); }} createGroup={async name => { const group = await createGroup(name, member!); setGroups(current => [...current, group]); setMemberships(current => [...current, { groupId: group.id, personId: member! }]); setGroupId(group.id); }} joinGroup={async id => { await joinGroup(id, member!); setMemberships(current => current.some(item => item.groupId === id && item.personId === member) ? current : [...current, { groupId: id, personId: member! }]); setGroupId(id); }} />;
  if (loadedGroupId !== groupId) return <main className="identity"><div className="identity-inner"><p role="status">{connectionError ? `Gruppens data kunne ikke indl\u00e6ses: ${connectionMessage}` : 'Indl\u00e6ser gruppens data \u2026'}</p><button className="button outline" onClick={() => { setGroupId(null); setLoadedGroupId(null); }}>Vælg en anden gruppe</button></div></main>;
  return <People.Provider value={peopleValue}><div className="app-shell"><TopBar member={member} photoVersions={photoVersions} navigate={navigate} groupName={groups.find(group => group.id === groupId)?.name ?? ''} switchDisabled={busyState} onSwitchGroup={() => { setGroupId(null); setLoadedGroupId(null); setTrip(emptyTrip()); setProfileTarget(null); navigate('home'); }} /><main className="main-content">{error && <p className="error banner" role="alert">{error}</p>}
  {eventForm ? <EventForm key={eventForm === 'new' ? 'new' : eventForm.id} event={eventForm === 'new' ? undefined : eventForm} onCancel={() => setEventForm(null)} onSave={async next => { if (await saveShared(() => saveEvent(groupId, next, eventForm === 'new' ? undefined : eventForm))) { setActiveEventId(next.id); setEventForm(null); setTab('plan'); } }} /> : cellarForm ? <CellarForm key={cellarForm === 'new' ? 'new' : cellarForm.id} item={cellarForm === 'new' ? undefined : cellarForm} wines={trip.wines} cellar={trip.cellar} onCancel={() => setCellarForm(null)} onSave={async next => { if (await saveShared(() => saveCellarWine(groupId, next, cellarForm === 'new' ? undefined : cellarForm))) setCellarForm(null); }} /> : wineForm ? <WineForm key={wineForm === 'new' ? `new-${cameraPhotoVersion}` : wineForm.id} initialPhoto={wineForm === 'new' ? cameraPhoto : null} activities={trip.activities} events={trip.events} wines={trip.wines} cellar={trip.cellar} eventId={currentEvent?.id ?? ''} wine={wineForm === 'new' ? undefined : wineForm} member={member} onCancel={() => { setWineForm(null); setCameraPhoto(null); }} onSave={async next => { if (await saveShared(() => saveWine(groupId, next, wineForm === 'new' ? undefined : wineForm))) { setActiveEventId(next.eventId); setWineForm(null); setCameraPhoto(null); setSelectedWine(next.id); setTab('wines'); } }} /> : wine && tab === 'wines' ? <WineDetail key={`${wine.id}-${member}`} wine={wine} activity={trip.activities.find(activity => activity.id === wine.activityId)} member={member} onBack={() => setSelectedWine(null)} onChange={(kind, original, value) => saveShared(() => kind === 'guess' ? saveGuess(groupId, original, member, value as Answers) : saveTasting(groupId, original, member, value as Tasting))} onEdit={() => setWineForm(wine)} onDelete={async () => { if (window.confirm(`Slet ${wine.name || 'den hemmelige flaske'} og dens relaterede gæt og smagsvurderinger?`) && await saveShared(() => deleteWine(groupId, wine, member))) setSelectedWine(null); }} /> : <>
  {tab === 'home' && <HomePage member={member} nextEvent={nextEvent} currentEvent={currentEvent} currentWines={currentWines} openNextEvent={openNextEvent} navigate={navigate} />}
  {tab === 'plan' && <PlanPage onDeleteEvent={async event => { if (window.confirm(`Slet eventet "${event.name}"? Alle eventets aktiviteter, vine, gæt og smagsvurderinger slettes også. Dette kan ikke fortrydes. Vinkælderen bevares.`) && await saveShared(() => deleteEvent(groupId, event, member))) { setActiveEventId(''); setActivityForm(null); setSelectedWine(null); setExpandedActivities([]); } }} groupId={groupId} photoVersions={photoVersions} currentEvent={currentEvent} currentActivities={currentActivities} currentWines={currentWines} orderedActivities={orderedActivities} trip={trip} eventForm={eventForm} activityForm={activityForm} expandedActivities={expandedActivities} setEventForm={setEventForm} setActivityForm={setActivityForm} setActiveEventId={selectEvent} setSelectedWine={setSelectedWine} setTab={setTab} setExpandedActivities={setExpandedActivities} saveShared={saveShared} />}
  {tab === 'wines' && <WinesPage currentEvent={currentEvent} currentActivities={currentActivities} currentWines={currentWines} groupWines={groupWines} trip={trip} setEventForm={setEventForm} setWineForm={setWineForm} setActiveEventId={setActiveEventId} setSelectedWine={setSelectedWine} navigate={navigate} />}
  {tab === 'cellar' && <CellarPage currentCellar={currentCellar} wines={trip.wines} setCellarForm={setCellarForm} />}
  {tab === 'scores' && <ScoresPage ranking={ranking} member={member} photoVersions={photoVersions} awards={awards} onOpenProfile={target => { navigate('profiles'); setProfileTarget(target); }} />}
  {(tab === 'profiles' || tab === 'person') && <Profiles mode={tab} actor={member} key={`${tab}-${profileTarget ?? member}`} current={profileTarget ?? member} profiles={trip.profiles} onSave={(profile, previous) => saveShared(() => saveProfile(groupId, profile, previous))} onSwitch={() => { if (busy.current) return; setMember(null); setGroupId(null); setLoadedGroupId(null); setTrip(emptyTrip()); }} onRename={async (id, name) => { const person = people.find(item => item.id === id); if (!person || id !== member || !name) return false; try { const ok = await renamePerson(person, name); if (ok) setPeople(current => current.map(item => item.id === id ? { ...item, name } : item)); else setError('Navnet er blevet ændret af en anden. Prøv igen.'); return ok; } catch { setError('Kunne ikke gemme navnet.'); return false; } }} photoVersions={photoVersions} onPhotoUpdated={updatePhotoVersion} />}
  </>}</main><BottomNav tab={tab} navigate={navigate} onPhoto={file => { navigate('wines'); setCameraPhoto(file); setCameraPhotoVersion(version => version + 1); setWineForm('new'); }} /></div></People.Provider>;
}
