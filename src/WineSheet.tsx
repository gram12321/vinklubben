import { characteristicRatingsOnTen, characteristics, members, notes, notesAsIntensity } from './domain';
import type { Wine } from './domain';

function Radar({ labels, values, title, hideUnrated = false }: { labels: readonly string[]; values: (number | null)[]; title: string; hideUnrated?: boolean }) {
  const axes = labels.flatMap((label, index) => hideUnrated && values[index] === null ? [] : [{ label, value: values[index] ?? 0 }]);
  const visibleLabels = axes.map(item => item.label);
  const visibleValues = axes.map(item => item.value);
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
  return <svg viewBox="0 0 380 380" role="img" aria-label={title}>
    <title>{title}</title>
    {[2.5, 5, 7.5, 10].map(level => <polygon key={level} className="wheel-grid" points={visibleLabels.map((_, index) => { const p = point(index, level); return `${p.x},${p.y}`; }).join(' ')} />)}
    {visibleLabels.map((label, index) => { const p = point(index, 10); return <line key={label} x1={center} y1={center} x2={p.x} y2={p.y} className="wheel-grid" />; })}
    {visibleValues.length > 0 && <polygon className="wheel-area" points={visibleValues.map((value, index) => { const p = point(index, value); return `${p.x},${p.y}`; }).join(' ')} />}
    {visibleValues.map((value, index) => { const p = point(index, value); return <circle key={visibleLabels[index]} className="wheel-point" cx={p.x} cy={p.y} r="3" />; })}
    {visibleLabels.map((label, index) => { const p = labelPoint(index); const lines = label.length > 12 ? label.split(' ') : [label]; return <text key={label} x={p.x} y={p.y} textAnchor={p.x < center - 8 ? 'end' : p.x > center + 8 ? 'start' : 'middle'} dominantBaseline="middle">{lines.map((line, lineIndex) => <tspan key={line} x={p.x} dy={lineIndex === 0 ? `${-(lines.length - 1) * 5}px` : '10px'}>{line}</tspan>)}</text>; })}
  </svg>;
}

function average(values: number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

export function WineSheet({ wine }: { wine: Wine }) {
  const tastings = members.flatMap(member => wine.tastings[member] ? [wine.tastings[member]!] : []);
  const noteValues = notes.map(note => average(tastings.flatMap(tasting => {
    const intensity = notesAsIntensity(tasting)[note];
    return typeof intensity === 'number' ? [intensity] : [];
  })));
  const characteristicValues = characteristics.map(name => average(tastings.flatMap(tasting => {
    const rating = characteristicRatingsOnTen(tasting)[name];
    return typeof rating === 'number' ? [rating] : [];
  })));
  const facts = [
    ['Type', wine.facts.color], ['Drue', wine.facts.grape], ['Land', wine.facts.country], ['Region', wine.facts.region],
    ['Producent', wine.facts.producer], ['Årgang', wine.facts.vintage],
    ['Tid på fad', wine.facts.oakMonths ? `${wine.facts.oakMonths} måneder` : ''],
    ['Pris', wine.facts.price ? `${wine.facts.price} kr.` : ''],
  ] as const;
  return <section className="wine-sheet" aria-label="Vinens præsentation">
    <div className="sheet-header"><span className="eyebrow">VINARKET</span><h2>Vinen i overblik</h2><p>Fakta og jeres oplevelser af glasset, samlet ét sted.</p></div>
    <article className="panel wine-facts-panel"><h3>Vinens fakta</h3><dl className="wine-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || <span className="muted">Ikke oplyst</span>}</dd></div>)}</dl></article>
    <article className="panel radar-panel"><h3>Smagskarakteristika</h3><p className="small muted">Gennemsnitlig styrke blandt vurderingerne · skala 1–10.</p>{characteristicValues.some(value => value !== null) ? <Radar labels={characteristics} values={characteristicValues} title="Gennemsnitlig styrke for vinens seks smagskarakteristika" /> : <div className="wheel-empty">Ingen karakteristika vurderet endnu.</div>}</article>
    <article className="panel taste-wheel"><h3>Smagsnoter</h3><p className="small muted">Gennemsnitlig styrke pr. note · skala 1–10. Uvurderede noter tæller ikke med.</p>{noteValues.some(value => value !== null) ? <Radar labels={notes} values={noteValues} hideUnrated title="Gennemsnitlig styrke for vinens smagsnoter" /> : <div className="wheel-empty">Ingen smagsnoter endnu. Vurder styrken under “Min smag” for at tegne hjulet.</div>}</article>
  </section>;
}
