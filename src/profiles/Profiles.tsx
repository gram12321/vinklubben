import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { characteristics, noteGroups, notes } from '../shared/catalog';
import { usePeople } from '../shared/people';
import { MemberAvatar } from '../ui/MemberAvatar';
import { EditButton } from '../ui/EditButton';
import { uploadMemberPhoto } from './memberPhotos';
import type { PhotoVersions, ProfilePhotoPurpose } from './memberPhotos';
import type { Characteristic, Member, TastingNote, WineProfile } from '../shared/types';

function PhotoUpload({ member, purpose, title, version, onUploaded }: { member: Member; purpose: ProfilePhotoPurpose; title: string; version?: number; onUploaded: (member: Member, purpose: ProfilePhotoPurpose, version: number) => void }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true); setMessage('');
    try {
      const uploadedVersion = await uploadMemberPhoto(member, purpose, file);
      onUploaded(member, purpose, uploadedVersion);
      setMessage('Billedet er gemt for alle.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Billedet kunne ikke gemmes.'); }
    finally { setBusy(false); input.value = ''; }
  }
  return <article className="profile-photo-option"><MemberAvatar member={member} purpose={purpose} version={version} /><div className="profile-photo-copy"><strong>{title}</strong><small>{purpose === 'identification' ? 'Vises, når man vælger medlem.' : 'Vises ved point og rundt i appen.'}</small><label className="button outline profile-photo-upload">{busy ? 'Uploader…' : 'Vælg billede'}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={choosePhoto} /></label>{message && <small className="profile-photo-message" role="status">{message}</small>}</div></article>;
}

function Radar({ labels, values, title, onEdit, onEmptyClick }: { labels: readonly string[]; values: (number | null)[]; title: string; onEdit?: () => void; onEmptyClick?: () => void }) {
  const axes = labels.flatMap((label, index) => values[index] === null ? [] : [{ label, value: values[index] as number }]);
  if (!axes.length) {
    const handleEmptyClick = onEmptyClick ?? onEdit;
    return handleEmptyClick ? <button type="button" className="wheel-empty profile-chart-button" onClick={handleEmptyClick} aria-label={`Tilføj præferencer: ${title}`}>Tilføj dine præferencer for at tegne diagrammet.</button> : <div className="wheel-empty">Tilføj dine præferencer for at tegne diagrammet.</div>;
  }
  const center = 190, radius = 112;
  const point = (index: number, value: number) => {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / axes.length;
    return { x: center + Math.cos(angle) * radius * value / 10, y: center + Math.sin(angle) * radius * value / 10 };
  };
  const labelPoint = (index: number) => {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / axes.length;
    return { x: center + Math.cos(angle) * 143, y: center + Math.sin(angle) * 143 };
  };
  const chart = <svg viewBox="0 0 380 380" role="img" aria-label={title}><title>{title}</title>
    {[2.5, 5, 7.5, 10].map(level => <polygon key={level} className="wheel-grid" points={axes.map((_, index) => { const p = point(index, level); return `${p.x},${p.y}`; }).join(' ')} />)}
    {axes.map((axis, index) => { const p = point(index, 10); return <line key={axis.label} x1={center} y1={center} x2={p.x} y2={p.y} className="wheel-grid" />; })}
    {axes.length > 2 && <polygon className="wheel-area" points={axes.map((axis, index) => { const p = point(index, axis.value); return `${p.x},${p.y}`; }).join(' ')} />}
    {axes.map((axis, index) => { const p = point(index, axis.value), lp = labelPoint(index); return <g key={axis.label}><circle className="wheel-point" cx={p.x} cy={p.y} r="4" /><text x={lp.x} y={lp.y} textAnchor={lp.x < center - 8 ? 'end' : lp.x > center + 8 ? 'start' : 'middle'} dominantBaseline="middle">{axis.label}</text></g>; })}
  </svg>;
  return onEdit ? <button type="button" className="profile-chart-button" onClick={onEdit} aria-label={`Redigér præferencer: ${title}`}>{chart}</button> : chart;
}

const splitLines = (value: string) => value.split('\n').map(item => item.trim()).filter(Boolean);
const emptyProfile = (member: Member): WineProfile => ({ member, introduction: '', background: '', philosophy: '', likes: [], dislikes: [], curiousAbout: [], stories: [], tasteProfiles: [] });

function ProfileList({ title, items, onEdit }: { title: string; items: string[]; onEdit: () => void }) {
  return <section className="panel profile-list"><div className="profile-card-heading"><h3>{title}</h3><EditButton label={`Redigér ${title}`} onClick={onEdit} /></div>{items.length ? <ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul> : <p className="muted">Ikke udfyldt endnu.</p>}</section>;
}

function TasteCard({ item, editing, onChange, onEditPreferences, onEmptyClick }: { item: WineProfile['tasteProfiles'][number]; editing: boolean; onChange: (next: WineProfile['tasteProfiles'][number]) => void; onEditPreferences?: () => void; onEmptyClick?: () => void }) {
  const chart = (title: string, labels: readonly (Characteristic | TastingNote)[], ratings: Partial<Record<Characteristic | TastingNote, number>>, key: 'characteristics' | 'notes') => {
    const input = (label: Characteristic | TastingNote) => <label key={label}>{label}<select aria-label={`${item.name}: ${label}`} value={ratings[label] ?? ''} onChange={event => onChange({ ...item, [key]: { ...ratings, [label]: event.target.value ? Number(event.target.value) : undefined } })}><option value="">—</option>{Array.from({ length: 10 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select></label>;
    return <div className={`profile-taste-chart ${key}`}><h4>{title}</h4><p className="small muted">Foretrukken styrke · 1–10</p><Radar labels={labels} values={labels.map(label => ratings[label] ?? null)} title={`${item.name}: ${title.toLowerCase()}`} onEdit={editing ? undefined : onEditPreferences} onEmptyClick={onEmptyClick} />{editing && <div className="profile-rating-inputs">{key === 'notes' ? noteGroups.map(origin => <section className="profile-note-origin" key={origin.origin}><strong>{origin.origin}</strong>{origin.families.map(family => <details key={family.name}><summary>{family.name}</summary>{family.notes.map(input)}</details>)}</section>) : labels.map(input)}</div>}</div>;
  };
  return <article className="panel profile-taste-card"><h3>{item.name}</h3><div className="profile-taste-grid">{chart('Foretrukne karakteristika', characteristics, item.characteristics, 'characteristics')}{chart('Foretrukne smagsnoter', notes, item.notes, 'notes')}</div></article>;
}

export function Profiles({ mode, current, actor, profiles, onSwitch, photoVersions, onPhotoUpdated, onSave, onRename }: { mode: 'profiles' | 'person'; current: Member; actor: Member; profiles: WineProfile[]; onSwitch: () => void; photoVersions: PhotoVersions; onPhotoUpdated: (member: Member, purpose: ProfilePhotoPurpose, version: number) => void; onSave: (profile: WineProfile, previous?: WineProfile) => Promise<boolean>; onRename: (id: Member, name: string) => Promise<boolean> }) {
  const { members, nameOf } = usePeople();
  const [selected, setSelected] = useState<Member>(current);
  const [editing, setEditing] = useState<'name' | 'introduction' | 'background' | 'philosophy' | 'likes' | 'dislikes' | 'curiousAbout' | 'stories' | 'taste' | null>(null);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState('');
  const [taste, setTaste] = useState<WineProfile['tasteProfiles'][number] | null>(null);
  const [tasteMode, setTasteMode] = useState<'new' | 'name' | 'preferences'>('new');
  const [baseline, setBaseline] = useState<WineProfile | undefined>();
  const existing = profiles.find(profile => profile.member === selected);
  const profile = existing ?? emptyProfile(selected);
  function beginEdit(field: Exclude<typeof editing, 'taste' | null>) {
    setBaseline(existing);
    const value = field === 'name' ? nameOf(selected) : profile[field];
    setText(Array.isArray(value) ? value.join('\n') : value);
    setEditing(field);
  }
  function beginTaste(mode: 'new' | 'name' | 'preferences', item?: WineProfile['tasteProfiles'][number]) {
    setBaseline(existing);
    setTaste(item ? { ...item, characteristics: { ...item.characteristics }, notes: { ...item.notes } } : { id: crypto.randomUUID(), name: '', characteristics: {}, notes: {} });
    setTasteMode(mode);
    setEditing('taste');
  }
  function saveTaste() {
    if (!taste) return;
    const original = baseline ?? emptyProfile(selected);
    const updated = { ...taste, name: taste.name.trim() };
    const exists = original.tasteProfiles.some(item => item.id === taste.id);
    void save({ tasteProfiles: exists ? original.tasteProfiles.map(item => item.id === taste.id ? updated : item) : [...original.tasteProfiles, updated] });
  }
  async function removeTaste(item: WineProfile['tasteProfiles'][number]) {
    if (!window.confirm(`Fjern vintypen “${item.name}” og dens smagspræferencer?`)) return;
    setBusy(true);
    try { await onSave({ ...profile, tasteProfiles: profile.tasteProfiles.filter(currentItem => currentItem.id !== item.id) }, existing); }
    finally { setBusy(false); }
  }
  function tasteEditor() {
    if (!taste) return null;
    return <div className="profile-taste-editor">{tasteMode === 'preferences' ? <TasteCard item={taste} editing onChange={setTaste} onEmptyClick={() => setEditing(null)} /> : <div className="panel profile-field"><label htmlFor="taste-name">Navn på vintypen</label><input id="taste-name" autoFocus placeholder="Fx let og frisk rødvin" value={taste.name} onChange={event => setTaste({ ...taste, name: event.target.value })} /></div>}<div className="profile-actions"><button className="button outline" onClick={() => setEditing(null)}>Annullér</button><button className="button primary" disabled={busy || !taste.name.trim()} onClick={saveTaste}>{busy ? 'Gemmer…' : tasteMode === 'new' ? 'Opret vintype' : 'Gem'}</button></div></div>;
  }
  async function save(patch: Partial<WineProfile>) {
    setBusy(true);
    try { if (await onSave({ ...(baseline ?? emptyProfile(selected)), ...patch }, baseline)) setEditing(null); }
    finally { setBusy(false); }
  }
  async function saveName(name: string) {
    setBusy(true);
    try { if (await onRename(selected, name)) setEditing(null); }
    finally { setBusy(false); }
  }
  function editor(field: Exclude<typeof editing, 'taste' | null>, title: string, multiline = true) {
    const isList = field === 'likes' || field === 'dislikes' || field === 'curiousAbout' || field === 'stories';
    return <div className="panel profile-field"><label htmlFor={`profile-${field}`}>{title}</label>{isList && <small>Én ting pr. linje</small>}{multiline ? <textarea id={`profile-${field}`} rows={isList ? 7 : 5} value={text} onChange={event => setText(event.target.value)} /> : <input id={`profile-${field}`} maxLength={field === 'name' ? 100 : undefined} value={text} onChange={event => setText(event.target.value)} />}<div className="profile-actions"><button className="button outline" onClick={() => setEditing(null)}>Annullér</button><button className="button primary" disabled={busy || (field === 'name' && !text.trim())} onClick={() => field === 'name' ? void saveName(text.trim()) : void save({ [field]: isList ? splitLines(text) : text })}>{busy ? 'Gemmer…' : 'Gem'}</button></div></div>;
  }
  function list(field: 'likes' | 'dislikes' | 'curiousAbout', title: string) {
    return editing === field ? editor(field, title) : <ProfileList title={title} items={profile[field]} onEdit={() => beginEdit(field)} />;
  }
  if (mode === 'person') return <section className="profiles-page">
    <div className="page-heading"><div><h1>Person og billeder<span className="accent">.</span></h1><p>Du er valgt som {nameOf(actor)}.</p></div></div>
    <div className="panel profile-field"><div className="profile-card-heading"><h2>{nameOf(actor)}</h2><EditButton label="Redigér navn" onClick={() => { setSelected(actor); setText(nameOf(actor)); setEditing('name'); }} /></div>{editing === 'name' && editor('name', 'Navn', false)}<button type="button" className="button outline" onClick={onSwitch}>Skift person</button></div>
    <h2>Medlemsbilleder</h2><div className="profile-picker" aria-label="Vælg medlem til billeder">{members.map(name => <button key={name} aria-pressed={selected === name} className={selected === name ? 'selected' : ''} onClick={() => { setSelected(name); setEditing(null); }}>{nameOf(name)}{actor === name ? ' · dig' : ''}</button>)}</div>
    <div className="panel profile-photo-manager"><div className="section-head"><h2>{nameOf(selected)}</h2><small>To billeder · JPG, PNG eller WebP · højst 5 MB</small></div><div className="profile-photo-options"><PhotoUpload member={selected} purpose="identification" title="Medlemsvalg · runde 1" version={photoVersions[selected]?.identification} onUploaded={onPhotoUpdated} /><PhotoUpload member={selected} purpose="app" title="Rundt i appen · runde 2" version={photoVersions[selected]?.app} onUploaded={onPhotoUpdated} /></div></div>
  </section>;
  const isBlank = !existing;
  return <section className="profiles-page">
    <div className="page-heading"><div><span className="eyebrow">VINVENNER · MANGE MENINGER</span><h1>Vinprofiler<span className="accent">.</span></h1><p>Smag, erfaring og flaskerne, vi husker.</p></div></div>
    <div className="profile-picker" aria-label="Vælg vinprofil">{members.map(name => <button key={name} aria-pressed={selected === name} className={selected === name ? 'selected' : ''} onClick={() => { setSelected(name); setEditing(null); }}>{nameOf(name)}{actor === name ? ' · dig' : ''}</button>)}</div>
    <div className="profile-hero"><MemberAvatar member={selected} version={photoVersions[selected]?.app} /><div><span className="eyebrow light">VINPROFIL · {nameOf(selected).toUpperCase()}</span><div className="profile-hero-line"><h2>{nameOf(selected)}</h2></div><div className="profile-hero-line"><p>{profile.introduction || 'Profilen er klar til at blive udfyldt.'}</p><EditButton label="Redigér kort om mig" onClick={() => beginEdit('introduction')} /></div></div></div>
    {editing === 'introduction' && editor('introduction', 'Kort om mig')}
    {isBlank && <div className="empty"><h2>{nameOf(selected)}s vinprofil venter</h2><p>Brug redigerikonerne til at tilføje favoritter, erfaringer og smagsdiagrammer.</p></div>}
    <div className="profile-layout"><div className="profile-preferences">{editing === 'background' ? editor('background', 'Baggrund og erfaring') : <article className="panel profile-about"><div className="profile-card-heading"><div><span className="eyebrow">BAGGRUND</span><h2>Min vej ind i vin</h2></div><EditButton label="Redigér baggrund" onClick={() => beginEdit('background')} /></div><p>{profile.background || 'Ikke udfyldt endnu.'}</p></article>}{list('likes', 'Det kan jeg lide')}{list('dislikes', 'Det vælger jeg sjældent')}{list('curiousAbout', 'Nysgerrig på')}</div>{editing === 'philosophy' ? editor('philosophy', 'Min tilgang til vin') : <article className="panel profile-about"><div className="profile-card-heading"><div><span className="eyebrow">MIN TILGANG</span><h2>Smag, kvalitet og værdi</h2></div><EditButton label="Redigér tilgang til vin" onClick={() => beginEdit('philosophy')} /></div><p>{profile.philosophy || 'Ikke udfyldt endnu.'}</p></article>}</div>
    <section className="profile-tastes"><div className="section-head"><div><span className="eyebrow">SMAGSPROFILER</span><h2>Flere sider af smagen</h2><p className="small muted">Opret en vintype, og angiv de karakteristika og smagsnoter, du foretrækker.</p></div><button className="button outline" onClick={() => beginTaste('new')}>＋ Tilføj vintype</button></div>{editing === 'taste' && tasteMode === 'new' && tasteEditor()}{profile.tasteProfiles.map(item => <div className="profile-taste-wrapper" key={item.id}>{editing === 'taste' && taste?.id === item.id ? tasteEditor() : <><div className="profile-taste-edit"><EditButton label={`Redigér navn på ${item.name}`} onClick={() => beginTaste('name', item)} /><button type="button" className="edit-button profile-remove" aria-label={`Fjern ${item.name}`} title={`Fjern ${item.name}`} disabled={busy} onClick={() => void removeTaste(item)}><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></button></div><TasteCard item={item} editing={false} onChange={() => {}} onEditPreferences={() => beginTaste('preferences', item)} /></>}</div>)}{!profile.tasteProfiles.length && editing !== 'taste' && <div className="empty"><p>Der er endnu ikke tilføjet vintyper.</p></div>}</section>
    {editing === 'stories' ? editor('stories', 'Mine vinhistorier') : <section className="profile-story"><div className="profile-card-heading"><span className="eyebrow">VINE OG HISTORIER</span><EditButton label="Redigér vinhistorier" onClick={() => beginEdit('stories')} /></div>{profile.stories.length ? profile.stories.map((story, index) => <p key={index}>{story}</p>) : <p>Ikke udfyldt endnu.</p>}</section>}
  </section>;
}
