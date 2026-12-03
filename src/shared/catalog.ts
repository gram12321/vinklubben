export const members = ['Lars', 'Jonathan', 'Steffensen', 'Gram'] as const;
export const characteristics = ['Syre', 'Aroma', 'Fylde', 'Krydderi', 'Sødme', 'Tannin'] as const;
export const noteGroups = [
  {
    origin: 'Primære aromaer · drue og voksested',
    families: [
      { name: 'Blomster', notes: ['Jasmin', 'Rose', 'Viol', 'hyldeblomst'] },
      { name: 'Citrusfrugt', notes: ['Citron', 'Grapefrugt', 'Lime', 'Appelsin'] },
      { name: 'Træfrugt og stenfrugt', notes: ['Grønt æble', 'Pære', 'Fersken'] },
      { name: 'Tropisk frugt', notes: ['Ananas', 'Mango'] },
      { name: 'Rød frugt', notes: ['Hindbær', 'Jordbær', 'Kirsebær'] },
      { name: 'Mørk frugt', notes: ['Blomme', 'Brombær', 'Solbær'] },
      { name: 'Tørret frugt', notes: ['Tørret Abrikos', 'Rosin', 'Figen'] },
      { name: 'Krydderi', notes: ['Peber', 'Kanel', 'Lakrids'] },
      { name: 'Urter og grønt', notes: ['Urter', 'Mynte', 'Grøn peber'] },
      { name: 'Mineralitet', notes: ['Jord', 'Vådt grus', 'Våd sten'] },
    ],
  },
  {
    origin: 'Sekundære aromaer · gæring',
    families: [
      { name: 'Gæring', notes: ['Gær', 'Surdejsbrød', 'Smør'] },
    ],
  },
  {
    origin: 'Tertiære aromaer · fad og lagring',
    families: [
      { name: 'Fad', notes: ['Eg', 'Vanilje'] },
      { name: 'Flaskeudvikling', notes: ['Læder', 'Tobak', 'Kaffe'] },
    ],
  },
] as const;
type CatalogTastingNote = (typeof noteGroups)[number]['families'][number]['notes'][number];
export const notes: readonly CatalogTastingNote[] = noteGroups.flatMap(origin => origin.families.flatMap(family => family.notes));
export const wineTypes = ['Rød', 'Hvid', 'Orange', 'Mousserende', 'Dessert'] as const;
