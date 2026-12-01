import { characteristics, members } from '../shared/catalog';
import type { Answers, Member, TastingNote, Trip } from '../shared/types';

function normalized(value: string | undefined): string { return value?.trim().toLocaleLowerCase('da-DK') ?? ''; }
function number(value: string | undefined): number | null {
  if (!value?.trim()) return null;
  const parsed = Number(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}

export function scores(trip: Trip): Record<Member, number> {
  const result = Object.fromEntries(members.map(member => [member, 0])) as Record<Member, number>;
  for (const wine of trip.wines) {
    const guesses = members.flatMap(member => wine.guesses[member] ? [{ member, guess: wine.guesses[member]! }] : []);
    const fields: Array<keyof Omit<Answers, 'characteristics' | 'price'>> = ['grape', 'country', 'region', 'producer', 'vintage', 'oakMonths'];
    const scoreField = (field: keyof Omit<Answers, 'characteristics' | 'price'>, target: string | undefined) => {
      const attempts = guesses.filter(({ guess }) => normalized(guess[field])).map(({ member, guess }) => ({ member, guess: guess[field]! }));
      if (attempts.length < 2 || !normalized(target)) return;
      const correct = attempts.filter(({ guess }) => normalized(guess) === normalized(target));
      if (correct.length) for (const entry of correct) result[entry.member] += (attempts.length - 1) / correct.length;
    };
    for (const field of fields) scoreField(field, wine.facts[field]);
    const priceAttempts = guesses.flatMap(({ member, guess }) => { const value = number(guess.price); return value === null ? [] : [{ member, value }]; });
    const actualPrice = number(wine.facts.price);
    if (priceAttempts.length >= 2 && actualPrice !== null) {
      const distance = Math.min(...priceAttempts.map(attempt => Math.abs(attempt.value - actualPrice)));
      const nearest = priceAttempts.filter(attempt => Math.abs(attempt.value - actualPrice) === distance);
      for (const attempt of nearest) result[attempt.member] += (priceAttempts.length - 1) / nearest.length;
    }
    for (const characteristic of characteristics) {
      const ratings = members.flatMap(member => { const rating = wine.tastings[member]?.characteristics?.[characteristic]; return typeof rating === 'number' ? [rating] : []; });
      const target = ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : undefined;
      const attempts = guesses.flatMap(({ member, guess }) => typeof guess.characteristics?.[characteristic] === 'number' ? [{ member, value: guess.characteristics[characteristic]! }] : []);
      if (attempts.length < 2 || typeof target !== 'number') continue;
      const correct = attempts.filter(attempt => attempt.value === target);
      for (const attempt of correct) result[attempt.member] += (attempts.length - 1) / correct.length;
    }
    const tastings = members.flatMap(member => wine.tastings[member] ? [{ member, tasting: wine.tastings[member]! }] : []);
    for (const { member, tasting } of tastings) {
      for (const note of Object.keys(tasting.notes) as TastingNote[]) {
        if (tastings.filter(other => other.member !== member && typeof other.tasting.notes[note] === 'number').length >= 2) result[member] += 1;
      }
    }
  }
  return result;
}
