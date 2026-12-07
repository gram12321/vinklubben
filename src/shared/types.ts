import { noteGroups } from './catalog';
import type { characteristics, wineTypes } from './catalog';

export type Member = string;
export type Person = { id: string; name: string };
export type Group = { id: string; name: string };
export type Membership = { groupId: string; personId: string };
export type Characteristic = typeof characteristics[number];
export type TastingNote = (typeof noteGroups)[number]['families'][number]['notes'][number];
export type WineType = typeof wineTypes[number];

export type Answers = {
  grapes: string[];
  grapeBlend?: string;
  country: string;
  price: string;
  color?: WineType;
  region?: string;
  producer?: string;
  vintage?: string;
  oakMonths?: string;
  characteristics?: Partial<Record<Characteristic, number>>;
};

export type Tasting = {
  notes: Partial<Record<TastingNote, number | null>>;
  comment: string;
  rating?: number;
};

export type WineProfile = {
  member: Member;
  introduction: string;
  background: string;
  philosophy: string;
  likes: string[];
  dislikes: string[];
  curiousAbout: string[];
  stories: string[];
  tasteProfiles: Array<{
    id: string;
    name: string;
    characteristics: Partial<Record<Characteristic, number>>;
    notes: Partial<Record<TastingNote, number>>;
  }>;
};

export type Event = {
  id: string;
  name: string;
  type: string;
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
  participants: Member[];
};

export type ActivityStatus = 'Bekræftet' | 'Reserveret' | 'Forespørgsel sendt' | 'Mulighed' | 'Planlagt' | 'Aflyst';

export type Activity = {
  id: string;
  eventId: string;
  type: string;
  name: string;
  date?: string;
  time: string;
  endTime?: string;
  status?: ActivityStatus;
  pointGiving?: boolean;
  pointPlaces?: Partial<Record<Member, 1 | 2 | 3 | 4>>;
  address?: string;
  description: string;
  ourContact?: string;
  venueContact?: string;
  correspondence?: string;
};

export type WineFacts = Answers & { color?: WineType };

export type Wine = {
  id: string;
  createdAt?: string;
  createdBy?: Member;
  eventId: string;
  activityId: string;
  name: string;
  description?: string;
  photo: string;
  blind?: boolean;
  facts: WineFacts;
  guesses: Partial<Record<Member, Answers>>;
  tastings: Partial<Record<Member, Tasting>>;
};

export type CellarWine = {
  id: string;
  wineId?: string;
  name: string;
  producer?: string;
  vintage?: string;
  country?: string;
  region?: string;
  grapes?: string[];
  grapeBlend?: string;
  price?: string;
  oakMonths?: string;
  color?: WineType;
  quantity: number;
  location?: string;
  sublocation?: string;
  photo?: string;
  wantsTasting: boolean;
  notes?: string;
};

export type Trip = {
  events: Event[];
  activities: Activity[];
  wines: Wine[];
  cellar: CellarWine[];
  profiles: WineProfile[];
};
