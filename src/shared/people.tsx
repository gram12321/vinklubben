import { createContext, useContext } from 'react';
import type { Member, Person } from './types';

type PeopleContext = { members: Member[]; nameOf: (id: Member) => string };
export const People = createContext<PeopleContext>({ members: [], nameOf: () => 'Ukendt medlem' });
export const usePeople = () => useContext(People);
export function peopleContext(people: Person[], members: Member[]): PeopleContext {
  const names = new Map(people.map(person => [person.id, person.name]));
  return { members, nameOf: id => names.get(id) ?? 'Ukendt medlem' };
}
