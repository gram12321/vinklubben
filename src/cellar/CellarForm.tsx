import { useState } from 'react';
import { WineFields } from '../wines/WineFields';
import { blankFacts } from '../shared/defaults';
import type { CellarWine, Wine } from '../shared/types';

const id = () => crypto.randomUUID();

export function CellarForm({ item, wines, cellar, onSave, onCancel }: { item?: CellarWine; wines: Wine[]; cellar: CellarWine[]; onSave: (item: CellarWine) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState<CellarWine>(item ?? { id: id(), name: '', quantity: 0, wantsTasting: false });
  const [photoError, setPhotoError] = useState('');
  const locations = [...new Set(cellar.map(entry => entry.location?.trim()).filter((value): value is string => !!value))].sort((a, b) => a.localeCompare(b, 'da'));
  const sublocations = [...new Set(cellar.filter(entry => entry.location?.trim().toLocaleLowerCase('da-DK') === draft.location?.trim().toLocaleLowerCase('da-DK')).map(entry => entry.sublocation?.trim()).filter((value): value is string => !!value))].sort((a, b) => a.localeCompare(b, 'da'));

  function loadPhoto(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setPhotoError('Vælg en billedfil.'); return; }
    const reader = new FileReader();
    reader.onerror = () => setPhotoError('Billedet kunne ikke læses.');
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => setPhotoError('Billedet kunne ikke læses.');
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext('2d');
        if (!context) { setPhotoError('Billedet kunne ikke behandles.'); return; }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        setDraft(current => ({ ...current, photo: canvas.toDataURL('image/jpeg', 0.75) }));
        setPhotoError('');
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  return <form className="panel form-stack" onSubmit={event => { event.preventDefault(); onSave({ ...draft, name: draft.name.trim(), location: draft.location?.trim(), sublocation: draft.sublocation?.trim() }); }}>
    <div className="section-head"><h3>{item ? 'Redigér kældervin' : 'Tilføj vin til kælderen'}</h3><button type="button" className="text-button" onClick={onCancel}>Luk</button></div>
    <label>Vin, der allerede er smagt (valgfrit)<select value={draft.wineId ?? ''} onChange={event => { const wine = wines.find(candidate => candidate.id === event.target.value); setDraft(current => ({ ...current, wineId: wine?.id, name: wine?.name || current.name, ...(wine ? wine.facts : {}), photo: wine?.photo || current.photo })); }}><option value="">Ingen kobling</option>{wines.map(wine => <option key={wine.id} value={wine.id}>{wine.name || 'Den hemmelige flaske'}</option>)}</select></label>
    <label>Vinnavn<input required value={draft.name} onChange={event => setDraft(current => ({ ...current, name: event.target.value }))} /></label>
    <WineFields value={{ ...blankFacts(), ...draft }} onChange={value => setDraft(current => ({ ...current, ...value }))} wines={wines} cellar={cellar} />
    <label>Antal flasker<input type="number" min="0" step="1" value={draft.quantity} onChange={event => setDraft(current => ({ ...current, quantity: Number(event.target.value) }))} /></label>
    <label>Lokation<input list="cellar-locations" value={draft.location ?? ''} onChange={event => setDraft(current => ({ ...current, location: event.target.value, sublocation: event.target.value.trim().toLocaleLowerCase('da-DK') === current.location?.trim().toLocaleLowerCase('da-DK') ? current.sublocation : '' }))} placeholder="Fx Lars vinkælder" /><datalist id="cellar-locations">{locations.map(location => <option key={location} value={location} />)}</datalist></label>
    <label>Underlokation<input list="cellar-sublocations" value={draft.sublocation ?? ''} onChange={event => setDraft(current => ({ ...current, sublocation: event.target.value }))} placeholder="Fx Hylde 2" /><datalist id="cellar-sublocations">{sublocations.map(location => <option key={location} value={location} />)}</datalist></label>
    <label>Billede af vinen<input type="file" accept="image/*" capture="environment" onChange={event => loadPhoto(event.target.files?.[0])} /></label>
    {draft.photo && <div className="photo-preview"><img src={draft.photo} alt={`Forhåndsvisning af ${draft.name || 'vin'}`} /><button type="button" className="text-button" onClick={() => { setDraft(current => ({ ...current, photo: undefined })); setPhotoError(''); }}>Fjern billede</button></div>}
    {photoError && <p role="alert" className="error">{photoError}</p>}
    <label className="check-row"><input type="checkbox" checked={draft.wantsTasting} onChange={event => setDraft(current => ({ ...current, wantsTasting: event.target.checked }))} />Klubben ønsker at smage denne vin</label>
    <label>Noter<textarea value={draft.notes ?? ''} onChange={event => setDraft(current => ({ ...current, notes: event.target.value }))} /></label>
    <button className="button primary">Gem kældervin</button>
  </form>;
}
