import type { Dispatch, SetStateAction } from 'react';
import type { Activity, Event, Trip, Wine } from '../shared/types';
import { WineList } from './WineList';

export function WinesPage({ currentEvent, currentActivities, currentWines, groupWines, trip, setEventForm, setWineForm, setActiveEventId, setSelectedWine }: { currentEvent: Event | undefined; currentActivities: Activity[]; currentWines: Wine[]; groupWines: Wine[]; trip: Trip; setEventForm: Dispatch<SetStateAction<Event | 'new' | null>>; setWineForm: Dispatch<SetStateAction<Wine | 'new' | null>>; setActiveEventId: Dispatch<SetStateAction<string>>; setSelectedWine: Dispatch<SetStateAction<string | null>> }) {
  return <><div className="page-heading"><div><span className="eyebrow">{currentEvent?.name.toUpperCase() ?? 'HELE GRUPPEN'}</span><h1>Smagte vine<span className="accent">.</span></h1><p>Vine fra gruppen og jeres events.</p></div><button className="button primary" onClick={() => setWineForm('new')}>＋ Tilføj smagt vin</button></div>
    {currentEvent && <div className="event-switch"><label>Vælg event<select value={currentEvent.id} onChange={event => { setActiveEventId(event.target.value); setSelectedWine(null); }}>{trip.events.map(event => <option key={event.id} value={event.id}>{event.name}</option>)}</select></label></div>}
    {groupWines.length > 0 && <section><h2>Vine for hele gruppen</h2><WineList key="group-wines" wines={groupWines} activities={[]} onSelect={setSelectedWine} /></section>}
    {currentEvent ? currentWines.length > 0 ? <section><h2>Vine fra {currentEvent.name}</h2><WineList key={currentEvent.id} wines={currentWines} activities={currentActivities} onSelect={setSelectedWine} /></section> : <div className="empty"><h2>Ingen vine for eventet endnu</h2><p>En vin kan knyttes til en aktivitet, eventet eller hele gruppen.</p><button className="button outline" onClick={() => setWineForm('new')}>＋ Tilføj første vin</button></div> : groupWines.length === 0 && <div className="empty"><h2>Ingen vine registreret endnu</h2><p>Tilføj en vin til gruppen, eller opret et event.</p><button className="button outline" onClick={() => setEventForm('new')}>Opret event</button></div>}
  </>;
}
