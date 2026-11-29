import { useState } from 'react';
import type { Activity, Wine } from './domain';
import { wineTypes } from './wineTypes';
import './wineList.css';

function countryKey(value: string): string {
  return value.trim().toLocaleLowerCase('da-DK');
}

function priceOf(wine: Wine): number | null {
  const value = wine.facts.price?.trim();
  if (!value) return null;
  const price = Number(value.replace(',', '.'));
  return Number.isFinite(price) ? price : null;
}

export function WineList({ wines, places, onSelect }: { wines: Wine[]; places: Activity[]; onSelect: (id: string) => void }) {
  const [place, setPlace] = useState('');
  const [country, setCountry] = useState('');
  const [type, setType] = useState('');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sort, setSort] = useState('trip');
  const byId = new Map(places.map(item => [item.id, item]));
  const activityId = (wine: Wine) => wine.activityId ?? wine.placeId;
  const countries = new Map<string, string>();
  for (const wine of wines) {
    const value = wine.facts.country?.trim();
    if (value && !countries.has(countryKey(value))) countries.set(countryKey(value), value);
  }
  const knownPrices = wines.map(priceOf).filter((value): value is number => value !== null);
  const priceLimit = Math.max(500, Math.ceil(Math.max(...knownPrices, 0) / 100) * 100);
  const orderedPlaces = [...places].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') ||
    (a.time || '99:99').localeCompare(b.time || '99:99') || a.name.localeCompare(b.name, 'da') || a.id.localeCompare(b.id));
  const placeOrder = new Map(orderedPlaces.map((item, index) => [item.id, index]));
  const defaultOrder = (a: Wine, b: Wine) =>
    (placeOrder.get(activityId(a)) ?? places.length) - (placeOrder.get(activityId(b)) ?? places.length) ||
    (a.createdAt ?? '').localeCompare(b.createdAt ?? '') || a.id.localeCompare(b.id);
  const filtered = wines.filter(wine => {
    const price = priceOf(wine);
    return (!place || activityId(wine) === place) && (!country || countryKey(wine.facts.country ?? '') === country) &&
      (!type || wine.facts.color === type) && (maxPrice === null || (price !== null && price <= maxPrice));
  }).sort((a, b) => {
    if (sort === 'priceAsc' || sort === 'priceDesc') {
      const left = priceOf(a); const right = priceOf(b);
      if (left === null || right === null) return left === right ? defaultOrder(a, b) : left === null ? 1 : -1;
      return (sort === 'priceAsc' ? left - right : right - left) || defaultOrder(a, b);
    }
    const values = sort === 'country' ? [a.facts.country, b.facts.country] : sort === 'type' ? [a.facts.color, b.facts.color] :
      sort === 'place' ? [byId.get(activityId(a))?.name, byId.get(activityId(b))?.name] : null;
    if (values) {
      if (!values[0] || !values[1]) return !values[0] && !values[1] ? defaultOrder(a, b) : !values[0] ? 1 : -1;
      return values[0].localeCompare(values[1], 'da', { sensitivity: 'base' }) || defaultOrder(a, b);
    }
    return defaultOrder(a, b);
  });

  return <>
    <div className="wine-filters">
      <label>Sortér<select value={sort} onChange={event => setSort(event.target.value)}><option value="trip">Event og sted</option><option value="place">Sted</option><option value="country">Land</option><option value="type">Type</option><option value="priceAsc">Pris: lav til høj</option><option value="priceDesc">Pris: høj til lav</option></select></label>
      <label>Sted<select value={place} onChange={event => setPlace(event.target.value)}><option value="">Alle steder</option>{orderedPlaces.filter(item => wines.some(wine => activityId(wine) === item.id)).map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
      <label>Land<select value={country} onChange={event => setCountry(event.target.value)}><option value="">Alle lande</option>{[...countries].sort((a, b) => a[1].localeCompare(b[1], 'da')).map(([key, name]) => <option value={key} key={key}>{name}</option>)}</select></label>
      <label>Type<select value={type} onChange={event => setType(event.target.value)}><option value="">Alle typer</option>{wineTypes.map(item => <option key={item}>{item}</option>)}</select></label>
      <label className="wine-price-filter"><span>Maks. pris <strong>{maxPrice === null ? 'Alle' : `${new Intl.NumberFormat('da-DK').format(maxPrice)} kr.`}</strong></span><input aria-label="Maksimal vinpris i kroner" type="range" min="0" max={priceLimit} step="10" value={maxPrice ?? priceLimit} onChange={event => setMaxPrice(Number(event.target.value) >= priceLimit ? null : Number(event.target.value))} /><span className="wine-price-scale"><span>0 kr.</span><span>{new Intl.NumberFormat('da-DK').format(priceLimit)} kr.</span></span></label>
    </div>
    <p className="wine-count" role="status">{filtered.length} af {wines.length} vine</p>
    {filtered.length ? <div className="wine-grid">{filtered.map(item => <button className="wine-card" key={item.id} onClick={() => onSelect(item.id)}><div className="wine-image">{item.photo ? <img src={item.photo} alt="" /> : <span>♙</span>}</div><div className="wine-card-copy"><span className="eyebrow">{byId.get(activityId(item))?.name ?? 'Ukendt sted'}</span><strong>{item.name || 'Den hemmelige flaske'}</strong><small>{Object.values(item.facts).some(Boolean) ? 'Facit er delvist kendt' : 'Klar til at blive afsløret'}</small><b>Se vin og smagning →</b></div></button>)}</div> : <div className="empty"><h2>Ingen vine matcher filtrene</h2><p>Prøv at ændre dine valg.</p></div>}
  </>;
}
