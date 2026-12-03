import { characteristics, members } from '../shared/catalog';
import type { Answers, Member, TastingNote, Trip } from '../shared/types';

export function scores(trip: Trip): Record<Member, number> {
  const result = Object.fromEntries(members.map(member => [member, 0])) as Record<Member, number>;
  for (const item of pointAwards(trip)) result[item.member] += item.points;
  return result;
}

export type PointAward = { member: Member; wine: string; category: string; points: number };

export function pointAwards(trip: Trip): PointAward[] {
  const awards: PointAward[] = [];
  const add = (member: Member, wine: string, category: string, points: number) => awards.push({ member, wine, category, points });
  const placePoints = [10, 5, 3, 1] as const;
  for (const activity of trip.activities) {
    if (!activity.pointGiving) continue;
    const groups = new Map<number, Member[]>();
    for (const member of members) {
      const place = activity.pointPlaces?.[member];
      if (typeof place === 'number' && Number.isInteger(place) && place >= 1 && place <= 4) groups.set(place, [...(groups.get(place) ?? []), member]);
    }
    let nextPlace = 1;
    for (const [place, tiedMembers] of [...groups].sort(([a], [b]) => a - b)) {
      const rankedPlace = Math.max(place, nextPlace);
      const sharedPoints = placePoints.slice(rankedPlace - 1, rankedPlace - 1 + tiedMembers.length).reduce((total, points) => total + points, 0) / tiedMembers.length;
      const category = `${rankedPlace}. plads${tiedMembers.length > 1 ? ' (delt)' : ''}`;
      for (const member of tiedMembers) add(member, activity.name, category, sharedPoints);
      nextPlace = rankedPlace + tiedMembers.length;
    }
  }
  const norm = (value: string | undefined) => value?.trim().toLocaleLowerCase('da-DK') ?? '';
  const parseNumber = (value: string | undefined) => { if (!value?.trim()) return null; const parsed = Number(value.replace(',', '.')); return Number.isFinite(parsed) ? parsed : null; };
  for (const wine of trip.wines) {
    const guesses = members.flatMap(member => wine.guesses[member] ? [{ member, guess: wine.guesses[member]! }] : []);
    const fields: Array<keyof Omit<Answers, 'characteristics' | 'price'>> = ['color', 'grape', 'country', 'region', 'producer', 'vintage', 'oakMonths'];
    const scoreText = (field: typeof fields[number], label: string) => {
      const attempts = guesses.filter(({ guess }) => norm(guess[field]));
      const correct = attempts.filter(({ guess }) => norm(guess[field]) === norm(wine.facts[field]));
      if (attempts.length >= 2 && norm(wine.facts[field]) && correct.length) for (const item of correct) add(item.member, wine.name, label, (attempts.length - 1) / correct.length);
    };
    for (const field of fields) scoreText(field, ({ color: 'Type', grape: 'Drue', country: 'Land', region: 'Region', producer: 'Producent', vintage: 'Årgang', oakMonths: 'Fadlagring' })[field]);
    const prices = guesses.flatMap(({ member, guess }) => { const value = parseNumber(guess.price); return value === null ? [] : [{ member, value }]; });
    const actualPrice = parseNumber(wine.facts.price);
    if (prices.length >= 2 && actualPrice !== null) {
      const minimum = Math.min(...prices.map(item => Math.abs(item.value - actualPrice)));
      const nearest = prices.filter(item => Math.abs(item.value - actualPrice) === minimum);
      for (const item of nearest) add(item.member, wine.name, 'Pris', (prices.length - 1) / nearest.length);
    }
    for (const characteristic of characteristics) {
      const ratings = members.flatMap(member => { const rating = wine.tastings[member]?.characteristics?.[characteristic]; return typeof rating === 'number' ? [rating] : []; });
      const target = ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : undefined;
      const attempts = guesses.flatMap(({ member, guess }) => typeof guess.characteristics?.[characteristic] === 'number' ? [{ member, value: guess.characteristics[characteristic]! }] : []);
      const correct = attempts.filter(item => item.value === target);
      if (attempts.length >= 2 && typeof target === 'number') for (const item of correct) add(item.member, wine.name, characteristic, (attempts.length - 1) / correct.length);
    }
    const tastings = members.flatMap(member => wine.tastings[member] ? [{ member, tasting: wine.tastings[member]! }] : []);
    for (const { member, tasting } of tastings) for (const note of Object.keys(tasting.notes) as TastingNote[]) {
      if (tastings.filter(other => other.member !== member && typeof other.tasting.notes[note] === 'number').length >= 2) add(member, wine.name, note, 1);
    }
  }
  return awards;
}
