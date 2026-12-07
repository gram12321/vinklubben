# Produktretning og åbne valg

Dette dokument ejer bekræftet produktretning og åbne produktvalg. Det er ikke en komplet kravspecifikation eller dokumentation af den aktuelle kode. Se [PROJECT_INFO.md](PROJECT_INFO.md) for kildebaserede implementeringsfakta og [documentation-workflow.md](documentation-workflow.md) for dokumentgrænser.

## Formål

Vinklubben er en mobilvenlig tur-app for de fire oprindelige medlemmer: Lars, Kong C, Steffensen og Gram. Appen understøtter også flere personer og grupper. Den skal gøre det let at følge turens program, dele vinoplevelser og smagninger og dyste uformelt om vin. Tonen må gerne være munter og præget af kærlige stikpiller.

## Bekræftet retning

- Telefonen er den primære brugssituation for de fire oprindelige medlemmer og for eventuelle andre gruppemedlemmer.
- Appen samler fælles events og aktiviteter, vinoplevelser, individuelle gæt og smagsvurderinger, stilling, medlemsprofiler og klubbens vinkælder.
- Hver person har et stabilt id og et redigerbart vist navn. Navnet identificerer ikke personposten i data.
- Grupper har stabile id’er; flere grupper kan have samme navn. Vinklubben er den første gruppe, og det skal være muligt at oprette flere.
- Et medlemskab forbinder en person med en gruppe. En person kan være medlem af flere grupper. Appen understøtter oprettelse af personer og grupper samt tilmelding til viste grupper.
- Valg af person og medlemskab er ikke autentifikation eller en adgangsgrænse. Invitationer, login og roller er ikke implementeret; om de er nødvendige, er et åbent produktvalg.
- Appen bruger Supabase til delte data. Den aktuelle model giver anonym offentlig læse- og skriveadgang via de offentlige klientoplysninger; der er ingen medlemsbaseret adgangskontrol.
- Fakta om en vin, medlemmers gæt og deres smagsvurderinger er adskilte oplysninger. En vin kan markeres som blind. De seks karakteristika indtastes ét sted under Karakteristika, og de samme vurderinger danner diagrammets gennemsnit.
- Et medlems vinprofil kan beskrive baggrund og præferencer og rumme flere navngivne smagsdiagrammer. Medlemsvalg og avatarer har separate billeder.
- Vinkælderen er fælles for den valgte gruppe og uafhængig af et bestemt event. Lagerantal og ønsket om at smage en vin er separate oplysninger.

Disse punkter beskriver produktets retning og den nuværende delingsmodel. Kildekoden og databasedokumenterne er stadig autoritative for, hvad appen faktisk gør.

## Pointregler

- Sammenlignelige talbaserede kategorier bruger samme placerings- og afstandsprincip. Når mindst to svar alle rammer præcist, får hver 5 point for afstandsdelen.
- Valg af smagsnote og valgfri vurdering af dens styrke er separate bidrag. Pointgivende aktiviteter bruger placeringer, hvor pointene deles ved lighed.

De aktuelle pointværdier, grænser og beregninger står i [PROJECT_INFO.md](PROJECT_INFO.md), mens [scoring.ts](../../src/scores/scoring.ts) er kilden til den præcise implementering. Ændringer af disse regler er produktbeslutninger og skal afspejles her.

## Åbne produktvalg

- Om appen skal have login, invitationer, roller eller privat data. Intet af dette er implementeret; den nuværende offentlige model giver ikke fortrolighed.
- Om appen skal kunne arbejde offline eller gemme ændringer, mens forbindelsen mangler.
- Hosting, drift og en eventuel offentlig lancering.
- Om kendte fakta og medlemmers gæt for blindmarkerede vine skal skjules eller afsløres på et bestemt tidspunkt. Den aktuelle visning beskrives i [PROJECT_INFO.md](PROJECT_INFO.md).

Nye beslutninger registreres her med tydelig status. Begrundelser og idéer kan gemmes i en afgrænset research- eller planfil, men forslag må ikke præsenteres som godkendte beslutninger.
