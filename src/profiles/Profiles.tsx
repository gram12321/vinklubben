import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { members } from '../shared/catalog';
import { MemberAvatar } from '../ui/MemberAvatar';
import { uploadMemberPhoto } from './memberPhotos';
import type { PhotoVersions, ProfilePhotoPurpose } from './memberPhotos';
import type { Member } from '../shared/types';

function PhotoUpload({ member, purpose, title, version, onUploaded }: { member: Member; purpose: ProfilePhotoPurpose; title: string; version?: number; onUploaded: (member: Member, purpose: ProfilePhotoPurpose, version: number) => void }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    setMessage('');
    try {
      const uploadedVersion = await uploadMemberPhoto(member, purpose, file);
      onUploaded(member, purpose, uploadedVersion);
      setMessage('Billedet er gemt for alle.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Billedet kunne ikke gemmes.');
    } finally {
      setBusy(false);
      input.value = '';
    }
  }

  return <article className="profile-photo-option">
    <MemberAvatar member={member} purpose={purpose} version={version} />
    <div className="profile-photo-copy">
      <strong>{title}</strong>
      <small>{purpose === 'identification' ? 'Vises, når man vælger medlem.' : 'Vises ved point og rundt i appen.'}</small>
      <label className="button outline profile-photo-upload">{busy ? 'Uploader…' : 'Vælg billede'}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={choosePhoto} /></label>
      {message && <small className="profile-photo-message" role="status">{message}</small>}
    </div>
  </article>;
}

export function Profiles({ current, onSwitch, photoVersions, onPhotoUpdated }: { current: Member; onSwitch: () => void; photoVersions: PhotoVersions; onPhotoUpdated: (member: Member, purpose: ProfilePhotoPurpose, version: number) => void }) {
  const [selected, setSelected] = useState<Member>(current);
  return <section>
    <div className="page-heading"><div><span className="eyebrow">FIRE PERSONER · MANGE MENINGER</span><h1>Vinprofiler<span className="accent">.</span></h1><p>Smag, erfaring og de flasker, vi husker.</p></div></div>
    <div className="profile-picker" aria-label="Vælg vinprofil">{members.map(name => <button key={name} aria-pressed={selected === name} className={selected === name ? 'selected' : ''} onClick={() => setSelected(name)}>{name}{current === name ? ' · dig' : ''}</button>)}</div>
    <section className="panel profile-photo-manager"><div className="section-head"><div><span className="eyebrow">MEDLEMSBILLEDER</span><h2>{selected}</h2></div><small>To billeder · JPG, PNG eller WebP · højst 5 MB</small></div><div className="profile-photo-options">
      <PhotoUpload member={selected} purpose="identification" title="Medlemsvalg · runde 1" version={photoVersions[selected]?.identification} onUploaded={onPhotoUpdated} />
      <PhotoUpload member={selected} purpose="app" title="Rundt i appen · runde 2" version={photoVersions[selected]?.app} onUploaded={onPhotoUpdated} />
    </div></section>
    {selected === 'Gram' ? <><div className="profile-hero"><MemberAvatar member="Gram" version={photoVersions.Gram?.app} /><div><span className="eyebrow light">VINPROFIL · GRAM</span><h2>Kristian Gram</h2><p>Erfaren, nysgerrig og altid på jagt efter en god historie i glasset.</p></div></div><div className="profile-layout"><article className="panel profile-about"><span className="eyebrow">LIDT OM GRAM</span><h2>En bred smag med kant</h2><p>Gram har drevet vinbaren BAReVIN i Aarhus og holder både af frisk Beaujolais og kraftig Rhône. Syre, tannin, krydderi og struktur er velkomne – og en god vin behøver ikke være dyr.</p><p>En vin kan være interessant og flot lavet, uden at man selv har lyst til et glas mere. Vin Jaune er et godt eksempel: fascinerende håndværk, men den oxidative smag er ikke for Gram.</p></article><article className="panel"><span className="eyebrow">FAVORITTER &amp; FRIKTION</span><h2>Det i glasset</h2><dl className="profile-facts"><div><dt>Gerne</dt><dd>Riesling, Grüner Veltliner, Chenin Blanc, Gamay og Rhône</dd></div><div><dt>Også gerne</dt><dd>Tør orangevin, Crémant d’Alsace og dessertvin – især Eiswein</dd></div><div><dt>Mindre begejstret</dt><dd>Chardonnay, Primitivo og tydelig vanilje fra nye fade</dd></div><div><dt>Nysgerrig på</dt><dd>Furmint, slovensk orangevin og mindre kendte østeuropæiske vinområder</dd></div></dl></article></div><article className="profile-story"><span className="eyebrow">EN FLASKE MED HISTORIE</span><h2>Mimosa – den særlige dessertvin</h2><p>En sydafrikansk dessertvin fra Mimosa er muligvis Grams største vinoplevelse. Han reddede nogle af de sidste kasser og gemmer flaskerne til en helt særlig anledning.</p><p className="small">En personlig favorit med en god historie – præcis flaske og årgang er endnu ikke dokumenteret.</p></article></> : <div className="empty"><span>♧</span><h2>{selected}s vinprofil er på vej</h2><p>Her er plads til yndlingsvine, smag og gode historier, når vi kender dem.</p></div>}
    <button className="profile-switch" onClick={onSwitch}>Forkert person? Skift medlem</button>
  </section>;
}
