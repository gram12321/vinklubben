import type { Member, WineProfile } from '../shared/types';

export function blankProfile(member: Member): WineProfile {
  if (member === 'Gram') {
    return {
      member,
      name: 'Kristian Gram',
      introduction: 'Erfaren og nysgerrig vindrikker med en bred smag. Både frisk Beaujolais og kraftig Rhône kan ramme plet.',
      background: 'Har drevet vinbaren BAReVIN i Aarhus i omkring fire år, heraf cirka to på fuld tid. Erfaring med sortiment, indkøb, formidling og møder med vinmagere. Kendskabet er størst i Tyskland og det nordlige Frankrig; Østeuropa er et stort interessefelt.',
      philosophy: 'Personlig smag, håndværk, kvalitet og pris er forskellige ting. En vin kan være fascinerende og flot lavet uden at være en vin, jeg selv vil drikke. Jeg holder af at finde undervurderede vine, men god vin behøver ikke være billig. Variation fra årgang til årgang kan være en del af vinens karakter.',
      likes: ['Tør Riesling', 'Grüner Veltliner', 'Chenin Blanc', 'Gamay og Beaujolais', 'Nordlig Rhône og Crozes-Hermitage', 'Blaufränkisch', 'Portugisisk rødvin', 'Orangevin', 'Eiswein og dessertvin', 'Syre, struktur, krydderi og kant'],
      dislikes: ['Tydelig vanilje fra nye fade', 'Chardonnay', 'Primitivo', 'Oxidativ Vin Jaune', 'Sødligt og overpoleret udtryk'],
      curiousAbout: ['Furmint og Tokaj', 'Slovensk orangevin', 'Balkan og Østeuropa', 'Tør Alvarinho', 'Bordeaux og Gigondas'],
      stories: [
        'Mimosa: En sydafrikansk dessertvin, muligvis lavet på Riesling, er måske den bedste vinoplevelse nogensinde. De præcise flasker og årgange er ikke dokumenteret.',
        'Jura: Vin Jaune var fascinerende at opleve hos producenten, men den oxidative smag var ikke noget for mig. Respekt for håndværk er ikke det samme som personlig smag.',
        'BAReVIN: En prisvenlig Côtes du Rhône blev husket som et særligt godt fund. Producenten og de historiske priser er usikre.'
      ],
      tasteProfiles: []
    };
  }

  return {
    member,
    name: member,
    introduction: '',
    background: '',
    philosophy: '',
    likes: [],
    dislikes: [],
    curiousAbout: [],
    stories: [],
    tasteProfiles: []
  };
}
