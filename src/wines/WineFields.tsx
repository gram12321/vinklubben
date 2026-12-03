import type { Wine, CellarWine, WineFacts } from '../shared/types';
import { wineTypes } from '../shared/catalog';
import { useRef, useState } from 'react';
import { grapeGroups, regions } from './wineCatalog';
import '../css/grape-picker.css';

const normalize = (value?: string) => (value ?? '').trim().toLocaleLowerCase('da-DK');
const unique = (values: (string | undefined)[]) => [...new Set(values.filter((value): value is string => !!value?.trim()))].sort((a, b) => a.localeCompare(b, 'da'));

export function WineFields({ value, onChange, wines, cellar }: { value: WineFacts; onChange: (value: WineFacts) => void; wines: Wine[]; cellar: CellarWine[] }) {
  const [grapeMenuOpen, setGrapeMenuOpen] = useState(false);
  const grapeField = useRef<HTMLDivElement>(null);
  const records = [...wines.map(wine => wine.facts), ...cellar];
  const countries = unique([...Object.keys(regions), ...records.map(record => record.country), value.country]);
  const regionOptions = unique([...(regions[value.country] ?? []), ...records.filter(record => normalize(record.country) === normalize(value.country)).map(record => record.region), value.region]);
  const producers = unique(records.filter(record => normalize(record.country) === normalize(value.country) && normalize(record.region) === normalize(value.region)).map(record => record.producer));
  const years = Array.from({ length: new Date().getFullYear() - 1899 }, (_, i) => String(new Date().getFullYear() - i));
  const oak = [...Array.from({ length: 37 }, (_, i) => i), ...Array.from({ length: 27 }, (_, i) => (i + 4) * 12)];
  const grapeQuery = normalize(value.grape);
  const groups = grapeGroups(value.country, value.region, value.color);
  const matches = (grapes: string[]) => grapes.filter(grape => !grapeQuery || normalize(grape).includes(grapeQuery));
  const suggestedGrapes = matches(groups.suggested);
  const otherGrapes = matches(groups.others);
  const chooseGrape = (grape: string) => { onChange({ ...value, grape }); setGrapeMenuOpen(false); };
  return <div className="field-grid">
    <label>Land<input list="wine-countries" value={value.country} onChange={event => onChange({ ...value, country: event.target.value, region: '', producer: '' })} /><datalist id="wine-countries">{countries.map(country => <option key={country} value={country} />)}</datalist></label>
    <label>Region<input list="wine-regions" disabled={!value.country.trim()} value={value.region ?? ''} onChange={event => onChange({ ...value, region: event.target.value, producer: '' })} /><datalist id="wine-regions">{regionOptions.map(region => <option key={region} value={region} />)}</datalist></label>
    <label>Producent<input list="wine-producers" value={value.producer ?? ''} onChange={event => onChange({ ...value, producer: event.target.value })} /><datalist id="wine-producers">{value.country.trim() && value.region?.trim() && producers.map(producer => <option key={producer} value={producer} />)}</datalist></label>
    <label>Type<select value={value.color ?? ''} onChange={event => onChange({ ...value, color: (event.target.value || undefined) as WineFacts['color'] })}><option value="">Ikke oplyst</option>{wineTypes.map(type => <option key={type}>{type}</option>)}</select></label>
    <label className="grape-field">Drue<div className="grape-picker" ref={grapeField} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setGrapeMenuOpen(false); }}><input role="combobox" aria-autocomplete="list" aria-expanded={grapeMenuOpen} aria-controls="wine-grapes" value={value.grape} onFocus={() => setGrapeMenuOpen(true)} onChange={event => { onChange({ ...value, grape: event.target.value }); setGrapeMenuOpen(true); }} onKeyDown={event => { if (event.key === 'Escape') setGrapeMenuOpen(false); else if (event.key === 'ArrowDown' && !grapeMenuOpen) setGrapeMenuOpen(true); }} />{grapeMenuOpen && <div className="grape-options" id="wine-grapes" role="listbox"><div className="grape-group"><span className="grape-group-title">Foreslåede druer</span>{suggestedGrapes.length ? suggestedGrapes.map(grape => <button type="button" role="option" aria-selected={grape === value.grape} key={grape} onClick={() => chooseGrape(grape)}>{grape}</button>) : <span className="grape-empty">Ingen forslag matcher</span>}</div><div className="grape-group"><span className="grape-group-title">Øvrige druer</span>{otherGrapes.length ? otherGrapes.map(grape => <button type="button" role="option" aria-selected={grape === value.grape} key={grape} onClick={() => chooseGrape(grape)}>{grape}</button>) : <span className="grape-empty">Ingen øvrige druer matcher</span>}</div></div>}</div></label>
    <label>Årgang<select value={value.vintage ?? ''} onChange={event => onChange({ ...value, vintage: event.target.value })}><option value="">Ikke oplyst</option><option value="NV">NV (uden årgang)</option>{value.vintage && value.vintage !== 'NV' && !years.includes(value.vintage) && <option value={value.vintage}>{value.vintage}</option>}{years.map(year => <option key={year}>{year}</option>)}</select></label>
    <label>Tid på fad<select value={value.oakMonths ?? ''} onChange={event => onChange({ ...value, oakMonths: event.target.value })}><option value="">Ikke oplyst</option>{value.oakMonths && !oak.includes(Number(value.oakMonths)) && <option value={value.oakMonths}>{value.oakMonths} måneder</option>}{oak.map(months => <option key={months} value={months}>{months <= 36 ? `${months} måneder` : `${months / 12} år`}</option>)}</select></label>
    <label>Pris i kr.<input type="number" min="0" step="any" value={value.price} onChange={event => onChange({ ...value, price: event.target.value })} /></label>
  </div>;
}
