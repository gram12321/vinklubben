import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { usePeople } from '../shared/people';
import { Radar } from '../ui/Radar';
import type { RatingSeries } from '../ui/Radar';
import { characteristics, notes } from '../shared/catalog';
import type { Answers, Member, Wine } from '../shared/types';

const memberColors = ['#b66345', '#527fa0', '#8a6aab', '#c18a2e', '#38886d', '#a6548c'];

function ExpandableChart({ title, children }: { title: string; children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  return <><div className="chart-scroll"><button type="button" className="chart-open" aria-label={`Vis ${title} i fuld skærm`} onClick={() => dialogRef.current?.showModal()}>{children}</button></div><dialog ref={dialogRef} className="chart-dialog" aria-label={title} onClick={event => { if (event.target === dialogRef.current) dialogRef.current?.close(); }}><button type="button" className="club-photo-close" aria-label="Luk fuld skærm" onClick={() => dialogRef.current?.close()}>×</button><div className="chart-dialog-content"><h3>{title}</h3>{children}</div></dialog></>;
}

function average(values: number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

export function WineCharts({ wine, previewMember, previewTasting, guess }: { wine: Wine; previewMember: Member; previewTasting: Wine['tastings'][Member]; guess: Answers }) {
  const { members, nameOf } = usePeople();
  const colorOf = (member: Member) => memberColors[Math.max(0, members.indexOf(member)) % memberColors.length];
  const [visibleMembers, setVisibleMembers] = useState<Member[]>([]);
  const tastingFor = (member: Member) => previewMember === member && previewTasting ? previewTasting : wine.tastings[member];
  const tastings = members.flatMap(member => { const tasting = tastingFor(member); return tasting ? [tasting] : []; });
  const noteValues = notes.map(note => average(tastings.flatMap(tasting => {
    const intensity = tasting.notes[note];
    return intensity === undefined ? [] : [typeof intensity === 'number' ? intensity : 5];
  })));
  const guessFor = (member: Member) => previewMember === member ? guess : wine.guesses[member];
  const characteristicValues = characteristics.map(name => average(members.flatMap(member => {
    const rating = guessFor(member)?.characteristics?.[name];
    return typeof rating === 'number' ? [rating] : [];
  })));
  const memberRatings = members.map(member => {
    const tasting = tastingFor(member);
    const noteRatings = notes.map(note => tasting?.notes[note] === undefined ? null : typeof tasting.notes[note] === 'number' ? tasting.notes[note]! : 5);
    const characteristicRatings = characteristics.map(name => guessFor(member)?.characteristics?.[name] ?? null);
    return { member, noteRatings, characteristicRatings };
  });
  const overlaysFor = (key: 'noteRatings' | 'characteristicRatings'): RatingSeries[] => memberRatings
    .filter(item => visibleMembers.includes(item.member) && item[key].some(value => value !== null))
    .map(item => ({ name: nameOf(item.member), color: colorOf(item.member), values: item[key] }));

  return <section className="wine-sheet" aria-label="Smagsdiagrammer">
    <div className="sheet-header"><span className="eyebrow">SMAGSPROFIL</span><h2>Smagsdiagrammer</h2><p>Se klubbens gennemsnit og sammenlign medlemmernes vurderinger.</p></div>
    <aside className="panel rating-overlays"><div><h3>Vis individuelle bedømmelser</h3><p className="small muted">Gennemsnittet vises altid. Slå personernes farvede web til eller fra på begge diagrammer.</p></div><div className="overlay-choices"><span className="overlay-average"><span className="overlay-dot" style={{ backgroundColor: '#4f7a57' }} />Gennemsnit</span>{members.map(member => { const checked = visibleMembers.includes(member); const available = memberRatings.some(item => item.member === member && (item.noteRatings.some(value => value !== null) || item.characteristicRatings.some(value => value !== null))); return <label className={!available ? 'unavailable' : ''} key={member}><input type="checkbox" checked={checked} disabled={!available} onChange={() => setVisibleMembers(current => checked ? current.filter(item => item !== member) : [...current, member])} /><span className="overlay-dot" style={{ backgroundColor: colorOf(member) }} />{nameOf(member)}</label>; })}</div></aside>
    <article className="panel radar-panel"><h3>Smagskarakteristika</h3><p className="small muted">Gennemsnitlig styrke blandt vurderingerne · skala 1–10.</p>{characteristicValues.some(value => value !== null) ? <ExpandableChart title="Smagskarakteristika"><Radar labels={characteristics} values={characteristicValues} series={overlaysFor('characteristicRatings')} hideUnrated characteristicWheel title="Gennemsnitlig styrke for vinens seks smagskarakteristika" /></ExpandableChart> : <div className="wheel-empty">Ingen karakteristika vurderet endnu.</div>}</article>
    <article className="panel taste-wheel"><h3>Smagsnoter</h3><p className="small muted">Gennemsnitlig styrke pr. note · skala 1–10. Kun noter med valgfri styrkevurdering vises; farverne viser smagsgrupperne.</p>{noteValues.some(value => value !== null) ? <ExpandableChart title="Smagsnoter"><Radar labels={notes} values={noteValues} series={overlaysFor('noteRatings')} hideUnrated grouped title="Gennemsnitlig styrke for vinens smagsnoter" /></ExpandableChart> : <div className="wheel-empty">Ingen noter har fået en styrkevurdering endnu. Tilføj styrke under Smag for at tegne hjulet.</div>}</article>
  </section>;
}
