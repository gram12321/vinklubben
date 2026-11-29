import type { WineType } from './wineTypes';

export const members = ['Lars', 'Jonathan', 'Steffensen', 'Gram'] as const;
export type Member = typeof members[number];

export const characteristics = ['Syre', 'Aroma', 'Fylde', 'Krydderi', 'Sødme', 'Tannin'] as const;
export type Characteristic = typeof characteristics[number];

export const notes = ['Citrus', 'Grønt æble', 'Pære', 'Fersken', 'Tropisk frugt', 'Røde bær', 'Mørk frugt', 'Tørret frugt', 'Blomster', 'Urter', 'Peber og krydderi', 'Jord og mineraler', 'Gær', 'Eg og vanilje', 'Læder og tobak'] as const;
export type TastingNote = typeof notes[number];

export type Answers = {
  grape: string;
  country: string;
  price: string;
  region?: string;
  producer?: string;
  vintage?: string;
  oakMonths?: string;
  characteristics?: Partial<Record<Characteristic, number>>;
};
export type Tasting = {
  // Arrays are accepted for older saved tastings; ratings are the current format.
  notes: string[] | Partial<Record<TastingNote, number>>;
  comment: string;
  characteristics: Partial<Record<Characteristic, number>>;
};
export type Place = { id: string; name: string; time: string; description: string; date?: string; endTime?: string; status?: 'Bekræftet' | 'Forespørgsel sendt' | 'Mulighed' | 'Planlagt'; address?: string };
export type WineFacts = Answers & { color?: WineType };
export type Event = { id: string; name: string; type: string; startDate: string; endDate: string; startTime?: string; endTime?: string; participants: Member[] };
export type Activity = Omit<Place, 'status'> & { eventId: string; type: string; status?: 'Bekræftet' | 'Reserveret' | 'Forespørgsel sendt' | 'Mulighed' | 'Planlagt' | 'Aflyst'; ourContact?: string; venueContact?: string; correspondence?: string };
export type Wine = { id: string; createdAt?: string; placeId: string; activityId?: string; eventId?: string; name: string; photo: string; facts: WineFacts; guesses: Partial<Record<Member, Answers>>; tastings: Partial<Record<Member, Tasting>> };
export type CellarWine = { id: string; wineId?: string; eventId?: string; name: string; producer?: string; vintage?: string; quantity: number; location?: string; wantsTasting: boolean; notes?: string };
export type Trip = { events: Event[]; places: Place[]; wines: Wine[]; cellar: CellarWine[]; itineraryAdded?: boolean };

export const blankAnswers = (): Answers => ({ grape: '', country: '', price: '', region: '', producer: '', vintage: '', oakMonths: '', characteristics: {} });
export const blankFacts = (): WineFacts => ({ ...blankAnswers(), color: undefined });
export const emptyTrip = (): Trip => ({ events: [], places: [], wines: [], cellar: [] });

function normalized(value: string | undefined): string { return value?.trim().toLocaleLowerCase('da-DK') ?? ''; }
function number(value: string | undefined): number | null {
  if (!value?.trim()) return null;
  const parsed = Number(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}

export function notesAsIntensity(tasting: Tasting): Partial<Record<TastingNote, number>> {
  if (Array.isArray(tasting.notes)) return Object.fromEntries(tasting.notes.map(note => [note, 5])) as Partial<Record<TastingNote, number>>;
  return tasting.notes;
}

export function characteristicRatingsOnTen(tasting: Tasting): Partial<Record<Characteristic, number>> {
  const legacyScale = Array.isArray(tasting.notes);
  return Object.fromEntries(Object.entries(tasting.characteristics).map(([name, value]) => [name, legacyScale && typeof value === 'number' ? value * 2 : value])) as Partial<Record<Characteristic, number>>;
}

export function scores(trip: Trip): Record<Member, number> {
  const result = Object.fromEntries(members.map(member => [member, 0])) as Record<Member, number>;
  for (const wine of trip.wines) {
    const guesses = members.flatMap(member => wine.guesses[member] ? [{ member, guess: wine.guesses[member]! }] : []);
    const fields: Array<keyof Omit<Answers, 'characteristics'>> = ['grape', 'country', 'region', 'producer', 'vintage', 'oakMonths'];
    const scoreField = (field: keyof Omit<Answers, 'characteristics'>, target: string | undefined) => {
      const attempts = guesses.filter(({ guess }) => normalized(guess[field])).map(({ member, guess }) => ({ member, guess: guess[field]! }));
      if (attempts.length < 2 || !normalized(target)) return;
      const correct = attempts.filter(({ guess }) => normalized(guess) === normalized(target));
      if (correct.length) for (const entry of correct) result[entry.member] += (attempts.length - 1) / correct.length;
    };
    for (const field of fields) if (field !== 'price') scoreField(field, wine.facts[field]);
    const priceAttempts = guesses.flatMap(({ member, guess }) => { const value = number(guess.price); return value === null ? [] : [{ member, value }]; });
    const actualPrice = number(wine.facts.price);
    if (priceAttempts.length >= 2 && actualPrice !== null) {
      const distance = Math.min(...priceAttempts.map(attempt => Math.abs(attempt.value - actualPrice)));
      const nearest = priceAttempts.filter(attempt => Math.abs(attempt.value - actualPrice) === distance);
      for (const attempt of nearest) result[attempt.member] += (priceAttempts.length - 1) / nearest.length;
    }
    for (const characteristic of characteristics) {
      const target = wine.facts.characteristics?.[characteristic];
      const attempts = guesses.flatMap(({ member, guess }) => typeof guess.characteristics?.[characteristic] === 'number' ? [{ member, value: guess.characteristics[characteristic]! }] : []);
      if (attempts.length < 2 || typeof target !== 'number') continue;
      const correct = attempts.filter(attempt => attempt.value === target);
      for (const attempt of correct) result[attempt.member] += (attempts.length - 1) / correct.length;
    }
    const tastings = members.flatMap(member => wine.tastings[member] ? [{ member, tasting: wine.tastings[member]! }] : []);
    for (const { member, tasting } of tastings) {
      for (const [note, intensity] of Object.entries(notesAsIntensity(tasting))) {
        if (typeof intensity !== 'number') continue;
        if (tastings.filter(other => other.member !== member && typeof notesAsIntensity(other.tasting)[note as TastingNote] === 'number').length >= 2) result[member] += 1;
      }
    }
  }
  return result;
}
