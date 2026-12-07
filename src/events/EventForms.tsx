import { useState } from 'react';
import { usePeople } from '../shared/people';
import type { Activity, Event, Member } from '../shared/types';

const id = () => crypto.randomUUID();

export function EventForm({ event: current, onSave, onCancel }: { event?: Event; onSave: (event: Event) => void; onCancel: () => void }) {
  const { members, nameOf } = usePeople();
  const [draft, setDraft] = useState<Event>(current ?? { id: id(), name: '', type: 'Vintur', startDate: '', endDate: '', participants: [...members] });
  return <form className="panel form-stack compact-form" onSubmit={event => { event.preventDefault(); onSave({ ...draft, name: draft.name.trim() }); }}><div className="section-head"><h3>{current ? 'Redigér event' : 'Opret event'}</h3><button type="button" className="text-button" onClick={onCancel}>Luk</button></div><label>Navn<input required maxLength={100} value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} placeholder="Fx Vintur til Aarhus" /></label><div className="field-grid"><label>Eventtype<input required value={draft.type} onChange={event => setDraft({ ...draft, type: event.target.value })} placeholder="Vintur, smagning …" /></label><label>Fra dato<input required type="date" value={draft.startDate} onChange={event => setDraft({ ...draft, startDate: event.target.value })} /></label><label>Til dato<input required type="date" min={draft.startDate} value={draft.endDate} onChange={event => setDraft({ ...draft, endDate: event.target.value })} /></label></div><div className="field-grid"><label>Fra tidspunkt<input type="time" value={draft.startTime ?? ''} onChange={event => setDraft({ ...draft, startTime: event.target.value })} /></label><label>Til tidspunkt<input type="time" value={draft.endTime ?? ''} onChange={event => setDraft({ ...draft, endTime: event.target.value })} /></label></div><fieldset className="participant-picker"><legend>Deltagere</legend>{members.map(member => <label key={member}><input type="checkbox" checked={draft.participants.includes(member)} onChange={event => setDraft({ ...draft, participants: event.target.checked ? [...draft.participants, member] : draft.participants.filter(name => name !== member) })} />{nameOf(member)}</label>)}</fieldset><button className="button primary">Gem event</button></form>;
}

function normalizePointPlaces(places: Activity['pointPlaces'], members: Member[]): Activity['pointPlaces'] {
  if (!places) return places;
  const groups = new Map<number, Member[]>();
  for (const member of members) {
    const place = places[member];
    if (place) groups.set(place, [...(groups.get(place) ?? []), member]);
  }
  const normalized: NonNullable<Activity['pointPlaces']> = {};
  let nextPlace = 1;
  for (const [place, tiedMembers] of [...groups].sort(([a], [b]) => a - b)) {
    const normalizedPlace = Math.max(place, nextPlace);
    if (normalizedPlace <= 4) for (const member of tiedMembers) normalized[member] = normalizedPlace as 1 | 2 | 3 | 4;
    nextPlace = normalizedPlace + tiedMembers.length;
  }
  return normalized;
}

function blockedPointPlaces(member: Member, places: Activity['pointPlaces'], members: Member[]): Set<number> {
  const counts = new Map<number, number>();
  for (const otherMember of members) {
    if (otherMember === member) continue;
    const place = places?.[otherMember];
    if (place) counts.set(place, (counts.get(place) ?? 0) + 1);
  }
  const blocked = new Set<number>();
  for (const [place, count] of counts) for (let offset = 1; offset < count; offset++) blocked.add(place + offset);
  return blocked;
}

export function ActivityForm({ activity, eventId, onSave, onCancel }: { activity?: Activity; eventId: string; onSave: (activity: Activity) => void; onCancel: () => void }) {
  const { members, nameOf } = usePeople();
  const [draft, setDraft] = useState<Activity>(() => {
    const initial = activity ?? { id: id(), eventId, type: 'Besøg', name: '', date: '', time: '', endTime: '', description: '', status: 'Planlagt', address: '' };
    return { ...initial, pointPlaces: normalizePointPlaces(initial.pointPlaces, members) };
  });
  const placeLabels = ['1. plads', '2. plads', '3. plads', '4. plads'];
  return <form className="panel form-stack compact-form" onSubmit={event => { event.preventDefault(); onSave({ ...draft, name: draft.name.trim(), description: draft.description.trim() }); }}>
    <div className="section-head"><h3>{activity ? 'Redigér aktivitet' : 'Tilføj aktivitet'}</h3><button type="button" className="text-button" onClick={onCancel}>Luk</button></div>
    <label>Aktivitetstype<input required value={draft.type} onChange={event => setDraft({ ...draft, type: event.target.value })} placeholder="Besøg, smagning, middag …" /></label>
    <label>Stednavn<input required maxLength={100} value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} placeholder="Hvor skal vi hen?" /></label>
    <div className="field-grid"><label>Dato<input type="date" value={draft.date ?? ''} onChange={event => setDraft({ ...draft, date: event.target.value })} /></label><label>Fra<input type="time" value={draft.time} onChange={event => setDraft({ ...draft, time: event.target.value })} /></label><label>Til<input type="time" value={draft.endTime ?? ''} onChange={event => setDraft({ ...draft, endTime: event.target.value })} /></label></div>
    <label>Status<select value={draft.status ?? 'Planlagt'} onChange={event => setDraft({ ...draft, status: event.target.value as Activity['status'] })}><option>Planlagt</option><option>Mulighed</option><option>Forespørgsel sendt</option><option>Reserveret</option><option>Bekræftet</option><option>Aflyst</option></select></label>
    <label>Adresse<input value={draft.address ?? ''} onChange={event => setDraft({ ...draft, address: event.target.value })} /></label>
    <div className="field-grid"><label>Kontaktperson hos os<input value={draft.ourContact ?? ''} onChange={event => setDraft({ ...draft, ourContact: event.target.value })} /></label><label>Kontaktperson hos stedet<input value={draft.venueContact ?? ''} onChange={event => setDraft({ ...draft, venueContact: event.target.value })} /></label></div>
    <label>Korrespondance<textarea value={draft.correspondence ?? ''} onChange={event => setDraft({ ...draft, correspondence: event.target.value })} placeholder="Notér aftaler og beskeder med stedet" /></label>
    <label>Øvrige noter<textarea value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} placeholder="Praktisk information …" /></label>
    <fieldset className="participant-picker"><legend>Pointgivende aktivitet</legend>
      <label><input type="checkbox" checked={draft.pointGiving ?? false} onChange={event => setDraft({ ...draft, pointGiving: event.target.checked })} />Aktiviteten giver point til stillingen</label>
      {draft.pointGiving && <><p className="muted small">Ved ligaplacering deles pointene for de besatte pladser: To på 1. deler 15 point, og to på 2. deler 8. Næste placering springer over de besatte pladser.</p><div className="point-place-grid">{members.map(member => {
        const place = draft.pointPlaces?.[member];
        const blockedPlaces = blockedPointPlaces(member, draft.pointPlaces, members);
        return <label className="point-place" key={member}>{nameOf(member)}<select aria-label={`${nameOf(member)} placering`} value={place ?? ''} onChange={event => {
          const pointPlaces = { ...draft.pointPlaces };
          if (event.target.value) pointPlaces[member] = Number(event.target.value) as 1 | 2 | 3 | 4;
          else delete pointPlaces[member];
          setDraft({ ...draft, pointPlaces: normalizePointPlaces(pointPlaces, members) });
        }}><option value="">Ingen placering</option>{placeLabels.map((label, index) => <option key={index + 1} value={index + 1} disabled={blockedPlaces.has(index + 1)}>{label}</option>)}</select></label>;
      })}</div></>}
    </fieldset>
    <button className="button primary">Gem aktivitet</button>
  </form>;
}
