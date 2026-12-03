# Vinklubben – brief til fremtidige agenter

## Formål og tone

Vinklubben er et mobilvenligt site til Lars, Jonathan, Steffensen og Gram, som alle fire skal kunne bruge på deres telefoner under en fælles vintur. Her skal de kunne følge dagens plan, dele vinoplevelser og dyste i at gætte og smage vin.

Tonen er munter og uformel: hårde, platte jokes og kærlige stikpiller til hinanden – især taberne – må gerne præge både design og tekst. Et muligt slogan er: **“Det er jo ikke en konkurrence – meeen det er da sjovest at vinde.”**

## Oplevelsen

- Man starter med at identificere sig ved at trykke på sit billede blandt de fire medlemmer. Der er ikke brug for login eller sikkerhed, men man skal kunne skifte identitet, hvis man vælger forkert.
- Deltagerne skal kunne se planen og dagsordenen for turen og registrere de steder, de besøger.
- Forsiden bruger et fælles gruppebillede fra vinklubbens vinoplevelse.
- En vin skal kunne oprettes, gerne ved at tage et billede, og derefter være synlig for alle. Vinen knyttes til et sted og kan være kendt, delvis kendt eller ukendt ved blindsmagning. Automatisk genkendelse som Vivino kan overvejes senere.
- Alle kan gætte på vinens egenskaber: vintype, drue, land, region, producent, årgang, pris, tid på fad og de seks smagskarakteristika. Vintype kan angives som facit eller gættes (rød, hvid eller orange). Gæt og fakta holdes adskilt, og alle medlemmer kan indtaste facit, når vinen bliver kendt. Facit for karakteristika er gennemsnittet af medlemmernes bud under Karakteristika, ikke et manuelt indtastet tal.
- En vin kan markeres som blind ved oprettelse og redigering. For en blind vin vises medlemmets faktagæt ved siden af facit; kendte fakta vises grå og kan ikke indtastes som nye gæt. Eksisterende gæt bevares til pointberegningen. Gæt på smagskarakteristika indtastes separat.
- De seks smagskarakteristika vurderes på en skala fra 1 til 10. Valgte smagsnoter vurderes på styrke fra 1 til 10; en fravalgt note har ingen vurdering. Vinarket viser spiderweb-profiler for gennemsnittet af både noter og karakteristika.
- En stilling viser medlemmernes samlede point.
- Turens program dækker fredag 4. og lørdag 5. december 2026; søndag indgår ikke. Oplysningernes aftalestatus skal fremgå.
- Medlemmernes vinprofiler er offentligt synlige i appen og kan redigeres gennem en fælles profilskabelon. En profil kan rumme baggrund, vinkendskab, smagspræferencer, ting man sjældent vælger, nysgerrighed, vinhistorier og flere navngivne smagsdiagrammer. Diagrammer genbruger vinarkets smagskarakteristika og smagsnoter på skalaen 1–10, så flere forskellige stilarter kan beskrives hver for sig. Grams personlige vinprofil er udgangspunkt for den første profil. Hvert medlem har ét billede til medlemsvalget (runde 1) og ét billede til avatarer i appen (runde 2); begge kan udskiftes separat fra profilsiden. Profildata og billeder deles mellem enheder uden login eller adgangskontrol; medlemsvalg er ikke autentifikation.
- Vinpræsentationen kan hente visuel inspiration i Winemaker04s vinark, karakteristika og smagshjul.

## Point

For hvert faktum skal mindst to medlemmer have gættet, før der gives point. Hvert korrekt gæt giver **(antal gæt − 1) / antal korrekte gæt** point; forkerte gæt giver 0, aldrig minuspoint. Eksempel: Fire gæt, hvor to er korrekte, giver 1,5 point til hver af de to.

Tekstfelter sammenlignes uden forskel på store og små bogstaver. For smagskarakteristika med mindst tre vurderinger beregnes point som den største afstand til gennemsnittet minus medlemmets egen afstand. For hver smagsnote får alle, der har valgt noten, 1 point, når mindst to medlemmer har valgt den. Hvis mindst to medlemmer har valgt noten og alle disse har vurderet den med samme styrke, får de desuden 5 afstandspoint hver. Ellers beregnes afstandspoint efter samme formel som for karakteristika, når mindst tre har valgt noten. Ved kun to forskellige styrkevurderinger gives ingen afstandspoint.

**Forslag til prisgæt, endnu ikke besluttet:** Ved mindst to prisgæt får den eller de, der er tættest på facit i kroner, point efter samme formel som ovenfor, hvor de nærmeste tæller som korrekte. Øvrige får 0. Fx giver fire gæt med én nærmeste 3 point; er to lige tæt på, får de 1,5 point hver.

## Teknologi og åbne valg

React og TypeScript er den ønskede stak. Tailwind er valgfrit, og Supabase bruges til fælles data. Medlemsvalg er uden login eller adgangskontrol, og alle med de offentlige API-oplysninger kan læse og ændre data. Hosting og eventuel offlinefunktion er fortsat åbne valg. Identitetsvalg er ikke sikkerhed eller autentifikation.

Prisformlen ovenfor er fortsat et forslag. Afsløring af gæt er fortsat et åbent produktvalg. Briefet beskriver retning og beslutninger, ikke i sig selv dokumentation for implementeret adfærd.

## Events, aktiviteter og vinkælder

Planen organiseres omkring flere events. Et event har navn og type, start- og slutdato, eventuelle start- og sluttidspunkter samt deltagere. Antallet af aktiviteter vises ud fra de aktiviteter, der er knyttet til eventet.

Et programpunkt kaldes en **aktivitet** og har sin egen type, stednavn, adresse, dato og tidsrum, status, klubbens kontaktperson, stedets kontaktperson, korrespondancenoter og øvrige noter. Vinoplevelser og smagsvurderinger knyttes til den relevante aktivitet.

En aktivitet kan markeres som pointgivende ved oprettelse eller redigering. Medlemmerne kan dele en placering; de deler da pointene for de besatte placeringer. To medlemmer på 1. plads deler eksempelvis 15 point, og to på 2. plads deler 8 point. En delt placering optager de efterfølgende pladser, så næste placering efter delt 1. plads er 3. plads. Pointfordelingen er fast: 10, 5, 3 og 1 point.

Den delte vinkælder er fælles for klubben og uafhængig af et bestemt event. Hver post kan registrere antal flasker, lokation, underlokation og et billede samt separat angive, om klubben ønsker at smage vinen. Oversigten over flasker på lager grupperes efter lokation og underlokation; grupperne kan foldes ud og sammen, og starter sammenfoldet. Formularen foreslår placeringer, der allerede er i brug. En kældervin kan forbindes med en allerede registreret og bedømt vin.

Alle fire klubmedlemmer kan oprette events og redigere fælles oplysninger. Medlemsvalg er fortsat ikke autentifikation eller adgangskontrol. Korrespondance gemmes som tekstnoter; filvedhæftninger er ikke en del af denne beslutning.
