export const members = ['Lars', 'Jonathan', 'Steffensen', 'Gram'] as const;
export const characteristics = ['Syre', 'Aroma', 'Fylde', 'Krydderi', 'Sødme', 'Tannin'] as const;
export const noteGroups = [
  {
    origin: 'Primære aromaer · drue og voksested',
    families: [
      { name: 'Blomster', notes: ['Blomster', 'Rose', 'Viol'] },
      { name: 'Citrus', notes: ['Citrus', 'Citron', 'Grapefrugt'] },
      { name: 'Træfrugt og stenfrugt', notes: ['Grønt æble', 'Pære', 'Fersken', 'Abrikos'] },
      { name: 'Tropisk frugt', notes: ['Tropisk frugt', 'Ananas', 'Mango'] },
      { name: 'Rød frugt', notes: ['Røde bær', 'Jordbær', 'Kirsebær'] },
      { name: 'Mørk frugt', notes: ['Mørk frugt', 'Brombær', 'Solbær'] },
      { name: 'Tørret frugt', notes: ['Tørret frugt', 'Rosin', 'Figen'] },
      { name: 'Krydderi', notes: ['Peber og krydderi', 'Kanel', 'Lakrids'] },
      { name: 'Urter og grønt', notes: ['Urter', 'Mynte', 'Grøn peber'] },
      { name: 'Jord og mineraler', notes: ['Jord og mineraler', 'Vådt grus', 'Kridt'] },
    ],
  },
  {
    origin: 'Sekundære aromaer · gæring',
    families: [
      { name: 'Gær og malolaktisk gæring', notes: ['Gær', 'Surdejsbrød', 'Smør'] },
    ],
  },
  {
    origin: 'Tertiære aromaer · fad og lagring',
    families: [
      { name: 'Eg og fad', notes: ['Eg og vanilje'] },
      { name: 'Flaskeudvikling', notes: ['Læder og tobak', 'Kaffe'] },
    ],
  },
] as const;
type CatalogTastingNote = (typeof noteGroups)[number]['families'][number]['notes'][number];
export const notes: readonly CatalogTastingNote[] = noteGroups.flatMap(origin => origin.families.flatMap(family => family.notes));
export const wineTypes = ['Rød', 'Hvid', 'Orange', 'Dessert'] as const;
