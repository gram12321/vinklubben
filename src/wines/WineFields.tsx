import { useId } from 'react';
import type { Wine, CellarWine, WineFacts } from '../shared/types';
import { wineTypes } from '../shared/catalog';
import { regions } from './wineCatalog';
import { GrapePicker } from './GrapePicker';
import '../css/grape-picker.css';

const normalize = (value?: string) => (value ?? '').trim().toLocaleLowerCase('da-DK');
const unique = (values: (string | undefined)[]) => [...new Set(values.filter((value): value is string => !!value?.trim()))].sort((a, b) => a.localeCompare(b, 'da'));
const oak = [...Array.from({ length: 37 }, (_, i) => i), ...Array.from({ length: 27 }, (_, i) => (i + 4) * 12)];

export function OakSlider({ value, onChange, title = 'Tid på fad', disabled = false }: { value?: string; onChange: (value: string) => void; title?: string; disabled?: boolean }) {
  const generatedId = useId();
  const numericValue = Number(value);
  const hasValue = !!value?.trim() && Number.isFinite(numericValue) && numericValue >= 0;
  const stops = hasValue && !oak.includes(numericValue) ? [...oak, numericValue].sort((a, b) => a - b) : oak;
  const index = hasValue ? stops.indexOf(numericValue) : 0;
  const label = !hasValue ? 'Ikke oplyst' : numericValue <= 36 ? `${numericValue} måneder` : `${numericValue / 12} år`;
  const id = `oak-slider-${generatedId}`;
  return <div className="oak-slider">
    <div className="oak-slider-head"><label htmlFor={id}>{title}</label><output htmlFor={id}>{label}</output>{hasValue && !disabled && <button type="button" className="oak-clear" aria-label="Ryd fadlagring" onClick={() => onChange('')}>Ryd</button>}</div>
    <input id={id} type="range" min="0" max={stops.length - 1} step="1" value={Math.max(0, index)} disabled={disabled} aria-valuetext={label} onChange={event => onChange(String(stops[Number(event.target.value)]))} />
    <div className="oak-slider-scale"><span>0 mdr.</span><span>36 mdr. → år</span><span>30 år</span></div>
  </div>;
}

export function WineFields({ value, onChange, wines, cellar }: { value: WineFacts; onChange: (value: WineFacts) => void; wines: Wine[]; cellar: CellarWine[] }) {
  const records = [...wines.map(wine => wine.facts), ...cellar];
  const countries = unique([...Object.keys(regions), ...records.map(record => record.country), value.country]);
  const regionOptions = unique([...(regions[value.country] ?? []), ...records.filter(record => normalize(record.country) === normalize(value.country)).map(record => record.region), value.region]);
  const producers = unique(records.filter(record => normalize(record.country) === normalize(value.country) && normalize(record.region) === normalize(value.region)).map(record => record.producer));
  const years = Array.from({ length: new Date().getFullYear() - 1899 }, (_, i) => String(new Date().getFullYear() - i));
  return <div className="field-grid">
    <label>Land<input list="wine-countries" value={value.country} onChange={event => onChange({ ...value, country: event.target.value, region: '', producer: '' })} /><datalist id="wine-countries">{countries.map(country => <option key={country} value={country} />)}</datalist></label>
    <label>Region<input list="wine-regions" disabled={!value.country.trim()} value={value.region ?? ''} onChange={event => onChange({ ...value, region: event.target.value, producer: '' })} /><datalist id="wine-regions">{regionOptions.map(region => <option key={region} value={region} />)}</datalist></label>
    <label>Producent<input list="wine-producers" value={value.producer ?? ''} onChange={event => onChange({ ...value, producer: event.target.value })} /><datalist id="wine-producers">{value.country.trim() && value.region?.trim() && producers.map(producer => <option key={producer} value={producer} />)}</datalist></label>
    <label>Type<select value={value.color ?? ''} onChange={event => onChange({ ...value, color: (event.target.value || undefined) as WineFacts['color'] })}><option value="">Ikke oplyst</option>{wineTypes.map(type => <option key={type}>{type}</option>)}</select></label>
    <label className="grape-field">Druer <GrapePicker value={value.grapes ?? []} blend={value.grapeBlend} country={value.country} region={value.region} color={value.color} onChange={(grapes, grapeBlend) => onChange({ ...value, grapes, grapeBlend })} /></label>
    <label>Årgang<select value={value.vintage ?? ''} onChange={event => onChange({ ...value, vintage: event.target.value })}><option value="">Ikke oplyst</option><option value="NV">NV (uden årgang)</option>{value.vintage && value.vintage !== 'NV' && !years.includes(value.vintage) && <option value={value.vintage}>{value.vintage}</option>}{years.map(year => <option key={year}>{year}</option>)}</select></label>
    <OakSlider value={value.oakMonths} onChange={oakMonths => onChange({ ...value, oakMonths })} />
    <label>Pris i kr.<input type="number" min="0" step="any" value={value.price} onChange={event => onChange({ ...value, price: event.target.value })} /></label>
  </div>;
}
