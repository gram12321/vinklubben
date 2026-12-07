import { useEffect, useRef, useState } from 'react';
import { usePeople } from '../shared/people';
import type { FormEvent } from 'react';
import '../css/wine-detail.css';
import { characteristics, noteGroups } from '../shared/catalog';
import { blankAnswers, blankFacts } from '../shared/defaults';
import type { Activity, Answers, CellarWine, Event, Member, Tasting, Wine, WineFacts } from '../shared/types';
import { WineSheet } from './WineSheet';
import { WineCharts } from './WineCharts';
import { WineFields } from './WineFields';
import { grapeBlends } from './wineCatalog';

const id = () => crypto.randomUUID();
function guessSummary(guess: Answers): string {
  const fields = [['country', 'Land'], ['region', 'Region'], ['producer', 'Producent'], ['vintage', 'Årgang'], ['oakMonths', 'Fadlagring']] as const;
  const preset = grapeBlends.find(item => item.id === guess.grapeBlend);
  const blend = preset?.label ?? guess.grapeBlend;
  const extraGrapes = guess.grapes.filter(grape => !preset?.grapes.some(base => base.toLocaleLowerCase('da-DK') === grape.toLocaleLowerCase('da-DK')));
  const grapes = guess.grapes.length ? [`Druer: ${[blend, ...extraGrapes].filter(Boolean).join(', ')}`] : blend ? [`Blend: ${blend}`] : [];
  return [...grapes, ...fields.flatMap(([key, label]) => guess[key] ? [`${label}: ${guess[key]}${key === 'oakMonths' ? ' mdr.' : ''}`] : []), ...(guess.price ? [`Pris: ${guess.price} kr.`] : []), ...Object.entries(guess.characteristics ?? {}).map(([name, rating]) => `${name}: ${rating}/10`)].join(' · ');
}
export function WineForm({ activities, events, eventId: initialEventId, wines, cellar, wine, initialPhoto, member, onSave, onCancel }: { initialPhoto?: File | null; activities: Activity[]; events: Event[]; eventId: string; wines: Wine[]; cellar: CellarWine[]; wine?: Wine; member: Member; onSave: (wine: Wine) => void; onCancel: () => void }) {
  const [wineId] = useState(() => wine?.id ?? id());
  const [name, setName] = useState(wine?.name ?? '');
  const [eventId, setEventId] = useState(wine?.eventId ?? initialEventId);
  const [activityId, setActivityId] = useState(wine?.activityId ?? '');
  const [description, setDescription] = useState(wine?.description ?? '');
  const [photo, setPhoto] = useState(wine?.photo ?? '');
  const [blind, setBlind] = useState(wine?.blind ?? false);
  const [facts, setFacts] = useState<WineFacts>({ ...blankFacts(), ...wine?.facts });
  const [photoError, setPhotoError] = useState('');
  useEffect(() => { if (initialPhoto) loadPhoto(initialPhoto); }, [initialPhoto]);
  function loadPhoto(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setPhotoError('Vælg et billede.'); return; }
    const reader = new FileReader();
    reader.onerror = () => setPhotoError('Billedet kunne ikke læses.');
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => setPhotoError('Billedet kunne ikke læses.');
      image.onload = () => {
        const canvas = document.createElement('canvas'); const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.round(image.width * scale)); canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext('2d');
        if (!context) { setPhotoError('Billedet kunne ikke behandles.'); return; }
        context.drawImage(image, 0, 0, canvas.width, canvas.height); setPhoto(canvas.toDataURL('image/jpeg', 0.75)); setPhotoError('');
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }
  return <form className="panel form-stack" onSubmit={event => { event.preventDefault(); onSave({ id: wineId, ...(wine?.createdAt ? { createdAt: wine.createdAt } : { createdAt: new Date().toISOString() }), createdBy: wine?.createdBy ?? member, activityId, eventId, name: name.trim(), description: description.trim(), photo, blind, facts, guesses: wine?.guesses ?? {}, tastings: wine?.tastings ?? {} }); }}><div className="section-head"><h3>{wine ? 'Redigér vin' : 'En ny vin på bordet'}</h3><button type="button" className="text-button" onClick={onCancel}>Luk</button></div><label>Navn <span className="muted">(valgfrit ved blindsmagning)</span><input value={name} onChange={event => setName(event.target.value)} placeholder="Fx Hemmelig flaske" /></label><label>Beskrivelse (valgfri)<textarea value={description} onChange={event => setDescription(event.target.value)} placeholder="Kort beskrivelse af vinen" /></label><label>Event<select value={eventId} onChange={event => { setEventId(event.target.value); setActivityId(''); }}><option value="">Kun gruppen</option>{events.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>{eventId && <label>Aktivitet (valgfri)<select value={activityId} onChange={event => setActivityId(event.target.value)}><option value="">Ingen bestemt aktivitet</option>{activities.filter(activity => activity.eventId === eventId).map(activity => <option key={activity.id} value={activity.id}>{activity.name}</option>)}</select></label>}<label>Billede af flasken<input type="file" accept="image/*" capture="environment" onChange={event => loadPhoto(event.target.files?.[0])} /></label>{photo && <div className="photo-preview"><img src={photo} alt="Valgt vin" /><button type="button" className="text-button" onClick={() => setPhoto('')}>Fjern billede</button></div>}{photoError && <p role="alert" className="error">{photoError}</p>}<label className="check-row"><input type="checkbox" checked={blind} onChange={event => setBlind(event.target.checked)} />Blind vin</label><p className="muted small">Kender I noget af vinen allerede? Felterne kan også udfyldes senere.</p><WineFields value={facts} onChange={setFacts} wines={wines} cellar={cellar} /><button className="button primary">Gem vin</button></form>;
}
export function WineDetail({ wine, activity, member, onBack, onChange, onEdit, onDelete }: { wine: Wine; activity: Activity | undefined; member: Member; onBack: () => void; onChange: (section: 'guess' | 'taste', wine: Wine, value: Answers | Tasting) => Promise<boolean>; onEdit: () => void; onDelete: () => void }) {
  const { members, nameOf } = usePeople();
  const [section, setSection] = useState<'facts' | 'charts' | 'guess' | 'taste'>('facts');
  const [originalWine, setOriginalWine] = useState(wine);
  const [saving, setSaving] = useState(false);
  const [guess, setGuess] = useState<Answers>({ ...blankAnswers(), ...wine.guesses[member] });
  const savedTasting = wine.tastings[member];
  const [tasting, setTasting] = useState<Tasting>(savedTasting ?? { notes: {}, comment: '' });
  const [expandedNotes, setExpandedNotes] = useState<string[]>([]);
  const [saved, setSaved] = useState('');
  const latestGuess = useRef(guess);
  const savedWine = useRef(originalWine);
  const onChangeRef = useRef(onChange);
  const pendingGuess = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savingGuess = useRef<Promise<boolean>>(Promise.resolve(true));
  onChangeRef.current = onChange;
  function flushGuess(retry = false) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!pendingGuess.current) return savingGuess.current;
    pendingGuess.current = false;
    const value = latestGuess.current;
    savingGuess.current = savingGuess.current.then(async previousSuccess => {
      if (!previousSuccess && !retry) { pendingGuess.current = true; return false; }
      const success = await onChangeRef.current('guess', savedWine.current, value);
      if (success) {
        savedWine.current = { ...savedWine.current, guesses: { ...savedWine.current.guesses, [member]: value } };
        setOriginalWine(current => ({ ...current, guesses: { ...current.guesses, [member]: value } }));
      }
      if (!success) pendingGuess.current = true;
      return success;
    });
    return savingGuess.current;
  }
  function updateCharacteristic(name: typeof characteristics[number], value: number | undefined) {
    const next = { ...latestGuess.current.characteristics };
    if (value === undefined) delete next[name]; else next[name] = value;
    const updated = { ...latestGuess.current, characteristics: next };
    latestGuess.current = updated;
    setGuess(updated);
    pendingGuess.current = true;
    setSaved('');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { void flushGuess(); }, 500);
  }
  useEffect(() => () => { void flushGuess(); }, []);
  async function save(event: FormEvent, kind: 'guess' | 'taste', value: Answers | Tasting, message: string) { event.preventDefault(); if (saving) return; setSaving(true); setSaved(''); if (kind === 'taste' && !await flushGuess()) { setSaving(false); return; } if (await onChange(kind, originalWine, value)) { setSaved(message); setOriginalWine(current => kind === 'guess' ? { ...current, guesses: { ...current.guesses, [member]: value as Answers } } : { ...current, tastings: { ...current.tastings, [member]: value as Tasting } }); if (kind === 'taste') setTasting(value as Tasting); } setSaving(false); }
  async function updateRating(rating: number | undefined) { if (saving) return; const next = { ...tasting, rating }; setSaving(true); setSaved(''); if (await onChange('taste', originalWine, next)) { setTasting(next); setOriginalWine(current => ({ ...current, tastings: { ...current.tastings, [member]: next } })); setSaved('Din bedømmelse er gemt og deles med klubben.'); } setSaving(false); }
  return <><button className="back" onClick={onBack}>← Alle vine</button><div className="detail-hero">{wine.photo ? <img src={wine.photo} alt={`Billede af ${wine.name || 'vinen'}`} /> : <div className="bottle-art" aria-hidden="true">♙</div>}<div><span className="eyebrow">{activity?.name ?? (!wine.eventId ? 'Hele gruppen' : 'Ingen bestemt aktivitet')}</span><h1>{wine.name || 'Den hemmelige flaske'}</h1><p className="muted">En flaske. Fire meninger. Helt sikkert fred og ro.</p>{(!wine.createdBy || wine.createdBy === member) && <button className="text-button" type="button" onClick={onDelete}>Slet vin</button>}</div></div>{saved && <p role="status" className="success">{saved}</p>}<div className="segmented wine-detail-tabs" aria-label="Vinens oplysninger">{([['facts', 'Vinens fakta'], ['charts', 'Smagsdiagrammer'], ['guess', 'Karakteristika'], ['taste', 'Smag']] as const).map(([key, label]) => <button key={key} className={section === key ? 'active' : ''} aria-pressed={section === key} onClick={() => { if (section === 'guess') void flushGuess(); setSection(key); setSaved(''); }}>{label}</button>)}</div><section hidden={section !== 'facts'}><WineSheet wine={wine} guess={guess} onGuessChange={value => { latestGuess.current = value; setGuess(value); }} onSaveGuess={event => { event.preventDefault(); pendingGuess.current = true; void flushGuess(true).then(success => { if (success) setSaved('Dit g\u00e6t er gemt og deles med klubben.'); }); }} saving={saving} onEdit={onEdit} /></section><section hidden={section !== 'charts'}><WineCharts wine={wine} previewMember={member} previewTasting={tasting} guess={guess} saving={saving} onRatingChange={rating => { void updateRating(rating); }} /></section>{section === 'guess' && <form className="panel form-stack" onSubmit={event => { event.preventDefault(); if (!characteristics.every(name => typeof guess.characteristics?.[name] === 'number')) { setSaved('Udfyld alle seks karakteristika.'); return; } pendingGuess.current = true; void flushGuess(true).then(success => { if (success) setSaved('Dit bud er gemt og deles med klubben.'); }); }}><div><span className="eyebrow">{member} gætter</span><h2>Karakteristika</h2><p className="muted">Udfyld alle seks karakteristika. Dine svar gemmes automatisk.</p></div><div className="note-intensity-list">{characteristics.map(name => { const intensity = guess.characteristics?.[name]; const rated = typeof intensity === 'number'; return <label className="note-intensity" key={name}><span className="note-intensity-name">{name}</span><input className="note-intensity-toggle" type="checkbox" aria-label={`Gæt på ${name}`} checked={rated} onChange={event => { updateCharacteristic(name, event.target.checked ? 1 : undefined); }} /><input aria-label={`${name} gæt styrke`} type="range" min="1" max="10" step="1" value={rated ? intensity : 1} onPointerDown={() => { if (!rated) updateCharacteristic(name, 1); }} onChange={event => updateCharacteristic(name, Number(event.target.value))} /><span className="note-intensity-value">{rated ? `${intensity}/10` : '?'}</span></label>; })}</div><button className="button primary" disabled={saving || !characteristics.every(name => typeof guess.characteristics?.[name] === 'number')}>Gem mit bud</button></form>}{section === 'taste' && <form className="panel form-stack" onSubmit={event => save(event, 'taste', tasting, 'Din smagsoplevelse er gemt og deles med klubben.')}><div><span className="eyebrow">{nameOf(member)} smager</span><h2>Stik næsen i glasset</h2><p className="muted">Markér de smagsnoter, du finder. Styrkevurdering fra 1 til 10 er valgfri.</p></div><div className="note-origin-list">{noteGroups.map(origin => <section className="note-origin" key={origin.origin}><h3>{origin.origin}</h3>{origin.families.map(family => <details className="note-family" key={family.name}><summary>{family.name}<small>{family.notes.filter(note => tasting.notes[note] !== undefined).length} valgt</small></summary><div className="note-intensity-list">{family.notes.map(note => { const savedNotes = tasting.notes; const intensity = savedNotes[note]; const selected = intensity !== undefined; const rated = typeof intensity === 'number'; return <div className="note-intensity" key={note}><div className="note-presence"><input className="note-intensity-toggle" type="checkbox" aria-label={`Findes ${note}`} checked={selected} onChange={event => { const next = { ...savedNotes }; if (event.target.checked) next[note] = null; else delete next[note]; setTasting({ ...tasting, notes: next }); if (!event.target.checked) setExpandedNotes(current => current.filter(item => item !== note)); }} /><button type="button" className="note-name-button" aria-expanded={expandedNotes.includes(note)} onClick={() => setExpandedNotes(current => current.includes(note) ? current.filter(item => item !== note) : [...current, note])}>{note}</button></div>{expandedNotes.includes(note) && <div className="note-strength"><input aria-label={`${note} styrke`} type="range" min="1" max="10" step="1" value={rated ? intensity : 5} onChange={event => setTasting({ ...tasting, notes: { ...savedNotes, [note]: Number(event.target.value) } })} />{rated && <span className="note-intensity-value">{intensity}/10</span>}</div>}</div>; })}</div></details>)}</section>)}</div><label>Egne noter<textarea value={tasting.comment} onChange={event => setTasting({ ...tasting, comment: event.target.value })} placeholder="Hvad minder den dig om?" /></label><button className="button primary">Gem smagsoplevelse</button></form>}{section === 'charts' && <details className="panel contributions"><summary>Se alles bidrag</summary><p className="small muted">Gæt og smagsoplevelser er synlige for alle.</p>{members.map(person => { const personGuess = wine.guesses[person]; const personTaste = wine.tastings[person]; if (!personGuess && !personTaste) return null; return <article key={person} className="contribution"><strong>{nameOf(person)}</strong>{personGuess && <p>Gæt: {guessSummary(personGuess) || 'Ingen gæt'}</p>}{personTaste && <>{typeof personTaste.rating === 'number' && <p>Bedømmelse: {personTaste.rating}/10</p>}<p>Smagsnoter: {Object.entries(personTaste.notes).map(([name, intensity]) => name + (typeof intensity === 'number' ? ` ${intensity}/10` : '')).join(', ') || 'Ingen valgt'}</p>{personTaste.comment && <p>“{personTaste.comment}”</p>}</>}</article>; })}{!Object.keys(wine.guesses).length && !Object.keys(wine.tastings).length && <p className="muted">Ingen bidrag endnu.</p>}</details>}</>;
}
