import type { Place, Trip } from './domain';

export const itinerary: Place[] = [
  { id: 'aarhus-loeves', date: '2026-12-04', time: '20:00', name: "Løve's Vincafé", status: 'Bekræftet', description: 'Bord til fire. Let mad og vin; ingen fast sluttid.' },
  { id: 'aarhus-fredag', date: '2026-12-04', time: '', name: 'Måske en vinbar mere?', status: 'Mulighed', description: "Efter Løve's, hvis stemningen er til det. S’vinbar og Vinbørsen er tidligere nævnte muligheder; ingen reservation." },
  { id: 'aarhus-padel', date: '2026-12-05', time: '13:00', endTime: '15:00', name: 'Padel · Star Studio', status: 'Bekræftet', address: 'Axel Kiers Vej 13C, 8270 Højbjerg', description: 'Doublebane 2. Booket og betalt. Der er bad og omklædning.' },
  { id: 'aarhus-pause', date: '2026-12-05', time: '15:00', endTime: '17:00', name: 'Pause og transport', status: 'Mulighed', description: 'Tid til bad, omklædning og transport til byen. Ca. sluttid; ingen fast aftale.' },
  { id: 'aarhus-dinvinbar', date: '2026-12-05', time: '17:00', endTime: '19:00', name: 'Din Vinbar', status: 'Forespørgsel sendt', address: 'Jægergårdsgade 21A, Aarhus C', description: 'Ønske: 5–6 spændende vine og lidt gætteri. Tiden er cirka; pris og besøg er ikke bekræftet.' },
  { id: 'aarhus-mellemrum', date: '2026-12-05', time: '19:00', endTime: '20:15', name: 'Tid på egen hånd', status: 'Mulighed', description: 'Fleksibel tid før middagen – ingen aftale endnu.' },
  { id: 'aarhus-klassisk', date: '2026-12-05', time: '20:15', endTime: '22:45', name: 'Middag · Klassisk 65', status: 'Bekræftet', address: 'Jægergårdsgade 65, 8000 Aarhus C', description: 'Bord til fire. Bordtiden slutter kl. 22.45.' },
  { id: 'aarhus-oel', date: '2026-12-05', time: '', name: 'Øl og fri leg', status: 'Mulighed', description: 'Efter middagen. Æblet og Gåsen er et tidligere forslag, ikke en reservation.' },
];

export function withItinerary(trip: Trip): Trip {
  if (trip.itineraryAdded) return trip;
  const existing = new Set(trip.places.map(place => place.id));
  return { ...trip, places: [...itinerary.filter(place => !existing.has(place.id)), ...trip.places], itineraryAdded: true };
}
