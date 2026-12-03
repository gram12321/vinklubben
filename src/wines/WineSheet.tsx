import { useId, useState } from 'react';
import { characteristics, members, noteGroups, notes } from '../shared/catalog';
import type { Member, Wine } from '../shared/types';

type RatingSeries = { name: string; color: string; values: (number | null)[] };
const memberColors: Record<Member, string> = { Lars: '#b66345', Jonathan: '#527fa0', Steffensen: '#8a6aab', Gram: '#c18a2e' };
const familyColors = ['#b563a2', '#d2a521', '#82a64b', '#e4a941', '#c75b67', '#74558c', '#a16b53', '#c27b45', '#4c8863', '#8a7a68', '#ca9b68', '#a87045', '#806354'];
const characteristicColors: Record<(typeof characteristics)[number], string> = { Syre: '#d2a521', Aroma: '#b563a2', Fylde: '#c27b45', Krydderi: '#c75b67', Sødme: '#82a64b', Tannin: '#74558c' };
const noteFamilies = noteGroups.flatMap((origin, originIndex) => origin.families.map(family => ({ name: family.name, notes: family.notes as readonly string[], primary: originIndex === 0 }))).map((family, index) => ({ ...family, color: familyColors[index] }));

function noteColor(family: typeof noteFamilies[number] | undefined, note: string): string | undefined {
  if (!family || !family.primary) return family?.color;
  const amount = [0, 0.35, -0.3, 0.55][family.notes.indexOf(note) % 4];
  const target = amount < 0 ? 0 : 255;
  const strength = Math.abs(amount);
  const channels = [1, 3, 5].map(offset => {
    const channel = parseInt(family.color.slice(offset, offset + 2), 16);
    return Math.round(channel + (target - channel) * strength).toString(16).padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

function Radar({ labels, values, series, title, hideUnrated = false, grouped = false, characteristicWheel = false }: { labels: readonly string[]; values: (number | null)[]; series: RatingSeries[]; title: string; hideUnrated?: boolean; grouped?: boolean; characteristicWheel?: boolean }) {
  const chartId = useId();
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
    const distance = grouped || characteristicWheel ? 151 : 143;
    return { x: center + Math.cos(angle) * distance, y: center + Math.sin(angle) * distance };
  };
  const familyFor = (label: string) => noteFamilies.find(family => (family.notes as readonly string[]).includes(label));
  const visibleFamilies = noteFamilies.filter(family => visibleLabels.some(label => (family.notes as readonly string[]).includes(label)));
  const familyArc = (first: number, count: number) => {
    const step = 2 * Math.PI / visibleLabels.length;
    const start = -Math.PI / 2 + (first - 0.5) * step;
    const end = start + count * step;
    const mid = (start + end) / 2;
    const reverse = Math.sin(mid) > 0;
    const arcPoint = (angle: number) => `${center + 123 * Math.cos(angle)} ${center + 123 * Math.sin(angle)}`;
    const from = reverse ? end : start;
    const to = reverse ? start : end;
    return `M ${arcPoint(from)} A 123 123 0 ${end - start > Math.PI ? 1 : 0} ${reverse ? 0 : 1} ${arcPoint(to)}`;
  };
  const sector = (index: number) => {
    const half = Math.PI / visibleLabels.length;
    const angle = -Math.PI / 2 + index * 2 * half;
    const start = { x: center + radius * Math.cos(angle - half), y: center + radius * Math.sin(angle - half) };
    const end = { x: center + radius * Math.cos(angle + half), y: center + radius * Math.sin(angle + half) };
    return `M ${center} ${center} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${half > Math.PI / 2 ? 1 : 0} 1 ${end.x} ${end.y} Z`;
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
    {(grouped || characteristicWheel) && visibleLabels.map((label, index) => {
      const color = characteristicWheel ? characteristicColors[label as keyof typeof characteristicColors] : noteColor(familyFor(label), label);
      return visibleLabels.length === 1
        ? <circle key={label} cx={center} cy={center} r={radius} fill={color} opacity="0.5" />
        : <path key={label} d={sector(index)} fill={color} opacity="0.5" />;
    })}
    {[2.5, 5, 7.5, 10].map(level => <polygon key={level} className="wheel-grid" points={visibleLabels.map((_, index) => { const p = point(index, level); return `${p.x},${p.y}`; }).join(' ')} />)}
    {visibleLabels.map((label, index) => { const p = point(index, 10); return <line key={label} x1={center} y1={center} x2={p.x} y2={p.y} className="wheel-grid" />; })}
    {visibleValues.length > 0 && <polygon className="wheel-area" points={visibleValues.map((value, index) => { const p = point(index, value); return `${p.x},${p.y}`; }).join(' ')} />}
    {visibleValues.map((value, index) => { const p = point(index, value); return <circle key={visibleLabels[index]} className="wheel-point" cx={p.x} cy={p.y} r="3" />; })}
    {visibleSeries.map(item => <g key={item.name} aria-label={`${item.name}s individuelle vurdering`}>{lineSegments(item.values).map((path, index) => <path key={index} d={path} fill="none" stroke={item.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />)}{item.values.map((value, index) => { if (value === null) return null; const p = point(index, value); return <circle key={visibleLabels[index]} cx={p.x} cy={p.y} r="4" fill={item.color} stroke="white" strokeWidth="1.5" />; })}</g>)}
    {characteristicWheel && visibleLabels.map((label, index) => {
      const pathId = `${chartId}-characteristic-${index}`;
      const path = familyArc(index, 1);
      return <g key={label}><path id={pathId} d={path} fill="none" stroke={characteristicColors[label as keyof typeof characteristicColors]} strokeWidth="19" /><text className="taste-family-label" textAnchor="middle" dominantBaseline="central"><textPath href={`#${pathId}`} startOffset="50%">{label}</textPath></text></g>;
    })}
    {grouped && visibleFamilies.map((family, index) => {
      const first = visibleLabels.findIndex(label => family.notes.includes(label));
      const count = visibleLabels.filter(label => family.notes.includes(label)).length;
      const pathId = `${chartId}-family-${index}`;
      const isFullCircle = count === visibleLabels.length;
      const path = isFullCircle ? `M ${center - 123} ${center} A 123 123 0 0 1 ${center + 123} ${center}` : familyArc(first, count);
      const availableWidth = (isFullCircle ? Math.PI : count * 2 * Math.PI / visibleLabels.length) * 123 - 8;
      return <g key={family.name}><title>{family.name}</title>{isFullCircle && <circle cx={center} cy={center} r="123" fill="none" stroke={family.color} strokeWidth="19" />}<path id={pathId} d={path} fill="none" stroke={isFullCircle ? 'none' : family.color} strokeWidth="19" /><text className="taste-family-label" textAnchor="middle" dominantBaseline="central"><textPath href={`#${pathId}`} startOffset="50%" {...(family.name.length * 5 > availableWidth ? { textLength: Math.max(availableWidth, 1), lengthAdjust: 'spacingAndGlyphs' as const } : {})}>{family.name}</textPath></text></g>;
    })}
    {!characteristicWheel && visibleLabels.map((label, index) => { const p = labelPoint(index); const lines = label.length > 12 ? label.split(' ') : [label]; return <text key={label} x={p.x} y={p.y} textAnchor={p.x < center - 8 ? 'end' : p.x > center + 8 ? 'start' : 'middle'} dominantBaseline="middle">{lines.map((line, lineIndex) => <tspan key={line} x={p.x} dy={lineIndex === 0 ? `${-(lines.length - 1) * 5}px` : '10px'}>{line}</tspan>)}</text>; })}
  </svg>;
}

function average(values: number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

export function WineSheet({ wine, previewMember, previewTasting }: { wine: Wine; previewMember?: Member; previewTasting?: Wine['tastings'][Member] }) {
  const [visibleMembers, setVisibleMembers] = useState<Member[]>([]);
  const tastingFor = (member: Member) => previewMember === member && previewTasting ? previewTasting : wine.tastings[member];
  const tastings = members.flatMap(member => { const tasting = tastingFor(member); return tasting ? [tasting] : []; });
  const noteValues = notes.map(note => average(tastings.flatMap(tasting => {
    const intensity = tasting.notes[note];
    return typeof intensity === 'number' ? [intensity] : [];
  })));
  const characteristicValues = characteristics.map(name => average(tastings.flatMap(tasting => {
    const rating = tasting.characteristics[name];
    return typeof rating === 'number' ? [rating] : [];
  })));
  const memberRatings = members.map(member => {
    const tasting = tastingFor(member);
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
    <article className="panel radar-panel"><h3>Smagskarakteristika</h3><p className="small muted">Gennemsnitlig styrke blandt vurderingerne · skala 1–10.</p>{characteristicValues.some(value => value !== null) ? <Radar labels={characteristics} values={characteristicValues} series={overlaysFor('characteristicRatings')} hideUnrated characteristicWheel title="Gennemsnitlig styrke for vinens seks smagskarakteristika" /> : <div className="wheel-empty">Ingen karakteristika vurderet endnu.</div>}</article>
    <article className="panel taste-wheel"><h3>Smagsnoter</h3><p className="small muted">Gennemsnitlig styrke pr. note · skala 0–10. Farverne viser smagsgrupperne; uvurderede noter tæller ikke med.</p>{noteValues.some(value => value !== null) ? <Radar labels={notes} values={noteValues} series={overlaysFor('noteRatings')} hideUnrated grouped title="Gennemsnitlig styrke for vinens smagsnoter" /> : <div className="wheel-empty">Ingen smagsnoter endnu. Vurder styrken under “Min smag” for at tegne hjulet.</div>}</article>
  </section>;
}
