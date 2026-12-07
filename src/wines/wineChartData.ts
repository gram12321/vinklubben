import { characteristics, notes } from '../shared/catalog';
import type { Answers, Member, Wine } from '../shared/types';

function average(values: number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

export function calculateWineChartData(wine: Wine, previewMember: Member, previewTasting: Wine['tastings'][Member], guess: Answers, members: Member[]) {
  const tastingFor = (member: Member) => previewMember === member && previewTasting ? previewTasting : wine.tastings[member];
  const guessFor = (member: Member) => previewMember === member ? guess : wine.guesses[member];
  const tastings = members.flatMap(member => { const tasting = tastingFor(member); return tasting ? [tasting] : []; });
  const noteValues = notes.map(note => average(tastings.flatMap(tasting => {
    const intensity = tasting.notes[note];
    return intensity === undefined ? [] : [typeof intensity === 'number' ? intensity : 5];
  })));
  const characteristicValues = characteristics.map(name => average(members.flatMap(member => {
    const rating = guessFor(member)?.characteristics?.[name];
    return typeof rating === 'number' ? [rating] : [];
  })));
  const generalRating = average(tastings.flatMap(tasting => typeof tasting.rating === 'number' ? [tasting.rating] : []));
  const memberGeneralRatings = members.flatMap(member => {
    const rating = tastingFor(member)?.rating;
    return typeof rating === 'number' ? [{ member, rating }] : [];
  });
  const memberRatings = members.map(member => {
    const tasting = tastingFor(member);
    const noteRatings = notes.map(note => tasting?.notes[note] === undefined ? null : typeof tasting.notes[note] === 'number' ? tasting.notes[note]! : 5);
    const characteristicRatings = characteristics.map(name => guessFor(member)?.characteristics?.[name] ?? null);
    return { member, noteRatings, characteristicRatings };
  });
  return { noteValues, characteristicValues, memberRatings, generalRating, memberGeneralRatings };
}
