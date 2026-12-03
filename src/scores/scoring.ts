import { characteristics, members, notes } from '../shared/catalog';
import type { Answers, Member, Trip } from '../shared/types';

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
      const attempts = guesses.flatMap(({ member, guess }) => typeof guess.characteristics?.[characteristic] === 'number' ? [{ member, value: guess.characteristics[characteristic]! }] : []);
      if (attempts.length >= 3) {
        const average = attempts.reduce((sum, item) => sum + item.value, 0) / attempts.length;
        const furthest = Math.max(...attempts.map(item => Math.abs(item.value - average)));
        for (const item of attempts) {
          const points = furthest - Math.abs(item.value - average);
          if (points > 0) add(item.member, wine.name, characteristic, points);
        }
      }
    }
    const tastings = members.flatMap(member => wine.tastings[member] ? [{ member, tasting: wine.tastings[member]! }] : []);
    for (const note of notes) {
      const attempts = tastings.flatMap(({ member, tasting }) => typeof tasting.notes[note] === 'number' ? [{ member, value: tasting.notes[note]! }] : []);
      if (attempts.length < 2) continue;
      const average = attempts.reduce((sum, item) => sum + item.value, 0) / attempts.length;
      const unanimousRating = attempts.every(item => item.value === attempts[0].value);
      const furthest = Math.max(...attempts.map(item => Math.abs(item.value - average)));
      for (const item of attempts) {
        const distancePoints = unanimousRating ? 5 : attempts.length >= 3 ? furthest - Math.abs(item.value - average) : 0;
        add(item.member, wine.name, note, 1 + distancePoints);
      }
    }
  }
  return awards;
}
