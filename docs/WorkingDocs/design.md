# Produktretning og åbne valg

Dette dokument ejer bekræftet produktretning og åbne produktvalg. Det er ikke en komplet kravspecifikation eller dokumentation af den aktuelle kode. Se [PROJECT_INFO.md](PROJECT_INFO.md) for kildebaserede implementeringsfakta og [documentation-workflow.md](documentation-workflow.md) for dokumentgrænser.

## Formål

Vinklubben er appens navn. Appen er en mobilvenlig vin- og tur-app, der er tiltænkt offentlig brug. Brugere kan oprette en person, oprette en gruppe eller blive medlem af en vist gruppe. Appen hjælper grupper med at følge events og aktiviteter, dele vinoplevelser og smagninger og dyste uformelt om vin. Tonen må gerne være munter og præget af kærlige stikpiller.

## Bekræftet retning

- Telefonen er den primære brugssituation for personer i alle grupper.
- Vinklubben er appens navn, ikke navnet på én bestemt gruppe. Den oprindelige gruppe hedder Vinklubben LKGS.
- Appen samler gruppens events og aktiviteter, vinoplevelser, individuelle gæt og smagsvurderinger, stilling, medlemsprofiler og vinkælder.
- Hver person har et stabilt id og et redigerbart vist navn. Navnet identificerer ikke personposten i data.
- Grupper har stabile id’er; flere grupper kan have samme navn. Appen skal gøre det muligt at oprette personer og grupper samt tilmelde sig viste grupper.
- Et medlemskab forbinder en person med en gruppe. En person kan være medlem af flere grupper.
- Appen er tiltænkt offentlig brug. Login, adgangsbegrænsning og private grupper er ikke en del af den nuværende løsning; om det skal tilføjes senere, er et åbent produktvalg.
- Fakta om en vin, medlemmers gæt og deres smagsvurderinger er adskilte oplysninger. En vin kan markeres som blind. De seks karakteristika indtastes ét sted under Karakteristika, og de samme vurderinger danner diagrammets gennemsnit.
- Et medlems vinprofil kan beskrive baggrund og præferencer og rumme flere navngivne smagsdiagrammer. Medlemsvalg og avatarer har separate billeder.
- Vinkælderen er fælles for den valgte gruppe og uafhængig af et bestemt event. Lagerantal og ønsket om at smage en vin er separate oplysninger.

Disse punkter beskriver produktets retning og den nuværende delingsmodel. Kildekoden og databasedokumenterne er stadig autoritative for, hvad appen faktisk gør.

## Pointregler

- Sammenlignelige talbaserede kategorier bruger samme placerings- og afstandsprincip. Når mindst to svar alle rammer præcist, får hver 5 point for afstandsdelen.
- Valg af smagsnote og valgfri vurdering af dens styrke er separate bidrag. Pointgivende aktiviteter bruger placeringer, hvor pointene deles ved lighed.
- Den generelle vinbedømmelse gives på en skala fra 1 til 10 og vægtes fire gange: placerings- og afstandsscoren beregnes med et loft på 10 og ganges derefter med 4. Ved mindst to identiske bedømmelser får alle 20 point. Karakteristika og smagsnoter kan fortsat bidrage med point uden et samlet loft.

De aktuelle pointværdier, grænser og beregninger står i [PROJECT_INFO.md](PROJECT_INFO.md), mens [scoring.ts](../../src/scores/scoring.ts) er kilden til den præcise implementering. Ændringer af disse regler er produktbeslutninger og skal afspejles her.

## Åbne produktvalg

- Om appen skal have login, invitationer, roller eller privat data. Intet af dette er implementeret; den nuværende offentlige model giver ikke fortrolighed.
- Om appen skal kunne arbejde offline eller gemme ændringer, mens forbindelsen mangler.
- Hvordan hosting, drift og offentlig lancering skal håndteres.
- Om kendte fakta og medlemmers gæt for blindmarkerede vine skal skjules eller afsløres på et bestemt tidspunkt. Den aktuelle visning beskrives i [PROJECT_INFO.md](PROJECT_INFO.md).

Nye beslutninger registreres her med tydelig status. Begrundelser og idéer kan gemmes i en afgrænset research- eller planfil, men forslag må ikke præsenteres som godkendte beslutninger.
