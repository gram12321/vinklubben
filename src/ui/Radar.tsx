import { useId } from 'react';
import { characteristics, noteGroups } from '../shared/catalog';

export type RatingSeries = { name: string; color: string; values: (number | null)[] };
const familyColors = ['#a97895', '#c99f20', '#d6a64c', '#e6b96b', '#b94750', '#703b50', '#895c50', '#a56a45', '#64815b', '#786553', '#89847a', '#75695d', '#655651'];
const characteristicColors: Record<(typeof characteristics)[number], string> = { Syre: '#c99f20', Aroma: '#d6a052', Fylde: '#bd764b', Krydderi: '#a94e4e', Sødme: '#a75d77', Tannin: '#806078' };
const noteFamilies = noteGroups.flatMap((origin, originIndex) => origin.families.map(family => ({ name: family.name, notes: family.notes as readonly string[], primary: originIndex === 0 }))).map((family, index) => ({ ...family, color: familyColors[index] }));

function noteColor(family: typeof noteFamilies[number] | undefined, note: string): string | undefined {
  if (!family || !family.primary) return family?.color;
  const amount = [0, 0.12, -0.1, 0.2][family.notes.indexOf(note) % 4];
  const target = amount < 0 ? 0 : 255;
  const strength = Math.abs(amount);
  const channels = [1, 3, 5].map(offset => {
    const channel = parseInt(family.color.slice(offset, offset + 2), 16);
    return Math.round(channel + (target - channel) * strength).toString(16).padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

export function Radar({ labels, values, series, title, hideUnrated = false, grouped = false, characteristicWheel = false }: { labels: readonly string[]; values: (number | null)[]; series: RatingSeries[]; title: string; hideUnrated?: boolean; grouped?: boolean; characteristicWheel?: boolean }) {
  const chartId = useId();
  const axes = labels.flatMap((label, index) => hideUnrated && values[index] === null ? [] : [{ label, value: values[index] ?? 0, sourceIndex: index }]);
  const visibleLabels = axes.map(item => item.label);
  const visibleValues = axes.map(item => item.value);
  const visibleSeries = series.map(item => ({ ...item, values: axes.map(axis => item.values[axis.sourceIndex]) })).filter(item => item.values.some(value => value !== null));
  const radius = grouped ? Math.max(112, visibleLabels.length * 7) : 112;
  const center = radius + 100;
  const ringRadius = radius + 11;
  const point = (index: number, value: number) => {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / visibleLabels.length;
    const distance = radius * value / 10;
    return { x: center + Math.cos(angle) * distance, y: center + Math.sin(angle) * distance };
  };
  const labelPoint = (index: number) => {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / visibleLabels.length;
    const distance = radius + (grouped || characteristicWheel ? 39 : 31);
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
    const arcPoint = (angle: number) => `${center + ringRadius * Math.cos(angle)} ${center + ringRadius * Math.sin(angle)}`;
    const from = reverse ? end : start;
    const to = reverse ? start : end;
    return `M ${arcPoint(from)} A ${ringRadius} ${ringRadius} 0 ${end - start > Math.PI ? 1 : 0} ${reverse ? 0 : 1} ${arcPoint(to)}`;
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
  return <svg viewBox={`0 0 ${center * 2} ${center * 2}`} style={grouped ? { minWidth: `${center * 2}px` } : undefined} role="img" aria-label={title}>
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
      const path = isFullCircle ? `M ${center - ringRadius} ${center} A ${ringRadius} ${ringRadius} 0 0 1 ${center + ringRadius} ${center}` : familyArc(first, count);
      const availableWidth = (isFullCircle ? Math.PI : count * 2 * Math.PI / visibleLabels.length) * ringRadius - 8;
      const fontSize = Math.min(8, Math.max(3, availableWidth / (family.name.length * 0.6)));
      return <g key={family.name}><title>{family.name}</title>{isFullCircle && <circle cx={center} cy={center} r={ringRadius} fill="none" stroke={family.color} strokeWidth="19" />}<path id={pathId} d={path} fill="none" stroke={isFullCircle ? 'none' : family.color} strokeWidth="19" /><text className="taste-family-label" style={{ fontSize }} textAnchor="middle" dominantBaseline="central"><textPath href={`#${pathId}`} startOffset="50%" textLength={Math.min(availableWidth, family.name.length * fontSize * 0.6)} lengthAdjust="spacingAndGlyphs">{family.name}</textPath></text></g>;
    })}
    {!characteristicWheel && visibleLabels.map((label, index) => { const p = labelPoint(index); const lines = label.length > 12 ? label.split(' ') : [label]; return <text key={label} x={p.x} y={p.y} textAnchor={p.x < center - 8 ? 'end' : p.x > center + 8 ? 'start' : 'middle'} dominantBaseline="middle">{lines.map((line, lineIndex) => <tspan key={line} x={p.x} dy={lineIndex === 0 ? `${-(lines.length - 1) * 5}px` : '10px'}>{line}</tspan>)}</text>; })}
  </svg>;
}

