import { useEffect, useState } from 'react';
import { usePeople } from '../shared/people';
import { MemberAvatar } from '../ui/MemberAvatar';
import type { PhotoVersions } from '../profiles/memberPhotos';
import { EditButton } from '../ui/EditButton';
import type { Dispatch, SetStateAction } from 'react';
import type { Activity, Event, Wine } from '../shared/types';
import type { Trip } from '../shared/types';
import { saveActivity } from '../data/sharedTrip';
import { ActivityForm } from './EventForms';
export function EventPage({ onDeleteEvent, groupId, photoVersions, currentEvent, currentActivities, currentWines, orderedActivities, trip, activityForm, expandedActivities, setEventForm, setActivityForm, setActiveEventId, setSelectedWine, setTab, setExpandedActivities, saveShared }: { onDeleteEvent: (event: Event) => void; groupId: string; photoVersions: PhotoVersions; currentEvent: Event | undefined; currentActivities: Activity[]; currentWines: Wine[]; orderedActivities: Activity[]; trip: Trip; eventForm: Event | 'new' | null; activityForm: Activity | 'new' | null; expandedActivities: string[]; setEventForm: Dispatch<SetStateAction<Event | 'new' | null>>; setActivityForm: Dispatch<SetStateAction<Activity | 'new' | null>>; setActiveEventId: (id: string) => void; setSelectedWine: Dispatch<SetStateAction<string | null>>; setTab: (tab: 'wines') => void; setExpandedActivities: Dispatch<SetStateAction<string[]>>; saveShared: (action: () => Promise<boolean>) => Promise<boolean> }) {
  const { members, nameOf } = usePeople();
  const [cardOpenOverrides, setCardOpenOverrides] = useState<Record<string, boolean>>({});
  const eventEndDate = currentEvent?.endDate || currentEvent?.startDate;
  const eventIsPast = Boolean(eventEndDate && eventEndDate < new Date().toLocaleDateString('sv-SE'));
  useEffect(() => setCardOpenOverrides({}), [currentEvent?.id]);
  return <>  {!currentEvent && <div className="empty"><h2>Ingen events endnu</h2><p>Opret et event for at komme i gang.</p><button className="button primary" onClick={() => setEventForm('new')}>Opret event</button></div>}
  {currentEvent && <><header className="event-page-header"><div className="event-page-topline"><span className="eyebrow">Event · {currentEvent.type}</span><button className="text-button" onClick={() => setEventForm('new')}>＋ Opret event</button></div><h1>{currentEvent.name}<span className="accent">.</span></h1><div className="event-page-event-meta"><span>{currentEvent.startDate || 'Dato åben'}{currentEvent.endDate && currentEvent.endDate !== currentEvent.startDate ? ` – ${currentEvent.endDate}` : ''}</span><EditButton label="Redigér event" onClick={() => setEventForm(currentEvent)} /><button type="button" className="text-button" onClick={() => onDeleteEvent(currentEvent)}>Slet event</button></div>{trip.events.length > 1 && <div className="event-page-events" role="group" aria-label="Vælg event">{trip.events.map(event => <button key={event.id} type="button" className={`event-page-event-choice ${event.id === currentEvent.id ? 'selected' : ''}`} aria-pressed={event.id === currentEvent.id} onClick={() => { setActiveEventId(event.id); setSelectedWine(null); setActivityForm(null); }}>{event.name}</button>)}</div>}</header><div className="event-page-activities-heading"><div><h2>Aktiviteter</h2><p>{currentActivities.length} {currentActivities.length === 1 ? 'aktivitet' : 'aktiviteter'}</p></div><button className="button primary" onClick={() => setActivityForm('new')}>＋ Tilføj aktivitet</button></div>{activityForm && <ActivityForm key={activityForm === 'new' ? 'new' : activityForm.id} activity={activityForm === 'new' ? undefined : activityForm} eventId={currentEvent.id} onCancel={() => setActivityForm(null)} onSave={async next => { if (await saveShared(() => saveActivity(groupId, next, activityForm === 'new' ? undefined : activityForm))) setActivityForm(null); }} />}{currentActivities.length === 0 ? <div className="empty"><span>✳</span><h2>Eventet mangler aktiviteter</h2><p>Tilføj det første sted eller programpunkt.</p><button className="button outline" onClick={() => setActivityForm('new')}>＋ Tilføj aktivitet</button></div> : <div className="timeline">{orderedActivities.map((activity, index) => {
    const activityWines = currentWines.filter(item => item.activityId === activity.id);
    const expanded = expandedActivities.includes(activity.id);
    const cardOpen = cardOpenOverrides[activity.id] ?? !eventIsPast;
    const hasDetails = Boolean(activity.description || activity.ourContact || activity.venueContact || activity.correspondence);
    return <article className="activity-card" key={activity.id}>
      <div className="activity-number">{String(index + 1).padStart(2, '0')}</div>
      <div className="activity-card-content">
        <div className="activity-heading"><div className="activity-meta"><span className="eyebrow">{activity.date ? new Intl.DateTimeFormat('da-DK', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${activity.date}T12:00:00Z`)) : 'Dato ikke angivet'} · {activity.time ? `${activity.time}${activity.endTime ? `–${activity.endTime}` : ''}` : 'Tidspunkt åbent'}</span><span className="activity-kind">{activity.type}</span></div><div className="activity-heading-actions">{activity.status && <span className={`event-status ${activity.status === 'Bekræftet' ? 'confirmed' : ''}`}>{activity.status}</span>}<EditButton label={`Redigér ${activity.name}`} onClick={() => setActivityForm(activity)} /></div></div>
        <h2>{activity.name}</h2>
        <button type="button" className="activity-card-toggle" aria-expanded={cardOpen} aria-label={`${cardOpen ? 'Minimér' : 'Vis'} ${activity.name}`} onClick={() => setCardOpenOverrides(current => ({ ...current, [activity.id]: !cardOpen }))}>{cardOpen ? 'Minimér aktivitet' : 'Vis aktivitet'}</button>
        {cardOpen && <div id={`activity-content-${activity.id}`} className="activity-card-expanded">
        {activity.pointGiving && <div className="activity-points"><strong className="activity-points-badge">&#10022; Pointgivende aktivitet</strong>{members.some(member => activity.pointPlaces?.[member]) && <div className="activity-results" aria-label="Aktivitetens placeringer">{members.filter(member => activity.pointPlaces?.[member]).sort((a, b) => activity.pointPlaces![a]! - activity.pointPlaces![b]!).map(member => <div className="activity-result" key={member}><span className="activity-result-place">{activity.pointPlaces![member]}.</span><MemberAvatar member={member} small version={photoVersions[member]?.app} /><span>{nameOf(member)}</span></div>)}</div>}</div>}
        {activity.address && <p className="event-address">{activity.address}</p>}
        {hasDetails && <div className="activity-details" id={`activity-details-${activity.id}`}>
          <button type="button" className="activity-description-toggle" aria-expanded={expanded} aria-controls={`activity-details-${activity.id}`} onClick={() => setExpandedActivities(current => expanded ? current.filter(id => id !== activity.id) : [...current, activity.id])}><span className={expanded ? 'activity-description' : 'activity-description activity-preview'}>{activity.description || 'Oplysninger om aktiviteten'}</span></button>
          {expanded && <div className="activity-full" id={`activity-more-${activity.id}`}>{activity.ourContact && <small>Klubbens kontakt: {activity.ourContact}</small>}{activity.venueContact && <small>Stedets kontakt: {activity.venueContact}</small>}{activity.correspondence && <div className="activity-correspondence"><strong>Korrespondance</strong><p>{activity.correspondence}</p></div>}</div>}
        </div>}
        <div className="activity-wines"><small>{activityWines.length} {activityWines.length === 1 ? 'vin smagt' : 'vine smagt'}</small>{activityWines.map(item => <button className="activity-wine-thumb" key={item.id} title={item.name || 'Den hemmelige flaske'} aria-label={`Open ${item.name || 'den hemmelige flaske'}`} onClick={() => { setSelectedWine(item.id); setTab('wines'); window.scrollTo(0, 0); }}>{item.photo ? <img src={item.photo} alt="" /> : <span aria-hidden="true">&#9823;</span>}</button>)}</div>
        </div>}
      </div>

    </article>;
  })}</div>}</>}</>;
}
