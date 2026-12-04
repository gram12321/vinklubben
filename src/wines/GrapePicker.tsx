import { useRef, useState } from 'react';
import type { WineType } from '../shared/types';
import { grapeBlendForSelection, grapeBlends, grapeGroups } from './wineCatalog';

const normalize = (value: string) => value.trim().toLocaleLowerCase('da-DK');

export function GrapePicker({ value, blend, country, region, color, disabled, onChange }: {
  value: string[];
  blend?: string;
  country: string;
  region?: string;
  color?: WineType;
  disabled?: boolean;
  onChange: (grapes: string[], blend?: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const groups = grapeGroups(country, region, color);
  const selectedBlend = grapeBlends.find(item => item.id === blend);
  const extraGrapes = value.filter(grape => !selectedBlend?.grapes.some(base => normalize(base) === normalize(grape)));
  const summary = [...(selectedBlend ? [selectedBlend.label] : []), ...extraGrapes].join(' · ') || value.join(', ');
  const matches = (grapes: string[]) => grapes.filter(grape => !query.trim() || normalize(grape).includes(normalize(query)));
  const addGrapes = (grapes: string[]) => {
    const next = [...value];
    for (const grape of grapes) {
      const cleaned = grape.trim();
      if (cleaned && !next.some(item => normalize(item) === normalize(cleaned))) next.push(cleaned);
    }
    onChange(next, grapeBlendForSelection(next)?.id ?? blend);
    setQuery('');
  };
  const addGrape = (grape: string) => addGrapes([grape]);
  const selectBlend = (id: string) => {
    const selected = grapeBlends.find(item => item.id === id);
    const previous = grapeBlends.find(item => item.id === blend);
    if (!selected) return;
    if (blend === id) {
      onChange(value.filter(grape => !selected.grapes.some(base => normalize(base) === normalize(grape))), undefined);
      return;
    }
    const extras = previous ? value.filter(grape => !previous.grapes.some(base => normalize(base) === normalize(grape))) : value;
    onChange([...selected.grapes, ...extras.filter(grape => !selected.grapes.some(base => normalize(base) === normalize(grape)))], id);
  };
  const clear = () => onChange([], undefined);
  const removeGrape = (grape: string) => {
    const next = value.filter(item => normalize(item) !== normalize(grape));
    onChange(next, grapeBlendForSelection(next)?.id ?? blend);
  };
  return <div className="grape-picker" ref={picker} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
  }}>
    {(summary || value.length > 0) && <div className="grape-selected" title={summary}>
      <span className="grape-summary">{summary}</span>
      {!disabled && <button type="button" aria-label="Ryd valgte druer" onClick={clear}>×</button>}
    </div>}
    <input aria-label="Søg eller vælg drue eller blend" aria-autocomplete="list" aria-expanded={open} value={query} disabled={disabled} onFocus={() => setOpen(true)} onChange={event => {
      const text = event.target.value;
      if (text.includes(',')) {
        const parts = text.split(',');
        addGrapes(parts.slice(0, -1));
        setQuery(parts.at(-1) ?? '');
      } else setQuery(text);
      setOpen(true);
    }} onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ',') {
        event.preventDefault();
        addGrape(query);
      } else if (event.key === 'Escape') setOpen(false);
    }} placeholder="Søg eller skriv en drue" />
    {open && !disabled && <div className="grape-options" role="listbox">
      {(selectedBlend || extraGrapes.length > 0) && <>
        <span className="grape-group-title">Valgte</span>
        {selectedBlend && <button type="button" role="option" aria-selected="true" onMouseDown={event => event.preventDefault()} onClick={() => selectBlend(selectedBlend.id)}>{selectedBlend.label} · fjern</button>}
        {extraGrapes.map(grape => <button type="button" role="option" aria-selected="true" key={grape} onMouseDown={event => event.preventDefault()} onClick={() => removeGrape(grape)}>{grape} · fjern</button>)}
      </>}
      <span className="grape-group-title">Foreslåede druer og blends</span>
      {groups.suggestedBlends.filter(item => !query.trim() || normalize(item.label).includes(normalize(query))).map(item => <button type="button" role="option" aria-selected={blend === item.id} key={item.id} onMouseDown={event => event.preventDefault()} onClick={() => selectBlend(item.id)}>{item.label}</button>)}
      {matches(groups.suggested).filter(grape => !value.some(item => normalize(item) === normalize(grape))).map(grape => <button type="button" role="option" key={grape} onMouseDown={event => event.preventDefault()} onClick={() => addGrape(grape)}>{grape}</button>)}
      <span className="grape-group-title">Øvrige druer og blends</span>
      {groups.otherBlends.filter(item => !query.trim() || normalize(item.label).includes(normalize(query))).map(item => <button type="button" role="option" aria-selected={blend === item.id} key={item.id} onMouseDown={event => event.preventDefault()} onClick={() => selectBlend(item.id)}>{item.label}</button>)}
      {matches(groups.others).filter(grape => !value.some(item => normalize(item) === normalize(grape))).map(grape => <button type="button" role="option" key={grape} onMouseDown={event => event.preventDefault()} onClick={() => addGrape(grape)}>{grape}</button>)}
      {!!query.trim() && ![...groups.suggested, ...groups.others, ...grapeBlends.map(item => item.label)].some(item => normalize(item) === normalize(query)) && <button type="button" onMouseDown={event => event.preventDefault()} onClick={() => addGrape(query)}>Tilføj “{query.trim()}” som drue</button>}
    </div>}
  </div>;
}
