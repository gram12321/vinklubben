import { useState } from 'react';
import { characteristics, members, notes } from '../shared/catalog';
import type { Member, Wine } from '../shared/types';

type RatingSeries = { name: string; color: string; values: (number | null)[] };
const memberColors: Record<Member, string> = { Lars: '#b66345', Jonathan: '#527fa0', Steffensen: '#8a6aab', Gram: '#c18a2e' };

function Radar({ labels, values, series, title, hideUnrated = false }: { labels: readonly string[]; values: (number | null)[]; series: RatingSeries[]; title: string; hideUnrated?: boolean }) {
  const axes = labels.flatMap((label, index) => hideUnrated && values[index] === null ? [] : [{ label, value: values[index] ?? 0, sourceIndex: index }]);
  const visibleLabels = axes.map(item => item.label);
  const visibleValues = axes.map(item => item.value);
  const visibleSeries = series.map(item => ({ ...item, values: axes.map(axis => item.values[axis.sourceIndex]) })).filter(item => item.values.some(value => value !== null));
  const center = 190;
  const radius = 112;
  const point = (index: number, value: number) => {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / visibleLabels.length;
    const distance = radius * value / 10;
    return { x: center + Math.cos(angle) * distance, y: center + Math.sin(angle) * distance };
  };
  const labelPoint = (index: number) => {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / visibleLabels.length;
    return { x: center + Math.cos(angle) * 143, y: center + Math.sin(angle) * 143 };
  };
  function lineSegments(seriesValues: (number | null)[]): string[] {
    const segments: string[][] = [];
    let current: string[] = [];
    seriesValues.forEach((value, index) => {
      if (value === null) {
        if (current.length) segments.push(current);
        current = [];
      } else {
        const p = point(index, value);
        current.push(`${current.length ? 'L' : 'M'} ${p.x} ${p.y}`);
      }
    });
    if (current.length) segments.push(current);
    const isComplete = seriesValues.length > 2 && seriesValues.every(value => value !== null);
    return segments.map(segment => segment.join(' ') + (isComplete ? ' Z' : ''));
  }
  return <svg viewBox="0 0 380 380" role="img" aria-label={title}>
    <title>{title}</title>
    {[2.5, 5, 7.5, 10].map(level => <polygon key={level} className="wheel-grid" points={visibleLabels.map((_, index) => { const p = point(index, level); return `${p.x},${p.y}`; }).join(' ')} />)}
    {visibleLabels.map((label, index) => { const p = point(index, 10); return <line key={label} x1={center} y1={center} x2={p.x} y2={p.y} className="wheel-grid" />; })}
    {visibleValues.length > 0 && <polygon className="wheel-area" points={visibleValues.map((value, index) => { const p = point(index, value); return `${p.x},${p.y}`; }).join(' ')} />}
    {visibleValues.map((value, index) => { const p = point(index, value); return <circle key={visibleLabels[index]} className="wheel-point" cx={p.x} cy={p.y} r="3" />; })}
    {visibleSeries.map(item => <g key={item.name} aria-label={`${item.name}s individuelle vurdering`}>{lineSegments(item.values).map((path, index) => <path key={index} d={path} fill="none" stroke={item.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />)}{item.values.map((value, index) => { if (value === null) return null; const p = point(index, value); return <circle key={visibleLabels[index]} cx={p.x} cy={p.y} r="4" fill={item.color} stroke="white" strokeWidth="1.5" />; })}</g>)}
    {visibleLabels.map((label, index) => { const p = labelPoint(index); const lines = label.length > 12 ? label.split(' ') : [label]; return <text key={label} x={p.x} y={p.y} textAnchor={p.x < center - 8 ? 'end' : p.x > center + 8 ? 'start' : 'middle'} dominantBaseline="middle">{lines.map((line, lineIndex) => <tspan key={line} x={p.x} dy={lineIndex === 0 ? `${-(lines.length - 1) * 5}px` : '10px'}>{line}</tspan>)}</text>; })}
  </svg>;
}

function average(values: number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

export function WineSheet({ wine }: { wine: Wine }) {
  const [visibleMembers, setVisibleMembers] = useState<Member[]>([]);
  const tastings = members.flatMap(member => wine.tastings[member] ? [wine.tastings[member]!] : []);
  const noteValues = notes.map(note => average(tastings.flatMap(tasting => {
    const intensity = tasting.notes[note];
    return typeof intensity === 'number' ? [intensity] : [];
  })));
  const characteristicValues = characteristics.map(name => average(tastings.flatMap(tasting => {
    const rating = tasting.characteristics[name];
    return typeof rating === 'number' ? [rating] : [];
  })));
  const memberRatings = members.map(member => {
    const tasting = wine.tastings[member];
    const noteRatings = notes.map(note => tasting ? tasting.notes[note] ?? null : null);
    const characteristicRatings = characteristics.map(name => tasting ? tasting.characteristics[name] ?? null : null);
    return { member, noteRatings, characteristicRatings };
  });
  const overlaysFor = (key: 'noteRatings' | 'characteristicRatings'): RatingSeries[] => memberRatings
    .filter(item => visibleMembers.includes(item.member) && item[key].some(value => value !== null))
    .map(item => ({ name: item.member, color: memberColors[item.member], values: item[key] }));
  const facts = [
    ['Type', wine.facts.color], ['Drue', wine.facts.grape], ['Land', wine.facts.country], ['Region', wine.facts.region],
    ['Producent', wine.facts.producer], ['Årgang', wine.facts.vintage],
    ['Tid på fad', wine.facts.oakMonths ? `${wine.facts.oakMonths} måneder` : ''],
    ['Pris', wine.facts.price ? `${wine.facts.price} kr.` : ''],
  ] as const;
  return <section className="wine-sheet" aria-label="Vinens præsentation">
    <div className="sheet-header"><span className="eyebrow">VINARKET</span><h2>Vinen i overblik</h2><p>Fakta og jeres oplevelser af glasset, samlet ét sted.</p></div>
    <article className="panel wine-facts-panel"><h3>Vinens fakta</h3><dl className="wine-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || <span className="muted">Ikke oplyst</span>}</dd></div>)}</dl></article>
    <aside className="panel rating-overlays"><div><h3>Vis individuelle bedømmelser</h3><p className="small muted">Gennemsnittet vises altid. Slå personernes farvede web til eller fra på begge diagrammer.</p></div><div className="overlay-choices"><span className="overlay-average"><span className="overlay-dot" style={{ backgroundColor: '#4f7a57' }} />Gennemsnit</span>{members.map(member => { const checked = visibleMembers.includes(member); const available = memberRatings.some(item => item.member === member && (item.noteRatings.some(value => value !== null) || item.characteristicRatings.some(value => value !== null))); return <label className={!available ? 'unavailable' : ''} key={member}><input type="checkbox" checked={checked} disabled={!available} onChange={() => setVisibleMembers(current => checked ? current.filter(item => item !== member) : [...current, member])} /><span className="overlay-dot" style={{ backgroundColor: memberColors[member] }} />{member}</label>; })}</div></aside>
    <article className="panel radar-panel"><h3>Smagskarakteristika</h3><p className="small muted">Gennemsnitlig styrke blandt vurderingerne · skala 1–10.</p>{characteristicValues.some(value => value !== null) ? <Radar labels={characteristics} values={characteristicValues} series={overlaysFor('characteristicRatings')} hideUnrated title="Gennemsnitlig styrke for vinens seks smagskarakteristika" /> : <div className="wheel-empty">Ingen karakteristika vurderet endnu.</div>}</article>
    <article className="panel taste-wheel"><h3>Smagsnoter</h3><p className="small muted">Gennemsnitlig styrke pr. note · skala 1–10. Uvurderede noter tæller ikke med.</p>{noteValues.some(value => value !== null) ? <Radar labels={notes} values={noteValues} series={overlaysFor('noteRatings')} hideUnrated title="Gennemsnitlig styrke for vinens smagsnoter" /> : <div className="wheel-empty">Ingen smagsnoter endnu. Vurder styrken under “Min smag” for at tegne hjulet.</div>}</article>
  </section>;
}
