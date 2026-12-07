import { useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { usePeople } from '../shared/people';
import { EditButton } from '../ui/EditButton';
import { Radar } from '../ui/Radar';
import type { RatingSeries } from '../ui/Radar';
import { characteristics, notes, wineTypes } from '../shared/catalog';
import type { Answers, Member, Wine, WineType } from '../shared/types';
import { GrapePicker } from './GrapePicker';
import { grapeBlends } from './wineCatalog';
import { OakSlider } from './WineFields';

const memberColors = ['#b66345', '#527fa0', '#8a6aab', '#c18a2e', '#38886d', '#a6548c'];

function ExpandableChart({ title, children }: { title: string; children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  return <><div className="chart-scroll"><button type="button" className="chart-open" aria-label={`Vis ${title} i fuld skærm`} onClick={() => dialogRef.current?.showModal()}>{children}</button></div><dialog ref={dialogRef} className="chart-dialog" aria-label={title} onClick={event => { if (event.target === dialogRef.current) dialogRef.current?.close(); }}><button type="button" className="club-photo-close" aria-label="Luk fuld skærm" onClick={() => dialogRef.current?.close()}>×</button><div className="chart-dialog-content"><h3>{title}</h3>{children}</div></dialog></>;
}

function average(values: number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

export function WineSheet({ wine, previewMember, previewTasting, guess, onGuessChange, onSaveGuess, saving, onEdit }: { wine: Wine; previewMember: Member; previewTasting: Wine['tastings'][Member]; guess: Answers; onGuessChange: (guess: Answers) => void; onSaveGuess: (event: FormEvent) => void; saving: boolean; onEdit: () => void }) {
  const { members, nameOf } = usePeople();
  const colorOf = (member: Member) => memberColors[Math.max(0, members.indexOf(member)) % memberColors.length];
  const [visibleMembers, setVisibleMembers] = useState<Member[]>([]);
  const tastingFor = (member: Member) => previewMember === member && previewTasting ? previewTasting : wine.tastings[member];
  const tastings = members.flatMap(member => { const tasting = tastingFor(member); return tasting ? [tasting] : []; });
  const noteValues = notes.map(note => average(tastings.flatMap(tasting => {
    const intensity = tasting.notes[note];
    return tasting.notes[note] === undefined ? [] : [typeof intensity === 'number' ? intensity : 5];
  })));
  const guessFor = (member: Member) => previewMember === member ? guess : wine.guesses[member];
  const characteristicValues = characteristics.map(name => average(members.flatMap(member => {
    const rating = guessFor(member)?.characteristics?.[name];
    return typeof rating === 'number' ? [rating] : [];
  })));
  const memberRatings = members.map(member => {
    const tasting = tastingFor(member);
    const noteRatings = notes.map(note => tasting?.notes[note] === undefined ? null : typeof tasting.notes[note] === 'number' ? tasting.notes[note]! : 5);
    const characteristicRatings = characteristics.map(name => guessFor(member)?.characteristics?.[name] ?? null);
    return { member, noteRatings, characteristicRatings };
  });
  const overlaysFor = (key: 'noteRatings' | 'characteristicRatings'): RatingSeries[] => memberRatings
    .filter(item => visibleMembers.includes(item.member) && item[key].some(value => value !== null))
    .map(item => ({ name: nameOf(item.member), color: colorOf(item.member), values: item[key] }));
  const facts = [
    ['Type', 'color'], ['Druer', 'grapes'], ['Land', 'country'], ['Region', 'region'],
    ['Producent', 'producer'], ['Årgang', 'vintage'], ['Tid på fad', 'oakMonths'], ['Pris', 'price'],
  ] as const;
  return <section className="wine-sheet" aria-label="Vinens præsentation">
    <div className="sheet-header"><span className="eyebrow">VINARKET</span><h2>Vinen i overblik</h2><p>Fakta og jeres oplevelser af glasset, samlet ét sted.</p></div>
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
    <aside className="panel rating-overlays"><div><h3>Vis individuelle bedømmelser</h3><p className="small muted">Gennemsnittet vises altid. Slå personernes farvede web til eller fra på begge diagrammer.</p></div><div className="overlay-choices"><span className="overlay-average"><span className="overlay-dot" style={{ backgroundColor: '#4f7a57' }} />Gennemsnit</span>{members.map(member => { const checked = visibleMembers.includes(member); const available = memberRatings.some(item => item.member === member && (item.noteRatings.some(value => value !== null) || item.characteristicRatings.some(value => value !== null))); return <label className={!available ? 'unavailable' : ''} key={member}><input type="checkbox" checked={checked} disabled={!available} onChange={() => setVisibleMembers(current => checked ? current.filter(item => item !== member) : [...current, member])} /><span className="overlay-dot" style={{ backgroundColor: colorOf(member) }} />{nameOf(member)}</label>; })}</div></aside>
    <article className="panel radar-panel"><h3>Smagskarakteristika</h3><p className="small muted">Gennemsnitlig styrke blandt vurderingerne · skala 1–10.</p>{characteristicValues.some(value => value !== null) ? <ExpandableChart title="Smagskarakteristika"><Radar labels={characteristics} values={characteristicValues} series={overlaysFor('characteristicRatings')} hideUnrated characteristicWheel title="Gennemsnitlig styrke for vinens seks smagskarakteristika" /></ExpandableChart> : <div className="wheel-empty">Ingen karakteristika vurderet endnu.</div>}</article>
    <article className="panel taste-wheel"><h3>Smagsnoter</h3><p className="small muted">Gennemsnitlig styrke pr. note · skala 1–10. Kun noter med valgfri styrkevurdering vises; farverne viser smagsgrupperne.</p>{noteValues.some(value => value !== null) ? <ExpandableChart title="Smagsnoter"><Radar labels={notes} values={noteValues} series={overlaysFor('noteRatings')} hideUnrated grouped title="Gennemsnitlig styrke for vinens smagsnoter" /></ExpandableChart> : <div className="wheel-empty">Ingen noter har fået en styrkevurdering endnu. Tilføj styrke under Smag for at tegne hjulet.</div>}</article>
  </section>;
}
