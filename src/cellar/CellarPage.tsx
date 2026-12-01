import { useState } from 'react';
import { EditButton } from '../ui/EditButton';
import type { Dispatch, SetStateAction } from 'react';
import type { CellarWine, Wine } from '../shared/types';
import '../css/cellar-locations.css';

const key = (value?: string) => value?.trim().toLocaleLowerCase('da-DK') ?? '';

export function CellarPage({ currentCellar, wines, setCellarForm }: { currentCellar: CellarWine[]; wines: Wine[]; setCellarForm: Dispatch<SetStateAction<CellarWine | 'new' | null>> }) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const toggle = (id: string) => setExpanded(current => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const inStock = currentCellar.filter(item => item.quantity > 0);
  const locations = new Map<string, { name: string; wines: CellarWine[] }>();
  for (const wine of inStock) {
    const name = wine.location?.trim() || 'Placering mangler';
    const locationKey = key(wine.location) || '__missing__';
    const group = locations.get(locationKey) ?? { name, wines: [] };
    group.wines.push(wine);
    locations.set(locationKey, group);
  }
  const sortedLocations = [...locations.values()].sort((a, b) => a.name.localeCompare(b.name, 'da'));
  const renderWine = (item: CellarWine) => { const photo = item.photo || wines.find(wine => wine.id === item.wineId)?.photo; return <article className="cellar-card" key={item.id}><div className="cellar-card-main">{photo && <img className="cellar-wine-photo" src={photo} alt={`Billede af ${item.name}`} />}<div><h3>{item.name}</h3><p>{item.producer}{item.vintage ? ` · ${item.vintage}` : ''}</p><p>{item.quantity} flasker</p>{item.wantsTasting && <span className="event-status confirmed">Ønskes smagt</span>}</div></div><EditButton label={`Redigér ${item.name}`} onClick={() => setCellarForm(item)} /></article>; };

  return <><div className="page-heading"><div><span className="eyebrow">KLUBBENS FLASKER</span><h1>Vinkælderen<span className="accent">.</span></h1><p>Vin vi har på lager, og vin vi gerne vil smage sammen.</p></div><button className="button primary" onClick={() => setCellarForm('new')}>＋ Tilføj vin</button></div><div className="cellar-columns"><section><h2>På lager</h2>{inStock.length ? sortedLocations.map(location => {
    const locationId = `location:${key(location.name)}`;
    const isLocationOpen = expanded.has(locationId);
    const shelves = new Map<string, { name: string; wines: CellarWine[] }>();
    for (const wine of location.wines) {
      const name = wine.sublocation?.trim() || '';
      const subKey = key(name) || '__none__';
      const group = shelves.get(subKey) ?? { name, wines: [] };
      group.wines.push(wine);
      shelves.set(subKey, group);
    }
    const sortedShelves = [...shelves.values()].sort((a, b) => a.name.localeCompare(b.name, 'da'));
    return <section className="cellar-location" key={locationId}><button className="cellar-group-toggle" aria-expanded={isLocationOpen} onClick={() => toggle(locationId)}><span aria-hidden="true">{isLocationOpen ? '▾' : '▸'}</span><strong>{location.name}</strong><small>{location.wines.length} {location.wines.length === 1 ? 'vin' : 'vine'}</small></button>{isLocationOpen && sortedShelves.map(shelf => {
      const shelfId = `${locationId}:sublocation:${key(shelf.name) || '__none__'}`;
      const isShelfOpen = expanded.has(shelfId);
      if (!shelf.name) return <div className="cellar-sublocation" key={shelfId}>{shelf.wines.map(renderWine)}</div>;
      return <div className="cellar-sublocation" key={shelfId}><button className="cellar-group-toggle cellar-shelf-toggle" aria-expanded={isShelfOpen} onClick={() => toggle(shelfId)}><span aria-hidden="true">{isShelfOpen ? '▾' : '▸'}</span><strong>{shelf.name}</strong><small>{shelf.wines.length} {shelf.wines.length === 1 ? 'vin' : 'vine'}</small></button>{isShelfOpen && shelf.wines.map(renderWine)}</div>;
    })}</section>;
  }) : <p className="muted">Ingen flasker på lager endnu.</p>}</section><section><h2>Ønskes smagt</h2>{currentCellar.filter(item => item.wantsTasting).length ? currentCellar.filter(item => item.wantsTasting).map(item => { const photo = item.photo || wines.find(wine => wine.id === item.wineId)?.photo; return <article className="cellar-card" key={item.id}><div className="cellar-card-main">{photo && <img className="cellar-wine-photo" src={photo} alt={`Billede af ${item.name}`} />}<div><h3>{item.name}</h3><p>{item.producer}{item.vintage ? ` · ${item.vintage}` : ''}</p><p>{item.quantity > 0 ? `${item.quantity} på lager · ${[item.location, item.sublocation].filter(Boolean).join(' · ') || 'placering mangler'}` : 'Ikke på lager endnu'}</p></div></div><EditButton label={`Redigér ${item.name}`} onClick={() => setCellarForm(item)} /></article>; }) : <p className="muted">Ingen ønsker endnu.</p>}</section></div></>;
}
