import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { usePeople } from '../shared/people';
import { Radar } from '../ui/Radar';
import type { RatingSeries } from '../ui/Radar';
import { characteristics, notes } from '../shared/catalog';
import type { Answers, Member, Wine } from '../shared/types';
import { calculateWineChartData } from './wineChartData';

const memberColors = ['#b66345', '#527fa0', '#8a6aab', '#c18a2e', '#38886d', '#a6548c'];

function ExpandableChart({ title, children }: { title: string; children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  return <><div className="chart-scroll"><button type="button" className="chart-open" aria-label={`Vis ${title} i fuld skærm`} onClick={() => dialogRef.current?.showModal()}>{children}</button></div><dialog ref={dialogRef} className="chart-dialog" aria-label={title} onClick={event => { if (event.target === dialogRef.current) dialogRef.current?.close(); }}><button type="button" className="club-photo-close" aria-label="Luk fuld skærm" onClick={() => dialogRef.current?.close()}>×</button><div className="chart-dialog-content"><h3>{title}</h3>{children}</div></dialog></>;
}

export function WineCharts({ wine, previewMember, previewTasting, guess, onRatingChange, saving }: { wine: Wine; previewMember: Member; previewTasting: Wine['tastings'][Member]; guess: Answers; onRatingChange: (rating: number | undefined) => void; saving: boolean }) {
  const { members, nameOf } = usePeople();
  const colorOf = (member: Member) => memberColors[Math.max(0, members.indexOf(member)) % memberColors.length];
  const [visibleMembers, setVisibleMembers] = useState<Member[]>([]);
  const [rating, setRating] = useState<number | undefined>(previewTasting?.rating);
  useEffect(() => setRating(previewTasting?.rating), [previewTasting?.rating]);
  const { noteValues, characteristicValues, memberRatings, generalRating, memberGeneralRatings } = calculateWineChartData(wine, previewMember, previewTasting, guess, members);
  const overlaysFor = (key: 'noteRatings' | 'characteristicRatings'): RatingSeries[] => memberRatings
    .filter(item => visibleMembers.includes(item.member) && item[key].some(value => value !== null))
    .map(item => ({ name: nameOf(item.member), color: colorOf(item.member), values: item[key] }));

  return <section className="wine-sheet" aria-label="Smagsdiagrammer">
    <div className="sheet-header"><span className="eyebrow">SMAGSPROFIL</span><h2>Smagsdiagrammer</h2><p>Se klubbens gennemsnit og sammenlign medlemmernes vurderinger.</p></div>
    <article className="panel general-rating">
      <h3>Bedømmelse</h3>
      <p className="small muted">Hvor god synes du, vinen er? Din vurdering deles med klubben.</p>
      <div className="note-intensity general-rating-input">
        <span className="note-intensity-name">Din bedømmelse</span>
        <input className="note-intensity-toggle" type="checkbox" aria-label="Bedøm vinen" checked={rating !== undefined} disabled={saving} onChange={event => setRating(event.target.checked ? 1 : undefined)} />
        <input type="range" aria-label="Din generelle bedømmelse" min="1" max="10" step="1" value={rating ?? 1} disabled={saving} onPointerDown={() => { if (rating === undefined) setRating(1); }} onChange={event => setRating(Number(event.target.value))} />
        <span className="note-intensity-value">{rating === undefined ? '?' : `${rating}/10`}</span>
      </div>
      <button type="button" className="button primary" disabled={saving || rating === previewTasting?.rating} onClick={() => onRatingChange(rating)}>Gem bedømmelse</button>
      <div className="rating-scale" aria-label="Medlemmernes bedømmelser på en skala fra 1 til 10">
        <div className="rating-scale-row rating-scale-head" aria-hidden="true"><span /><div className="rating-scale-axis">{Array.from({ length: 10 }, (_, index) => <span key={index}>{index + 1}</span>)}</div><span /></div>
        {[{ name: 'Gennemsnit', value: generalRating, color: '#4f7a57' }, ...memberGeneralRatings.map(item => ({ name: nameOf(item.member), value: item.rating, color: colorOf(item.member) }))].map((item, index) => <div className="rating-scale-row" key={index}>
          <span className="rating-scale-name"><span className="overlay-dot" style={{ backgroundColor: item.color }} />{item.name}</span>
          <div className="rating-scale-track" aria-hidden="true">{Array.from({ length: 10 }, (_, tick) => <span className="rating-scale-tick" key={tick} style={{ left: `${tick / 9 * 100}%` }} />)}{item.value !== null && <span className="rating-scale-marker" style={{ left: `${(item.value - 1) / 9 * 100}%`, backgroundColor: item.color }} />}</div>
          <strong>{item.value === null ? '—' : item.value.toLocaleString('da-DK', { maximumFractionDigits: 1 })}</strong>
        </div>)}
      </div>
    </article>
    <aside className="panel rating-overlays"><div><h3>Vis individuelle bedømmelser</h3><p className="small muted">Gennemsnittet vises altid. Slå personernes farvede web til eller fra på begge diagrammer.</p></div><div className="overlay-choices"><span className="overlay-average"><span className="overlay-dot" style={{ backgroundColor: '#4f7a57' }} />Gennemsnit</span>{members.map(member => { const checked = visibleMembers.includes(member); const available = memberRatings.some(item => item.member === member && (item.noteRatings.some(value => value !== null) || item.characteristicRatings.some(value => value !== null))); return <label className={!available ? 'unavailable' : ''} key={member}><input type="checkbox" checked={checked} disabled={!available} onChange={() => setVisibleMembers(current => checked ? current.filter(item => item !== member) : [...current, member])} /><span className="overlay-dot" style={{ backgroundColor: colorOf(member) }} />{nameOf(member)}</label>; })}</div></aside>
    <article className="panel radar-panel"><h3>Smagskarakteristika</h3><p className="small muted">Gennemsnitlig styrke blandt vurderingerne · skala 1–10.</p>{characteristicValues.some(value => value !== null) ? <ExpandableChart title="Smagskarakteristika"><Radar labels={characteristics} values={characteristicValues} series={overlaysFor('characteristicRatings')} hideUnrated characteristicWheel title="Gennemsnitlig styrke for vinens seks smagskarakteristika" /></ExpandableChart> : <div className="wheel-empty">Ingen karakteristika vurderet endnu.</div>}</article>
    <article className="panel taste-wheel"><h3>Smagsnoter</h3><p className="small muted">Gennemsnitlig styrke pr. note · skala 1–10. Kun noter med valgfri styrkevurdering vises; farverne viser smagsgrupperne.</p>{noteValues.some(value => value !== null) ? <ExpandableChart title="Smagsnoter"><Radar labels={notes} values={noteValues} series={overlaysFor('noteRatings')} hideUnrated grouped title="Gennemsnitlig styrke for vinens smagsnoter" /></ExpandableChart> : <div className="wheel-empty">Ingen noter har fået en styrkevurdering endnu. Tilføj styrke under Smag for at tegne hjulet.</div>}</article>
  </section>;
}
