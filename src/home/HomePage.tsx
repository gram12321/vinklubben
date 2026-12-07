import { useRef } from 'react';
import { usePeople } from '../shared/people';
import type { Event, Member, Wine } from '../shared/types';
import { clubPhoto } from './siteImages';
function ClubPhoto() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className="home-hero-photo" aria-label="Vis f?llesbilledet i fuldsk?rm" onClick={() => dialogRef.current?.showModal()}><img src={clubPhoto} alt="" /></button>
    <dialog ref={dialogRef} className="club-photo-dialog" aria-label="Vinklubbens f?llesbillede" onClick={event => { if (event.target === dialogRef.current) dialogRef.current?.close(); }}>
      <button type="button" className="club-photo-close" aria-label="Luk fuldsk?rm" onClick={() => dialogRef.current?.close()}>×</button>
      <img src={clubPhoto} alt="De fire medlemmer samlet i vink?lderen." />
    </dialog>
  </>;
}

export function HomePage({ member, nextEvent, currentEvent, currentWines, openNextEvent, navigate }: { member: Member; nextEvent: Event | undefined; currentEvent: Event | undefined; currentWines: Wine[]; openNextEvent: () => void; navigate: (tab: 'event' | 'wines' | 'standings') => void }) {
  const { nameOf } = usePeople();
  return <><><section className="welcome-hero"><div className="hero-copy"><span className="eyebrow light">VELKOMMEN TIL BORDS, {nameOf(member).toUpperCase()}</span><h1>God vin.<br /><em>Bedre selskab.</em></h1><p>En følgesvend til vin, venner og tvivlsomme påstande.</p><button className="button cream" onClick={openNextEvent}>Se events <span>↗</span></button></div><ClubPhoto /></section><div className="quote">“Det er jo ikke en konkurrence <em>– meeen det er da sjovest at vinde.</em>”</div><div className="section-head heading-space"><div><span className="eyebrow">KLUBBEN I GLAS</span><h2>Hvad sker der?</h2></div><button className="text-button" onClick={() => navigate('event')}>Alle events →</button></div><div className="home-grid"><button className="overview-card" onClick={openNextEvent}><span className="card-icon">✳</span><span><strong>{nextEvent ? 'Næstkommende event' : 'Events'}</strong><small>{nextEvent ? `${nextEvent.name} · ${new Intl.DateTimeFormat('da-DK', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${nextEvent.startDate}T12:00:00Z`))}` : 'Ingen kommende events'}</small></span><b>↗</b></button><button className="overview-card" onClick={() => navigate('wines')}><span className="card-icon wine-icon">♧</span><span><strong>Vinene</strong><small>{currentEvent ? `${currentEvent.name} · ${currentWines.length} ${currentWines.length === 1 ? 'vin' : 'vine'}` : 'Se klubbens smagte vine'}</small></span><b>↗</b></button><button className="overview-card" onClick={() => navigate('standings')}><span className="card-icon gold-icon">✦</span><span><strong>Stillingen</strong><small>Se hvem der fører sig frem</small></span><b>↗</b></button></div></></>;
}
