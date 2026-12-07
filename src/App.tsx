import { useEffect, useRef, useState } from 'react';
import { members } from './shared/catalog';
import { emptyTrip } from './shared/defaults';
import { pointAwards, scores } from './scores/scoring';
import { loadTrip, saveCellarWine, saveEvent, saveGuess, saveProfile, saveTasting, saveWine, deleteWine } from './data/sharedTrip';
import type { Activity, Answers, CellarWine, Event, Member, Tasting, Trip, Wine } from './shared/types';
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
  try { const value = localStorage.getItem(identityKey); return members.find(member => member === value) ?? null; } catch { return null; }
}

export default function App() {
  const [trip, setTrip] = useState<Trip>(emptyTrip);
  const [connected, setConnected] = useState(false);
  const busy = useRef(false);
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
    const next = await loadTrip();
        if (active) { setTrip(next); setActiveEventId(current => next.events.some(event => event.id === current) ? current : next.events[0]?.id ?? ''); setConnected(true); }
      } catch { if (active) setConnected(false); }
    }
    void refresh();
    const timer = window.setInterval(() => { void refresh(); }, 10000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);
  async function saveShared(action: () => Promise<boolean>): Promise<boolean> {
    if (busy.current) { setError('En anden gemning er i gang. Prøv igen om et øjeblik.'); return false; }
    if (!connected) { setError('Ingen forbindelse til de fælles data. Prøv igen, når forbindelsen er tilbage.'); return false; }
    busy.current = true; setError('');
    try {
      const success = await action();
      if (!success) { setError('En anden har ændret posten, mens du redigerede. Kopiér dine ændringer, og åbn posten igen for at prøve på ny.'); return false; }
      try { setTrip(await loadTrip()); } catch { setError('Gemt, men listen kunne ikke opdateres. Genindlæs siden for at se ændringen.'); }
      return true;
    } catch { setError('Kunne ikke gemme. Kontrollér forbindelsen, og prøv igen. Dine indtastninger står stadig i formularen.'); return false; }
    finally { busy.current = false; }
  }
  const today = new Date();
  const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const nextEvent = [...trip.events].filter(event => event.startDate && (event.endDate || event.startDate) >= localDate).sort((a, b) => a.startDate.localeCompare(b.startDate) || (a.startTime || '').localeCompare(b.startTime || ''))[0];
  const currentEvent = trip.events.find(event => event.id === activeEventId) ?? trip.events[0];
  const currentActivities = currentEvent ? trip.activities.filter(activity => activity.eventId === currentEvent.id) : [];
  const currentWines = currentEvent ? trip.wines.filter(item => item.eventId === currentEvent.id) : [];
  const currentCellar = trip.cellar;
  const wine = currentWines.find(item => item.id === selectedWine);
  const orderedActivities = [...currentActivities].sort((a, b) =>
    (a.date || '9999').localeCompare(b.date || '9999') ||
    (a.time || '99:99').localeCompare(b.time || '99:99'),
  );
  const ranking = members.map(name => ({ name, points: scores(trip)[name] })).sort((a, b) => b.points - a.points);
  const awards = pointAwards(trip);
  const [profileTarget, setProfileTarget] = useState<Member | null>(null);
  function updatePhotoVersion(photoMember: Member, purpose: ProfilePhotoPurpose, version: number) {
    setPhotoVersions(current => ({ ...current, [photoMember]: { ...current[photoMember], [purpose]: version } }));
  }
  function navigate(next: Tab) { setTab(next); setSelectedWine(null); setActivityForm(null); setEventForm(null); setCellarForm(null); setWineForm(null); setCameraPhoto(null); window.scrollTo(0, 0); }
  function openNextEvent() { if (nextEvent) setActiveEventId(nextEvent.id); navigate('plan'); }
  if (!member) return <Identity setMember={setMember} photoVersions={photoVersions} />;
  return <div className="app-shell"><TopBar member={member} photoVersions={photoVersions} navigate={navigate} /><main className="main-content">{error && <p className="error banner" role="alert">{error}</p>}
  {eventForm ? <EventForm key={eventForm === 'new' ? 'new' : eventForm.id} event={eventForm === 'new' ? undefined : eventForm} onCancel={() => setEventForm(null)} onSave={async next => { if (await saveShared(() => saveEvent(next, eventForm === 'new' ? undefined : eventForm))) { setActiveEventId(next.id); setEventForm(null); setTab('plan'); } }} /> : cellarForm ? <CellarForm key={cellarForm === 'new' ? 'new' : cellarForm.id} item={cellarForm === 'new' ? undefined : cellarForm} wines={trip.wines} cellar={trip.cellar} onCancel={() => setCellarForm(null)} onSave={async next => { if (await saveShared(() => saveCellarWine(next, cellarForm === 'new' ? undefined : cellarForm))) setCellarForm(null); }} /> : wineForm ? <WineForm key={wineForm === 'new' ? `new-${cameraPhotoVersion}` : wineForm.id} initialPhoto={wineForm === 'new' ? cameraPhoto : null} activities={trip.activities} events={trip.events} wines={trip.wines} cellar={trip.cellar} eventId={currentEvent?.id ?? ''} wine={wineForm === 'new' ? undefined : wineForm} member={member} onCancel={() => { setWineForm(null); setCameraPhoto(null); }} onSave={async next => { if (await saveShared(() => saveWine(next, wineForm === 'new' ? undefined : wineForm))) { setActiveEventId(next.eventId); setWineForm(null); setCameraPhoto(null); setSelectedWine(next.id); setTab('wines'); } }} /> : wine && tab === 'wines' ? <WineDetail key={`${wine.id}-${member}`} wine={wine} activity={trip.activities.find(activity => activity.id === wine.activityId)} member={member} onBack={() => setSelectedWine(null)} onChange={(kind, original, value) => saveShared(() => kind === 'guess' ? saveGuess(original, member, value as Answers) : saveTasting(original, member, value as Tasting))} onEdit={() => setWineForm(wine)} onDelete={async () => { if (window.confirm(`Slet ${wine.name || 'den hemmelige flaske'} og dens relaterede gæt og smagsvurderinger?`) && await saveShared(() => deleteWine(wine, member))) setSelectedWine(null); }} /> : <>
  {tab === 'home' && <HomePage member={member} nextEvent={nextEvent} currentEvent={currentEvent} currentWines={currentWines} openNextEvent={openNextEvent} navigate={navigate} />}
  {tab === 'plan' && <PlanPage photoVersions={photoVersions} currentEvent={currentEvent} currentActivities={currentActivities} currentWines={currentWines} orderedActivities={orderedActivities} trip={trip} eventForm={eventForm} activityForm={activityForm} expandedActivities={expandedActivities} setEventForm={setEventForm} setActivityForm={setActivityForm} setActiveEventId={setActiveEventId} setSelectedWine={setSelectedWine} setTab={setTab} setExpandedActivities={setExpandedActivities} saveShared={saveShared} />}
  {tab === 'wines' && <WinesPage currentEvent={currentEvent} currentActivities={currentActivities} currentWines={currentWines} trip={trip} setEventForm={setEventForm} setWineForm={setWineForm} setActiveEventId={setActiveEventId} setSelectedWine={setSelectedWine} navigate={navigate} />}
  {tab === 'cellar' && <CellarPage currentCellar={currentCellar} wines={trip.wines} setCellarForm={setCellarForm} />}
  {tab === 'scores' && <ScoresPage ranking={ranking} member={member} photoVersions={photoVersions} awards={awards} onOpenProfile={target => { setProfileTarget(target); navigate('profiles'); }} />}
  {tab === 'profiles' && <Profiles key={profileTarget ?? member} current={profileTarget ?? member} profiles={trip.profiles} onSave={(profile, previous) => saveShared(() => saveProfile(profile, previous))} onSwitch={() => setMember(null)} photoVersions={photoVersions} onPhotoUpdated={updatePhotoVersion} />}
  </>}</main><BottomNav tab={tab} navigate={navigate} onPhoto={file => { navigate('wines'); setCameraPhoto(file); setCameraPhotoVersion(version => version + 1); setWineForm('new'); }} /></div>;
}
