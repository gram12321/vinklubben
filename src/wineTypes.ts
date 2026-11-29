export const wineTypes = ['Rød', 'Hvid', 'Orange', 'Dessert'] as const;
export type WineType = typeof wineTypes[number];
