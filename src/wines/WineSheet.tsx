import type { FormEvent } from 'react';
import { EditButton } from '../ui/EditButton';
import { wineTypes } from '../shared/catalog';
import type { Answers, Wine, WineType } from '../shared/types';
import { GrapePicker } from './GrapePicker';
import { grapeBlends } from './wineCatalog';
import { OakSlider } from './WineFields';

export function WineSheet({ wine, guess, onGuessChange, onSaveGuess, saving, onEdit }: { wine: Wine; guess: Answers; onGuessChange: (guess: Answers) => void; onSaveGuess: (event: FormEvent) => void; saving: boolean; onEdit: () => void }) {
  const facts = [
    ['Type', 'color'], ['Druer', 'grapes'], ['Land', 'country'], ['Region', 'region'],
    ['Producent', 'producer'], ['Årgang', 'vintage'], ['Tid på fad', 'oakMonths'], ['Pris', 'price'],
  ] as const;

  return <section className="wine-sheet" aria-label="Vinens fakta">
    <article className="panel wine-facts-panel"><div className="section-head"><h3>Vinens fakta</h3><EditButton label="Redigér vin" onClick={onEdit} /></div><form onSubmit={onSaveGuess}><dl className={`wine-facts${wine.blind ? ' wine-facts-guess' : ''}`}>
      {wine.blind && <div className="wine-facts-head"><dt></dt><dd>Facit</dd><dd>Mit gæt</dd></div>}
      {facts.map(([label, key]) => {
        const value = wine.facts[key];
        const isGrapes = key === 'grapes';
        const factBlend = grapeBlends.find(blend => blend.id === wine.facts.grapeBlend);
        const blendLabel = factBlend?.label ?? wine.facts.grapeBlend;
        const visibleGrapes = (wine.facts.grapes ?? []).filter(grape => !factBlend?.grapes.some(base => base.toLocaleLowerCase('da-DK') === grape.toLocaleLowerCase('da-DK')));
        const displayValue = isGrapes ? [...(blendLabel ? [blendLabel] : []), ...visibleGrapes].join(', ') : typeof value === 'string' ? value : '';
        const known = isGrapes ? Boolean(wine.facts.grapeBlend || wine.facts.grapes?.length) : typeof value === 'string' && Boolean(value.trim());
        const factValue = key === 'oakMonths' ? Number(value) > 36 ? `${Number(value) / 12} år` : `${value ?? ''} måneder` : key === 'price' ? `${displayValue} kr.` : displayValue;
        const guessedValue = key === 'grapes' ? undefined : guess[key];
        const guessedBlend = grapeBlends.find(blend => blend.id === guess.grapeBlend);
        const guessedGrapes = (guess.grapes ?? []).filter(grape => !guessedBlend?.grapes.some(base => base.toLocaleLowerCase('da-DK') === grape.toLocaleLowerCase('da-DK')));
        const grapeGuessValue = [...(guess.grapeBlend ? [guessedBlend?.label ?? guess.grapeBlend] : []), ...guessedGrapes].join(', ');
        const shownValue = guessedValue ?? '';
        const savedGuess = isGrapes ? grapeGuessValue : key === 'oakMonths' && shownValue ? Number(shownValue) > 36 ? `${Number(shownValue) / 12} år` : `${shownValue} måneder` : key === 'price' && shownValue ? `${shownValue} kr.` : shownValue;
        return <div key={key} className={key === 'oakMonths' ? 'wine-facts-oak' : undefined}><dt>{label}</dt><dd>{known ? factValue : <span className="muted">Ikke oplyst</span>}</dd>{wine.blind && <dd>{known ? <span className="wine-facts-guess-value">{savedGuess || 'Intet gæt'}</span> : key === 'color' ? <select aria-label="Mit gæt: Type" value={guess.color ?? ''} disabled={known} onChange={event => onGuessChange({ ...guess, color: (event.target.value || undefined) as WineType | undefined })}><option value="">Vælg type</option>{wineTypes.map(type => <option key={type} value={type}>{type}</option>)}</select> : isGrapes ? <GrapePicker value={guess.grapes ?? []} blend={guess.grapeBlend} country={guess.country || wine.facts.country} region={guess.region || wine.facts.region} color={wine.facts.color} disabled={known} onChange={(grapes, grapeBlend) => onGuessChange({ ...guess, grapes, grapeBlend })} /> : key === 'oakMonths' ? <OakSlider value={shownValue} title="Mit gæt: Tid på fad" disabled={known} onChange={oakMonths => onGuessChange({ ...guess, oakMonths })} /> : <input aria-label={`Mit gæt: ${label}`} type={key === 'price' ? 'number' : 'text'} min={key === 'price' ? '0' : undefined} step={key === 'price' ? 'any' : undefined} value={shownValue} disabled={known} onChange={event => onGuessChange({ ...guess, [key]: event.target.value })} placeholder="Dit bud" />}</dd>}</div>;
      })}
    </dl>{wine.blind && <button className="button primary wine-guess-save" disabled={saving}>Gem mit gæt</button>}</form></article>
  </section>;
}
