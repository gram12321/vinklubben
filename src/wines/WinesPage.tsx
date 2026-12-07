import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Activity, Event, Trip, Wine } from '../shared/types';
import { WineList } from './WineList';

export function WinesPage({ currentEvent, currentActivities, currentWines, trip, setEventForm, setWineForm, setActiveEventId, setSelectedWine }: { currentEvent: Event | undefined; currentActivities: Activity[]; currentWines: Wine[]; trip: Trip; setEventForm: Dispatch<SetStateAction<Event | 'new' | null>>; setWineForm: Dispatch<SetStateAction<Wine | 'new' | null>>; setActiveEventId: Dispatch<SetStateAction<string>>; setSelectedWine: Dispatch<SetStateAction<string | null>> }) {
  const [showAllWines, setShowAllWines] = useState(false);
  const displayingAllWines = showAllWines || !currentEvent;
  const wines = displayingAllWines ? trip.wines : currentWines;
  const activities = displayingAllWines ? trip.activities : currentActivities;
  const hasEventChoices = trip.events.length > 0;

  return <><div className="page-heading"><div><span className="eyebrow">{displayingAllWines ? 'HELE GRUPPEN' : currentEvent?.name.toUpperCase() ?? 'HELE GRUPPEN'}</span><h1>Smagte vine<span className="accent">.</span></h1><p>Vine fra gruppen og jeres events.</p></div><button className="button primary" onClick={() => setWineForm('new')}>＋ Tilføj smagt vin</button></div>
    {hasEventChoices && <div className="event-page-events wine-event-choices" role="group" aria-label="Vælg vine"><button type="button" className={`event-page-event-choice ${showAllWines ? 'selected' : ''}`} aria-pressed={showAllWines} onClick={() => { setShowAllWines(true); setSelectedWine(null); }}>Alle vine</button>{trip.events.map(event => <button key={event.id} type="button" className={`event-page-event-choice ${!showAllWines && event.id === currentEvent?.id ? 'selected' : ''}`} aria-pressed={!showAllWines && event.id === currentEvent?.id} onClick={() => { setShowAllWines(false); setActiveEventId(event.id); setSelectedWine(null); }}>{event.name}</button>)}</div>}
    {wines.length > 0 ? <section><h2>{displayingAllWines ? 'Alle vine' : `Vine fra ${currentEvent?.name ?? ''}`}</h2><WineList key={displayingAllWines ? 'all-wines' : currentEvent?.id ?? 'group-wines'} wines={wines} activities={activities} onSelect={setSelectedWine} /></section> : <div className="empty"><h2>{displayingAllWines ? 'Ingen vine registreret endnu' : 'Ingen vine for eventet endnu'}</h2><p>En vin kan knyttes til en aktivitet, eventet eller hele gruppen.</p><button className="button outline" onClick={() => setWineForm('new')}>＋ Tilføj første vin</button>{!hasEventChoices && <button className="button outline" onClick={() => setEventForm('new')}>Opret event</button>}</div>}
  </>;
}
