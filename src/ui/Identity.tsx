import { useState } from 'react';
import type { Group, Member, Membership, Person } from '../shared/types';
import type { PhotoVersions } from '../profiles/memberPhotos';
import { MemberAvatar } from './MemberAvatar';
import { BrandMark } from './BrandMark';

export function Identity({ people, groups, memberships, member, setMember, selectGroup, createPerson, createGroup, joinGroup, photoVersions, connected, connectionError, connectionMessage }: {
  people: Person[]; groups: Group[]; memberships: Membership[]; member: Member | null;
  setMember: (person: Member | null) => void; selectGroup: (group: string) => void;
  createPerson: (name: string) => Promise<void>; createGroup: (name: string) => Promise<void>;
  joinGroup: (group: string) => Promise<void>; photoVersions: PhotoVersions; connected: boolean; connectionError: boolean; connectionMessage: string;
}) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const person = people.find(item => item.id === member);
  async function perform(action: () => Promise<void>) {
    setBusy(true); setError('');
    try { await action(); setName(''); } catch { setError('Kunne ikke gemme. Kontrollér forbindelsen og prøv igen.'); }
    finally { setBusy(false); }
  }
  return <main className="identity"><div className="identity-inner"><div className="brand"><BrandMark /><span>VINKLUBBEN</span></div>
    {!connected ? <p role="status">{connectionError ? `F\u00e6lles data kunne ikke indl\u00e6ses: ${connectionMessage}` : 'Forbinder til f\u00e6lles data \u2026'}</p> : !person ? <><div className="identity-copy"><h1>Hvem har<br /><em>glasset?</em></h1><p>Vælg en person. Valget er ikke et login.</p></div>
      <div className="member-grid">{people.map(item => <button className="member-card" key={item.id} onClick={() => setMember(item.id)}><MemberAvatar member={item.id} purpose="identification" version={photoVersions[item.id]?.identification} /><strong>{item.name}</strong></button>)}</div>
      <form className="panel form-stack" onSubmit={event => { event.preventDefault(); void perform(() => createPerson(name)); }}><label>Opret person<input required maxLength={100} value={name} onChange={event => setName(event.target.value)} /></label><button className="button primary" disabled={busy || !name.trim()}>Opret person</button></form></> : <>
      <div className="identity-copy"><h1>Vælg gruppe</h1><p>Du er valgt som {person.name}. <button type="button" className="text-button" onClick={() => setMember(null)}>Skift person</button></p></div>
      <div className="form-stack">{groups.map(group => { const joined = memberships.some(item => item.personId === person.id && item.groupId === group.id); return <div className="panel" key={group.id}><strong>{group.name}</strong> <small>{memberships.filter(item => item.groupId === group.id).length} medlemmer{groups.filter(item => item.name === group.name).length > 1 ? ` · ${group.id.slice(-6)}` : ''}</small> <button type="button" className="button outline" disabled={busy} onClick={() => joined ? selectGroup(group.id) : void perform(() => joinGroup(group.id))}>{joined ? 'Åbn gruppe' : 'Bliv medlem'}</button></div>; })}</div>
      <form className="panel form-stack" onSubmit={event => { event.preventDefault(); void perform(() => createGroup(name)); }}><label>Opret gruppe<input required maxLength={100} value={name} onChange={event => setName(event.target.value)} /></label><button className="button primary" disabled={busy || !name.trim()}>Opret gruppe</button></form></>}
    {error && <p className="error" role="alert">{error}</p>}
  </div></main>;
}
