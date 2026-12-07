import type { WineType } from '../shared/types';

// Suggested options; users can still enter their own countries, regions, and grapes.
export const regions: Record<string, string[]> = {
  Frankrig: ['Alsace', 'Beaujolais', 'Bordeaux', 'Bourgogne', 'Champagne', 'Jura', 'Loire', 'Languedoc', 'Provence', 'Rhône', 'Roussillon', 'Savoie', 'Sud-Ouest'],
  Italien: ['Abruzzo', 'Alto Adige', 'Basilicata', 'Calabrien', 'Campania', 'Emilia-Romagna', 'Friuli', 'Lazio', 'Ligurien', 'Lombardiet', 'Marche', 'Piemonte', 'Puglia', 'Sardinien', 'Sicilien', 'Toscana', 'Trentino', 'Umbrien', 'Valle d’Aosta', 'Veneto'],
  Spanien: ['Bierzo', 'Catalonien', 'Jerez', 'Jumilla', 'La Mancha', 'Navarra', 'Penedès', 'Priorat', 'Ribera del Duero', 'Rioja', 'Rueda', 'Rías Baixas', 'Toro', 'Valencia'],
  Tyskland: ['Ahr', 'Baden', 'Franken', 'Mosel', 'Nahe', 'Pfalz', 'Rheingau', 'Rheinhessen', 'Saale-Unstrut', 'Sachsen', 'Württemberg'],
  Portugal: ['Alentejo', 'Bairrada', 'Douro', 'Dão', 'Lisboa', 'Madeira', 'Setúbal', 'Vinho Verde'],
  Østrig: ['Burgenland', 'Kamptal', 'Kremstal', 'Niederösterreich', 'Steiermark', 'Wachau', 'Wagram', 'Wien'],
  USA: ['Central Coast', 'Finger Lakes', 'Napa Valley', 'Oregon', 'Sonoma County', 'Washington', 'Willamette Valley'],
  Australien: ['Adelaide Hills', 'Barossa Valley', 'Clare Valley', 'Coonawarra', 'Hunter Valley', 'Margaret River', 'McLaren Vale', 'Tasmanien', 'Yarra Valley'],
  'New Zealand': ['Central Otago', 'Hawke’s Bay', 'Marlborough', 'Martinborough', 'Waipara'],
  Argentina: ['Mendoza', 'Patagonien', 'Salta', 'San Juan', 'Uco Valley'], Chile: ['Aconcagua', 'Casablanca Valley', 'Colchagua', 'Maipo Valley', 'Maule', 'San Antonio'],
  Sydafrika: ['Constantia', 'Franschhoek', 'Paarl', 'Stellenbosch', 'Swartland', 'Walker Bay'],
  Grækenland: ['Kreta', 'Makedonien', 'Nemea', 'Peloponnes', 'Santorini'], Ungarn: ['Eger', 'Somló', 'Tokaj', 'Villány'], Georgien: ['Imereti', 'Kakheti', 'Kartli'],
  Uruguay: ['Canelones', 'Maldonado', 'Montevideo'], Danmark: ['Fyn', 'Jylland', 'Sjælland'], Schweiz: ['Tessin', 'Valais', 'Vaud'],
  Kroatien: ['Dalmatien', 'Istrien', 'Slavonien'], Slovenien: ['Podravje', 'Posavje', 'Primorska'], Rumænien: ['Dealu Mare', 'Transsylvanien'],
  Bulgarien: ['Donausletten', 'Thrakien'], Canada: ['British Columbia', 'Ontario'], Moldova: ['Codru', 'Ștefan Vodă'], Libanon: ['Bekaa'], Tyrkiet: ['Anatolien', 'Thrakien'],
};

const red = ['Aglianico', 'Agiorgitiko', 'Alicante Bouschet', 'Barbera', 'Blaufränkisch', 'Bonarda', 'Cabernet Franc', 'Cabernet Sauvignon', 'Carménère', 'Carignan', 'Cinsault', 'Corvina', 'Dolcetto', 'Gamay', 'Grenache', 'Grignolino', 'Lagrein', 'Lambrusco', 'Malbec', 'Mencía', 'Merlot', 'Monastrell', 'Montepulciano', 'Mourvèdre', 'Nebbiolo', 'Nero d’Avola', 'Nerello Mascalese', 'Petit Verdot', 'Petite Sirah', 'Pinot Meunier', 'Pinot Noir', 'Pinotage', 'Primitivo', 'Sangiovese', 'Saperavi', 'Syrah', 'Tannat', 'Tempranillo', 'Touriga Franca', 'Touriga Nacional', 'Xinomavro', 'Zinfandel', 'Zweigelt'];
const white = ['Airén', 'Albariño', 'Aligoté', 'Arinto', 'Arneis', 'Assyrtiko', 'Chardonnay', 'Chasselas', 'Chenin Blanc', 'Colombard', 'Cortese', 'Fiano', 'Furmint', 'Garganega', 'Gewürztraminer', 'Godello', 'Glera', 'Grillo', 'Grüner Veltliner', 'Marsanne', 'Melon de Bourgogne', 'Moscato', 'Müller-Thurgau', 'Muscat', 'Palomino', 'Pedro Ximénez', 'Pinot Blanc', 'Pinot Gris', 'Riesling', 'Roussanne', 'Rkatsiteli', 'Sauvignon Blanc', 'Savagnin', 'Silvaner', 'Solaris', 'Sémillon', 'Trebbiano', 'Torrontés', 'Verdicchio', 'Verdejo', 'Vermentino', 'Viognier', 'Viura'];

const countryGrapes: Record<string, string[]> = {
  Frankrig: ['Chardonnay', 'Pinot Noir', 'Merlot', 'Cabernet Sauvignon', 'Syrah', 'Sauvignon Blanc', 'Grenache', 'Chenin Blanc', 'Riesling'],
  Italien: ['Nebbiolo', 'Sangiovese', 'Barbera', 'Montepulciano', 'Corvina', 'Pinot Gris', 'Glera', 'Vermentino', 'Trebbiano'],
  Spanien: ['Tempranillo', 'Grenache', 'Monastrell', 'Albariño', 'Verdejo', 'Viura', 'Mencía'],
  Tyskland: ['Riesling', 'Pinot Noir', 'Müller-Thurgau', 'Silvaner', 'Pinot Gris', 'Pinot Blanc'],
  Portugal: ['Touriga Nacional', 'Touriga Franca', 'Arinto', 'Albariño', 'Tinta Roriz'], Østrig: ['Grüner Veltliner', 'Zweigelt', 'Blaufränkisch', 'Riesling', 'Pinot Noir'],
  USA: ['Cabernet Sauvignon', 'Chardonnay', 'Pinot Noir', 'Zinfandel', 'Merlot', 'Riesling'], Australien: ['Syrah', 'Cabernet Sauvignon', 'Chardonnay', 'Riesling', 'Sémillon'],
  'New Zealand': ['Sauvignon Blanc', 'Pinot Noir', 'Chardonnay', 'Riesling', 'Syrah'], Argentina: ['Malbec', 'Torrontés', 'Cabernet Sauvignon', 'Bonarda', 'Chardonnay'],
  Chile: ['Carménère', 'Cabernet Sauvignon', 'Merlot', 'Sauvignon Blanc', 'Chardonnay'], Sydafrika: ['Pinotage', 'Chenin Blanc', 'Cabernet Sauvignon', 'Syrah', 'Sauvignon Blanc'],
  Grækenland: ['Assyrtiko', 'Agiorgitiko', 'Xinomavro'], Ungarn: ['Furmint', 'Blaufränkisch'], Georgien: ['Saperavi', 'Rkatsiteli'], Uruguay: ['Tannat', 'Merlot', 'Cabernet Sauvignon', 'Albariño'], Danmark: ['Solaris', 'Pinot Noir', 'Riesling'],
};
const regionGrapes: Record<string, Record<string, string[]>> = {
  Frankrig: { Bordeaux: ['Merlot', 'Cabernet Sauvignon', 'Cabernet Franc', 'Sauvignon Blanc', 'Sémillon', 'Petit Verdot'], Bourgogne: ['Pinot Noir', 'Chardonnay', 'Aligoté', 'Gamay'], Champagne: ['Chardonnay', 'Pinot Noir', 'Pinot Meunier'], Alsace: ['Riesling', 'Gewürztraminer', 'Pinot Gris', 'Pinot Blanc', 'Pinot Noir'], Loire: ['Sauvignon Blanc', 'Chenin Blanc', 'Cabernet Franc', 'Melon de Bourgogne', 'Gamay'], Rhône: ['Syrah', 'Grenache', 'Mourvèdre', 'Viognier', 'Marsanne', 'Roussanne'], Beaujolais: ['Gamay', 'Chardonnay'], Jura: ['Savagnin', 'Chardonnay', 'Pinot Noir'] },
  Italien: { Piemonte: ['Nebbiolo', 'Barbera', 'Dolcetto', 'Arneis', 'Moscato'], Toscana: ['Sangiovese', 'Cabernet Sauvignon', 'Merlot', 'Vermentino'], Veneto: ['Corvina', 'Garganega', 'Glera', 'Pinot Gris'], Sicilien: ['Nero d’Avola', 'Nerello Mascalese', 'Grillo', 'Chardonnay'], Puglia: ['Primitivo', 'Montepulciano', 'Aglianico'], 'Alto Adige': ['Pinot Gris', 'Gewürztraminer', 'Lagrein', 'Pinot Noir', 'Chardonnay'] },
  Spanien: { Rioja: ['Tempranillo', 'Grenache', 'Viura'], 'Ribera del Duero': ['Tempranillo', 'Cabernet Sauvignon', 'Merlot'], 'Rías Baixas': ['Albariño'], Rueda: ['Verdejo', 'Sauvignon Blanc'], Priorat: ['Grenache', 'Carignan'], Jerez: ['Palomino', 'Pedro Ximénez', 'Muscat'] },
  Tyskland: { Mosel: ['Riesling', 'Müller-Thurgau', 'Pinot Noir'], Rheingau: ['Riesling', 'Pinot Noir'], Ahr: ['Pinot Noir'], Franken: ['Silvaner', 'Müller-Thurgau', 'Riesling'] },
  USA: { 'Napa Valley': ['Cabernet Sauvignon', 'Merlot', 'Chardonnay', 'Zinfandel'], 'Willamette Valley': ['Pinot Noir', 'Pinot Gris', 'Chardonnay'] },
  Australien: { 'Barossa Valley': ['Syrah', 'Grenache', 'Cabernet Sauvignon', 'Riesling'] }, 'New Zealand': { Marlborough: ['Sauvignon Blanc', 'Pinot Noir', 'Chardonnay'], 'Central Otago': ['Pinot Noir', 'Riesling', 'Pinot Gris'] },
};

export const grapeBlends = [
  { id: 'bordeaux', label: 'Bordeaux-blend', grapes: ['Cabernet Sauvignon', 'Merlot', 'Cabernet Franc'] },
  { id: 'champagne', label: 'Champagne-blend', grapes: ['Chardonnay', 'Pinot Noir', 'Pinot Meunier'] },
  { id: 'cava', label: 'Klassisk Cava-blend', grapes: ['Macabeo', 'Xarel·lo', 'Parellada'] },
  { id: 'rhone', label: 'Rhône-blend', grapes: ['Grenache', 'Syrah', 'Mourvèdre'] },
  { id: 'amarone-ripasso', label: 'Amarone/Ripasso-blend', grapes: ['Corvina', 'Rondinella'] },
  { id: 'white-bordeaux', label: 'Hvid Bordeaux-blend', grapes: ['Sauvignon Blanc', 'Sémillon'] },
  { id: 'white-rhone', label: 'Hvid Rhône-blend', grapes: ['Marsanne', 'Roussanne'] },
  { id: 'rioja', label: 'Rioja-blend', grapes: ['Tempranillo', 'Grenache'] },
  { id: 'priorat', label: 'Priorat-blend', grapes: ['Grenache', 'Carignan'] },
  { id: 'chianti', label: 'Klassisk Chianti-blend', grapes: ['Sangiovese', 'Canaiolo'] },
  { id: 'super-toscana', label: 'Super Toscana-blend', grapes: ['Sangiovese', 'Cabernet Sauvignon', 'Merlot'] },
  { id: 'douro', label: 'Douro-blend', grapes: ['Touriga Nacional', 'Touriga Franca', 'Tinta Roriz'] },
  { id: 'cabernet-shiraz', label: 'Cabernet Sauvignon/Shiraz-blend', grapes: ['Cabernet Sauvignon', 'Syrah'] },
] as const;

export function grapeBlendForSelection(grapes: string[]): typeof grapeBlends[number] | undefined {
  const selected = new Set(grapes.map(grape => grape.trim().toLocaleLowerCase('da-DK')));
  return grapeBlends.find(blend => blend.grapes.every(grape => selected.has(grape.toLocaleLowerCase('da-DK'))));
}

export function grapeGroups(country: string, region: string | undefined, color: WineType | undefined) {
  const available = color === 'Rød' ? red : color === 'Hvid' || color === 'Orange' ? white : [...red, ...white];
  const key = (value: string) => value.trim().toLocaleLowerCase('da-DK');
  const countryName = Object.keys(regions).find(name => key(name) === key(country)) ?? '';
  const regionName = Object.keys(regionGrapes[countryName] ?? {}).find(name => key(name) === key(region ?? '')) ?? '';
  const suggested = [...new Set([...(regionGrapes[countryName]?.[regionName] ?? []), ...(countryGrapes[countryName] ?? [])])].filter(grape => available.includes(grape)).slice(0, 5);
  const blendRegions: Record<string, string[]> = {
    bordeaux: ['Bordeaux'], champagne: ['Champagne'], cava: ['Penedès'], rhone: ['Rhône'], 'amarone-ripasso': ['Veneto'],
    'white-bordeaux': ['Bordeaux'], 'white-rhone': ['Rhône'], rioja: ['Rioja'], priorat: ['Priorat'], chianti: ['Toscana'], 'super-toscana': ['Toscana'], douro: ['Douro'], 'cabernet-shiraz': [],
  };
  const blendCountries: Record<string, string[]> = {
    bordeaux: ['Frankrig'], champagne: ['Frankrig'], cava: ['Spanien'], rhone: ['Frankrig'], 'amarone-ripasso': ['Italien'],
    'white-bordeaux': ['Frankrig'], 'white-rhone': ['Frankrig'], rioja: ['Spanien'], priorat: ['Spanien'], chianti: ['Italien'], 'super-toscana': ['Italien'], douro: ['Portugal'], 'cabernet-shiraz': ['Australien'],
  };
  const colorAllows = (id: string) => !color || (id === 'champagne' || id === 'cava'
    ? color === 'Hvid' || color === 'Mousserende'
    : id === 'white-bordeaux' || id === 'white-rhone' ? color === 'Hvid' : color === 'Rød');
  const matchedBlends = grapeBlends.filter(blend => colorAllows(blend.id) && (
    blendRegions[blend.id].some(name => key(name) === key(region ?? ''))
    || blendCountries[blend.id].some(name => key(name) === key(countryName))
  ));
  const regionBlends = matchedBlends.filter(blend => blendRegions[blend.id].some(name => key(name) === key(region ?? '')));
  const countryBlends = matchedBlends.filter(blend => blendCountries[blend.id].some(name => key(name) === key(countryName)) && !regionBlends.includes(blend));
  const suggestedBlends = [...regionBlends, ...countryBlends];
  return {
    suggested,
    others: available.filter(grape => !suggested.includes(grape)).sort((a, b) => a.localeCompare(b, 'da')),
    suggestedBlends,
    otherBlends: grapeBlends.filter(blend => colorAllows(blend.id) && !suggestedBlends.includes(blend)),
  };
}

export function grapeOptions(country: string, region: string | undefined, color: WineType | undefined): string[] {
  const { suggested, others } = grapeGroups(country, region, color);
  return [...suggested, ...others];
}
