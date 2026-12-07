import { characteristics, notes } from '../shared/catalog';
import type { Member, Trip } from '../shared/types';
import { grapeBlends } from '../wines/wineCatalog';

export function scores(trip: Trip, members: Member[], nameOf: (id: Member) => string): Record<Member, number> {
  const result = Object.fromEntries(members.map(member => [member, 0])) as Record<Member, number>;
  for (const item of pointAwards(trip, members, nameOf)) result[item.member] += item.points;
  return result;
}

export type PointAward = { member: Member; wine: string; category: string; points: number; explanation: string; eventId: string; activityId: string };

export function pointAwards(trip: Trip, members: Member[], nameOf: (id: Member) => string): PointAward[] {
  const awards: PointAward[] = [];
  const format = (value: number) => new Intl.NumberFormat('da-DK', { maximumFractionDigits: 2 }).format(value);
  let eventId = '';
  let activityId = '';
  const add = (member: Member, wine: string, category: string, points: number, explanation: string) => awards.push({ member, wine, category, points, explanation, eventId, activityId });
  const placePoints = [10, 5, 3, 1] as const;
  for (const activity of trip.activities) {
    if (!activity.pointGiving) continue;
    eventId = activity.eventId;
    activityId = activity.id;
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
      for (const member of tiedMembers) add(member, activity.name, category, sharedPoints, tiedMembers.length > 1 ? `${tiedMembers.map(nameOf).join(', ')} deler ${rankedPlace}. plads og pointene for de ${tiedMembers.length} placeringer: ${format(sharedPoints)} point til hver.` : `${rankedPlace}. plads giver ${format(sharedPoints)} point.`);
      nextPlace = rankedPlace + tiedMembers.length;
    }
  }

  const norm = (value: string | undefined) => value?.trim().toLocaleLowerCase('da-DK') ?? '';
  const parseNumber = (value: string | undefined) => {
    if (!value?.trim()) return null;
    const parsed = Number(value.replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : null;
  };
  const scoreCategory = (wine: Trip['wines'][number], actual: string | undefined, values: Array<{ member: Member; value: string | undefined }>, factPoints: number, label: string) => {
    const correct = values.filter(item => norm(item.value) && norm(item.value) === norm(actual));
    if (norm(actual) && correct.length) for (const item of correct) add(item.member, wine.name, label, factPoints / correct.length, `Korrekt gæt: ${actual}. De ${format(factPoints)} faktapoint deles mellem ${correct.length} korrekte gæt: ${format(factPoints)} / ${correct.length} = ${format(factPoints / correct.length)} point.`);
  };
  const distancePoints = (errors: number[], index: number, scale = 1) => {
    const furthest = Math.max(...errors);
    const placement = errors.filter(error => error > errors[index]).length;
    const distance = (furthest - errors[index]) * scale;
    return { placement, distance, points: Math.min(10, placement + distance) };
  };
  const scoreDistance = (wine: Trip['wines'][number], actual: number | null, values: Array<{ member: Member; value: number }>, label: string, scale = 1, minimum = 3, unanimousPoints = 5, pointMultiplier = 1) => {
    if (actual === null || values.length < 2) return;
    const errors = values.map(item => Math.abs(item.value - actual));
    if (errors.every(error => error === 0)) {
      for (const item of values) add(item.member, wine.name, label, unanimousPoints, `Alle ${values.length} har gættet præcis rigtigt. Det giver ${format(unanimousPoints)} point til hver.`);
    } else if (values.length >= minimum) {
      values.forEach((item, index) => {
        const { placement, distance, points: basePoints } = distancePoints(errors, index, scale);
        const points = basePoints * pointMultiplier;
        if (points > 0) add(item.member, wine.name, label, points, `Din afstand er ${format(errors[index])}, og den største afstand er ${format(Math.max(...errors))}. Du er tættere på end ${placement} andre: ${placement} placeringspoint + ${format(distance)} afstandspoint${pointMultiplier > 1 ? `, gange ${pointMultiplier}` : ''} = ${format(points)} point (højst ${format(10 * pointMultiplier)}).`);
      });
    }
  };

  for (const wine of trip.wines) {
    eventId = wine.eventId;
    activityId = wine.activityId;
    const guesses = members.flatMap(member => wine.guesses[member] ? [{ member, guess: wine.guesses[member]! }] : []);
    scoreCategory(wine, wine.facts.color, guesses.map(({ member, guess }) => ({ member, value: guess.color })), 1, 'Type');
    scoreCategory(wine, wine.facts.country, guesses.map(({ member, guess }) => ({ member, value: guess.country })), 3, 'Land');
    scoreCategory(wine, wine.facts.region, guesses.map(({ member, guess }) => ({ member, value: guess.region })), 5, 'Region');
    scoreCategory(wine, wine.facts.producer, guesses.map(({ member, guess }) => ({ member, value: guess.producer })), 10, 'Producent');

    const actualGrapes = (wine.facts.grapes ?? []).map(norm).filter(Boolean);
    const factBlend = grapeBlends.find(blend => blend.id === wine.facts.grapeBlend);
    const correctBlendMembers = factBlend ? guesses.filter(({ guess }) => guess.grapeBlend === factBlend.id) : [];
    if (factBlend && correctBlendMembers.length) {
      for (const item of correctBlendMembers) add(item.member, wine.name, 'Drueblend', 5 / correctBlendMembers.length, `Korrekt blend: ${factBlend.label}. 5 point deles mellem ${correctBlendMembers.length} korrekte gæt: ${format(5 / correctBlendMembers.length)} point.`);
      const extraFactGrapes = actualGrapes.filter(grape => !factBlend.grapes.some(base => norm(base) === grape));
      for (const { member, guess } of guesses) {
        const guessedBlend = grapeBlends.find(blend => blend.id === guess.grapeBlend);
        const guessedExtras = (guess.grapes ?? []).map(norm).filter(grape => grape && (!guessedBlend || !guessedBlend.grapes.some(base => norm(base) === grape)));
        const correctExtras = guessedExtras.filter(grape => extraFactGrapes.includes(grape));
        const wrongExtras = guessedExtras.length - correctExtras.length;
        if (correctExtras.length) add(member, wine.name, 'Ekstra drue', correctExtras.length / (1 + wrongExtras), `${correctExtras.length} ekstra korrekte druer og ${wrongExtras} forkerte: ${correctExtras.length} / (1 + ${wrongExtras}) = ${format(correctExtras.length / (1 + wrongExtras))} point.`);
      }
    } else if (actualGrapes.length === 1) {
      const correct = guesses.filter(({ guess }) => !guess.grapeBlend && (guess.grapes ?? []).some(grape => norm(grape) === actualGrapes[0]));
      for (const { member, guess } of correct) {
        const wrong = (guess.grapes ?? []).map(norm).filter(grape => grape && grape !== actualGrapes[0]).length;
        add(member, wine.name, 'Drue', 5 / correct.length / (1 + wrong), `Korrekt drue. 5 point deles mellem ${correct.length} korrekte gæt og divideres derefter med 1 + ${wrong} forkerte druer: ${format(5 / correct.length / (1 + wrong))} point.`);
      }
    } else if (actualGrapes.length > 1) {
      for (const { member, guess } of guesses) {
        if (guess.grapeBlend) continue;
        const selected = [...new Set((guess.grapes ?? []).map(norm).filter(Boolean))];
        const correct = selected.filter(grape => actualGrapes.includes(grape)).length;
        const wrong = selected.length - correct;
        if (correct) add(member, wine.name, 'Druer', (3 + correct - 1) / (1 + wrong), `${correct} korrekte og ${wrong} forkerte druer: (3 + ${correct - 1}) / (1 + ${wrong}) = ${format((3 + correct - 1) / (1 + wrong))} point.`);
      }
    }

    const actualVintage = norm(wine.facts.vintage) === 'nv' ? null : parseNumber(wine.facts.vintage);
    if (norm(wine.facts.vintage) === 'nv') {
      scoreCategory(wine, 'NV', guesses.map(({ member, guess }) => ({ member, value: guess.vintage })).filter(item => norm(item.value) === 'nv'), 3, 'NV');
    } else {
      scoreDistance(wine, actualVintage, guesses.flatMap(({ member, guess }) => {
        const value = parseNumber(guess.vintage);
        return value === null ? [] : [{ member, value }];
      }), 'Årgang', 1, 2);
    }
    const oakSteps = (value: string | undefined) => {
      const months = parseNumber(value);
      return months === null ? null : months <= 36 ? months : 36 + (months - 36) / 12;
    };
    scoreDistance(wine, oakSteps(wine.facts.oakMonths), guesses.flatMap(({ member, guess }) => {
      const value = oakSteps(guess.oakMonths);
      return value === null ? [] : [{ member, value }];
    }), 'Fadlagring', 1, 2);

    const prices = guesses.flatMap(({ member, guess }) => { const value = parseNumber(guess.price); return value === null ? [] : [{ member, value }]; });
    const actualPrice = parseNumber(wine.facts.price);
    if (actualPrice !== null && actualPrice > 0) scoreDistance(wine, actualPrice, prices, 'Pris', 10 / actualPrice, 2);
    for (const characteristic of characteristics) {
      const attempts = guesses.flatMap(({ member, guess }) => typeof guess.characteristics?.[characteristic] === 'number' ? [{ member, value: guess.characteristics[characteristic]! }] : []);
      if (attempts.length < 2) continue;
      const average = attempts.reduce((sum, item) => sum + item.value, 0) / attempts.length;
      scoreDistance(wine, average, attempts, characteristic);
    }
    const tastings = members.flatMap(member => wine.tastings[member] ? [{ member, tasting: wine.tastings[member]! }] : []);
    const generalRatings = tastings.flatMap(({ member, tasting }) => typeof tasting.rating === 'number' ? [{ member, value: tasting.rating }] : []);
    if (generalRatings.length >= 2) {
      const average = generalRatings.reduce((sum, item) => sum + item.value, 0) / generalRatings.length;
      scoreDistance(wine, average, generalRatings, 'Bedømmelse', 1, 3, 20, 4);
    }
    for (const note of notes) {
      const selected = tastings.filter(({ tasting }) => tasting.notes[note] !== undefined);
      const support = selected.length / tastings.length;
      const notePoints = selected.length >= 2 && support >= 1 / 3 ? 1 : tastings.length >= 3 && selected.length > 0 && support < 1 / 3 ? -1 : 0;
      if (notePoints !== 0) {
        const explanation = notePoints > 0
          ? `${selected.length} af ${tastings.length} medlemmer har valgt smagsnoten, mindst en tredjedel og mindst to personer: 1 point.`
          : `Kun ${selected.length} af ${tastings.length} medlemmer har valgt smagsnoten, under en tredjedel: -1 strafpoint.`;
        for (const item of selected) add(item.member, wine.name, note, notePoints, explanation);
      }
      const attempts = tastings.flatMap(({ member, tasting }) => typeof tasting.notes[note] === 'number' ? [{ member, value: tasting.notes[note]! }] : []);
      if (attempts.length < 2) continue;
      const average = attempts.reduce((sum, item) => sum + item.value, 0) / attempts.length;
      const unanimousRating = attempts.every(item => item.value === attempts[0].value);
      const errors = attempts.map(item => Math.abs(item.value - average));
      attempts.forEach((item, index) => {
        const result = distancePoints(errors, index);
        const strengthPoints = unanimousRating ? 5 : attempts.length >= 3 ? result.points : 0;
        const distanceExplanation = unanimousRating ? `Alle har vurderet styrken til ${format(item.value)}: 5 point for enighed.` : attempts.length >= 3 ? `Gennemsnit ${format(average)}, din afstand ${format(errors[index])}, største afstand ${format(Math.max(...errors))}: ${result.placement} placeringspoint + ${format(result.distance)} afstandspoint = ${format(strengthPoints)} point (højst 10).` : 'To forskellige styrker giver ingen placerings- eller afstandspoint.';
        if (strengthPoints > 0) add(item.member, wine.name, `${note} · styrke`, strengthPoints, distanceExplanation);
      });
    }
  }
  return awards;
}
