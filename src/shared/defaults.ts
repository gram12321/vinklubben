import type { Answers, Trip, WineFacts, WineType } from './types';

export const blankAnswers = (): Answers => ({ grapes: [], country: '', price: '', region: '', producer: '', vintage: '', oakMonths: '', characteristics: {} });
export const blankFacts = (): WineFacts => ({ ...blankAnswers(), color: undefined as WineType | undefined });
export const emptyTrip = (): Trip => ({ events: [], activities: [], wines: [], cellar: [], profiles: [] });
