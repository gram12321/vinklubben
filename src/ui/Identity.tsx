import { members } from '../shared/catalog';
import type { Member } from '../shared/types';
import type { PhotoVersions } from '../profiles/memberPhotos';
import { MemberAvatar } from './MemberAvatar';
export function Identity({ setMember, photoVersions }: { setMember: (member: Member) => void; photoVersions: PhotoVersions }) {
 return <main className="identity"><div className="identity-inner"><div className="brand"><span className="brand-mark">V</span><span>VINKLUBBEN <small>DEN GODE SMAG · DET DÅRLIGE SELSKAB</small></span></div><div className="identity-copy"><span className="eyebrow">Fire venner. Mange flasker.</span><h1>Hvem har<br /><em>glasset?</em></h1><p>Vælg dit ansigt og kom med. Der er ingen adgangskode – vi stoler åbenbart på hinanden.</p></div><div className="member-grid">{members.map(name => <button className="member-card" key={name} onClick={() => setMember(name)}><MemberAvatar member={name} purpose="identification" version={photoVersions[name]?.identification} /><strong>{name}</strong><span>Det er mig →</span></button>)}</div><p className="identity-footer">Valgte du forkert? Du kan altid skifte senere.</p></div></main>;
}
