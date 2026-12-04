# Vinklubben – brief til fremtidige agenter

## Formål og tone

Vinklubben er et mobilvenligt site til Lars, Jonathan, Steffensen og Gram, som alle fire skal kunne bruge på deres telefoner under en fælles vintur. Her skal de kunne følge dagens plan, dele vinoplevelser og dyste i at gætte og smage vin.

Tonen er munter og uformel: hårde, platte jokes og kærlige stikpiller til hinanden – især taberne – må gerne præge både design og tekst. Et muligt slogan er: **“Det er jo ikke en konkurrence – meeen det er da sjovest at vinde.”**

## Oplevelsen

- Man starter med at identificere sig ved at trykke på sit billede blandt de fire medlemmer. Der er ikke brug for login eller sikkerhed, men man skal kunne skifte identitet, hvis man vælger forkert.
- Deltagerne skal kunne se planen og dagsordenen for turen og registrere de steder, de besøger.
- Forsiden bruger et fælles gruppebillede fra vinklubbens vinoplevelse.
- En vin skal kunne oprettes, gerne ved at tage et billede, og derefter være synlig for alle. Vinen knyttes til et sted og kan være kendt, delvis kendt eller ukendt ved blindsmagning. Automatisk genkendelse som Vivino kan overvejes senere.
- Alle kan gætte på vinens egenskaber: vintype, en eller flere druer eller et gængs blend, land, region, producent, årgang, pris, tid på fad og de seks smagskarakteristika. Vintype kan angives som facit eller gættes (rød, hvid eller orange). Gæt og fakta holdes adskilt, og alle medlemmer kan indtaste facit, når vinen bliver kendt. Facit for karakteristika er gennemsnittet af medlemmernes bud under Karakteristika, ikke et manuelt indtastet tal.
- En vin kan markeres som blind ved oprettelse og redigering. For en blind vin vises medlemmets faktagæt ved siden af facit; kendte fakta vises grå og kan ikke indtastes som nye gæt. Eksisterende gæt bevares til pointberegningen. Gæt på smagskarakteristika indtastes separat.
- De seks smagskarakteristika vurderes på en skala fra 1 til 10. Valgte smagsnoter vurderes på styrke fra 1 til 10; en fravalgt note har ingen vurdering. Vinarket viser spiderweb-profiler for gennemsnittet af både noter og karakteristika.
- En stilling viser medlemmernes samlede point.
- Turens program dækker fredag 4. og lørdag 5. december 2026; søndag indgår ikke. Oplysningernes aftalestatus skal fremgå.
- Medlemmernes vinprofiler er offentligt synlige i appen og kan redigeres gennem en fælles profilskabelon. En profil kan rumme baggrund, vinkendskab, smagspræferencer, ting man sjældent vælger, nysgerrighed, vinhistorier og flere navngivne smagsdiagrammer. Diagrammer genbruger vinarkets smagskarakteristika og smagsnoter på skalaen 1–10, så flere forskellige stilarter kan beskrives hver for sig. Grams personlige vinprofil er udgangspunkt for den første profil. Hvert medlem har ét billede til medlemsvalget (runde 1) og ét billede til avatarer i appen (runde 2); begge kan udskiftes separat fra profilsiden. Profildata og billeder deles mellem enheder uden login eller adgangskontrol; medlemsvalg er ikke autentifikation.
- Vinpræsentationen kan hente visuel inspiration i Winemaker04s vinark, karakteristika og smagshjul.

## Point

Faktapoint deles ligeligt mellem alle medlemmer, der har gættet korrekt; forkerte gæt giver 0. Faktapointene er type 1, land 3, region 5, producent 10, drue eller gængs blend 5 og NV 3 point. Der kræves ikke et minimumsantal gæt.

For en enkelt drue eller et registreret gængs blend gives 5 point som faktasvar, delt mellem de korrekte medlemmer. Et preset for et gængs blend tæller som ét svar; eksempelvis giver Champagne-blendet ikke ekstra point for de druer, preset indeholder. Enkeltstående korrekte druer uden for et blend kan tilføjes og give ekstra point. For en enkelt drue deles de 5 point mellem korrekte svar; ekstra forkerte druer tæller med i nævneren. For andre vine med flere druer gives 3 point for første korrekt gættede drue og 1 ekstra for hver yderligere korrekt drue. Pointene divideres med 1 plus antallet af forkerte druer, der er gættet. Enkelt-druefacit skal angives som druen alene, så et blend-preset ikke scorer på en vin, der ikke er et blend.

For årgang, fadlagring, pris, smagskarakteristika og smagsnoters styrke bruges placerings- og afstandspoint. Hvert medlem får 1 placeringspoint for hvert andet medlem med større afstand til facit eller gennemsnittet. Afstandspoint er den største afstand minus medlemmets egen afstand. Placerings- og afstandspoint giver tilsammen højst 10 point. Ved lige stor afstand gives samme point. Hvis alle mindst to svar er præcise, eller alle mindst to vurderinger af smag er ens, får hver 5 point for denne del.

For årgang og fadlagring kræves mindst to gæt. Fadlagring følger én måned pr. trin til og med 36 måneder; derefter er hvert år ét trin (4 år følger efter 36 måneder). For pris kræves mindst to gæt og en positiv facitpris; afstandspoint er 10 gange forskellen mellem største og egen afvigelse i kroner divideret med facitprisen. For smagskarakteristika bruges afstanden til gennemsnittet af vurderingerne, og der kræves ellers mindst tre vurderinger.

For hver smagsnote får alle, der har valgt noten, 1 point, når mindst to medlemmer har valgt den. Derudover gives point for styrke efter samme placerings- og afstandsregel med gennemsnittet som mål; ved forskellige styrker kræves mindst tre vurderinger. Pointet for den fælles note ligger uden for loftet på 10 point.

## Teknologi og åbne valg

React og TypeScript er den ønskede stak. Tailwind er valgfrit, og Supabase bruges til fælles data. Medlemsvalg er uden login eller adgangskontrol, og alle med de offentlige API-oplysninger kan læse og ændre data. Hosting og eventuel offlinefunktion er fortsat åbne valg. Identitetsvalg er ikke sikkerhed eller autentifikation.

Afsløring af gæt er fortsat et åbent produktvalg. Briefet beskriver retning og beslutninger, ikke i sig selv dokumentation for implementeret adfærd.

## Events, aktiviteter og vinkælder

Planen organiseres omkring flere events. Et event har navn og type, start- og slutdato, eventuelle start- og sluttidspunkter samt deltagere. Antallet af aktiviteter vises ud fra de aktiviteter, der er knyttet til eventet.

Et programpunkt kaldes en **aktivitet** og har sin egen type, stednavn, adresse, dato og tidsrum, status, klubbens kontaktperson, stedets kontaktperson, korrespondancenoter og øvrige noter. Vinoplevelser og smagsvurderinger knyttes til den relevante aktivitet.

En aktivitet kan markeres som pointgivende ved oprettelse eller redigering. Medlemmerne kan dele en placering; de deler da pointene for de besatte placeringer. To medlemmer på 1. plads deler eksempelvis 15 point, og to på 2. plads deler 8 point. En delt placering optager de efterfølgende pladser, så næste placering efter delt 1. plads er 3. plads. Pointfordelingen er fast: 10, 5, 3 og 1 point.

Den delte vinkælder er fælles for klubben og uafhængig af et bestemt event. Hver post kan registrere antal flasker, lokation, underlokation og et billede samt separat angive, om klubben ønsker at smage vinen. Oversigten over flasker på lager grupperes efter lokation og underlokation; grupperne kan foldes ud og sammen, og starter sammenfoldet. Formularen foreslår placeringer, der allerede er i brug. En kældervin kan forbindes med en allerede registreret og bedømt vin.

Alle fire klubmedlemmer kan oprette events og redigere fælles oplysninger. Medlemsvalg er fortsat ikke autentifikation eller adgangskontrol. Korrespondance gemmes som tekstnoter; filvedhæftninger er ikke en del af denne beslutning.
