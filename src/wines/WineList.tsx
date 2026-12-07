import { useState } from 'react';
import type { Activity, Wine } from '../shared/types';
import { wineTypes } from '../shared/catalog';
import '../css/wine-list.css';

function countryKey(value: string): string {
  return value.trim().toLocaleLowerCase('da-DK');
}

function priceOf(wine: Wine): number | null {
  const value = wine.facts.price?.trim();
  if (!value) return null;
  const price = Number(value.replace(',', '.'));
  return Number.isFinite(price) ? price : null;
}

export function WineList({ wines, activities, onSelect }: { wines: Wine[]; activities: Activity[]; onSelect: (id: string) => void }) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [activity, setActivity] = useState('');
  const [country, setCountry] = useState('');
  const [type, setType] = useState('');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sort, setSort] = useState('recent');
  const byId = new Map(activities.map(item => [item.id, item]));
  const activityId = (wine: Wine) => wine.activityId;
  const countries = new Map<string, string>();
  for (const wine of wines) {
    const value = wine.facts.country?.trim();
    if (value && !countries.has(countryKey(value))) countries.set(countryKey(value), value);
  }
  const knownPrices = wines.map(priceOf).filter((value): value is number => value !== null);
  const priceLimit = Math.max(500, Math.ceil(Math.max(...knownPrices, 0) / 100) * 100);
  const orderedActivities = [...activities].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') ||
    (a.time || '99:99').localeCompare(b.time || '99:99') || a.name.localeCompare(b.name, 'da') || a.id.localeCompare(b.id));
  const activityOrder = new Map(orderedActivities.map((item, index) => [item.id, index]));
  const defaultOrder = (a: Wine, b: Wine) =>
    (activityOrder.get(activityId(a)) ?? activities.length) - (activityOrder.get(activityId(b)) ?? activities.length) ||
    (a.createdAt ?? '').localeCompare(b.createdAt ?? '') || a.id.localeCompare(b.id);
  const filtered = wines.filter(wine => {
    const price = priceOf(wine);
    return (!activity || activityId(wine) === activity) && (!country || countryKey(wine.facts.country ?? '') === country) &&
      (!type || wine.facts.color === type) && (maxPrice === null || (price !== null && price <= maxPrice));
  }).sort((a, b) => {
    if (sort === 'recent') return (b.createdAt ?? '').localeCompare(a.createdAt ?? '') || defaultOrder(a, b);
    if (sort === 'priceAsc' || sort === 'priceDesc') {
      const left = priceOf(a); const right = priceOf(b);
      if (left === null || right === null) return left === right ? defaultOrder(a, b) : left === null ? 1 : -1;
      return (sort === 'priceAsc' ? left - right : right - left) || defaultOrder(a, b);
    }
    const values = sort === 'country' ? [a.facts.country, b.facts.country] : sort === 'type' ? [a.facts.color, b.facts.color] :
      sort === 'activity' ? [byId.get(activityId(a))?.name, byId.get(activityId(b))?.name] : null;
    if (values) {
      if (!values[0] || !values[1]) return !values[0] && !values[1] ? defaultOrder(a, b) : !values[0] ? 1 : -1;
      return values[0].localeCompare(values[1], 'da', { sensitivity: 'base' }) || defaultOrder(a, b);
    }
    return defaultOrder(a, b);
  });

  return <>
    <button type="button" className="text-button wine-filter-toggle" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(open => !open)}>{filtersOpen ? 'Skjul filtre' : 'Vis filtre'}</button>
    {filtersOpen && <div className="wine-filters">
      <label>Sortér<select value={sort} onChange={event => setSort(event.target.value)}><option value="recent">Nyeste foerst</option><option value="trip">Event og aktivitet</option><option value="activity">Aktivitet</option><option value="country">Land</option><option value="type">Type</option><option value="priceAsc">Pris: lav til høj</option><option value="priceDesc">Pris: høj til lav</option></select></label>
      <label>Aktivitet<select value={activity} onChange={event => setActivity(event.target.value)}><option value="">Alle aktiviteter</option>{orderedActivities.filter(item => wines.some(wine => activityId(wine) === item.id)).map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
      <label>Land<select value={country} onChange={event => setCountry(event.target.value)}><option value="">Alle lande</option>{[...countries].sort((a, b) => a[1].localeCompare(b[1], 'da')).map(([key, name]) => <option value={key} key={key}>{name}</option>)}</select></label>
      <label>Type<select value={type} onChange={event => setType(event.target.value)}><option value="">Alle typer</option>{wineTypes.map(item => <option key={item}>{item}</option>)}</select></label>
      <label className="wine-price-filter"><span>Maks. pris <strong>{maxPrice === null ? 'Alle' : `${new Intl.NumberFormat('da-DK').format(maxPrice)} kr.`}</strong></span><input aria-label="Maksimal vinpris i kroner" type="range" min="0" max={priceLimit} step="10" value={maxPrice ?? priceLimit} onChange={event => setMaxPrice(Number(event.target.value) >= priceLimit ? null : Number(event.target.value))} /><span className="wine-price-scale"><span>0 kr.</span><span>{new Intl.NumberFormat('da-DK').format(priceLimit)} kr.</span></span></label>
    </div>}
    <p className="wine-count" role="status">{filtered.length} af {wines.length} vine</p>
    {filtered.length ? <div className="wine-grid">{filtered.map(item => <button className="wine-card" key={item.id} onClick={() => onSelect(item.id)}><div className="wine-image">{item.photo ? <img src={item.photo} alt="" /> : <span>♙</span>}</div><div className="wine-card-copy"><span className="eyebrow">{byId.get(activityId(item))?.name ?? (!item.eventId ? 'Hele gruppen' : 'Ingen bestemt aktivitet')}</span><strong>{item.name || 'Den hemmelige flaske'}</strong>{item.description?.trim() && <p className="wine-card-description">{item.description.trim()}</p>}<b>Se vin og smagning →</b></div></button>)}</div> : <div className="empty"><h2>Ingen vine matcher filtrene</h2><p>Prøv at ændre dine valg.</p></div>}
  </>;
}
