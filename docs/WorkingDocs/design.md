# Produktretning og åbne valg

Dette dokument ejer bekræftet produktretning og åbne produktvalg. Det er ikke en komplet kravspecifikation eller dokumentation af den aktuelle kode. Se [PROJECT_INFO.md](PROJECT_INFO.md) for kildebaserede implementeringsfakta og [documentation-workflow.md](documentation-workflow.md) for dokumentgrænser.

## Formål

Vinklubben er en mobilvenlig tur-app for Lars, Kong C, Steffensen og Gram. Den skal gøre det let at følge turens program, dele vinoplevelser og smagninger og dyste uformelt om vin. Tonen må gerne være munter og præget af kærlige stikpiller.

## Bekræftet retning

- Telefonen er den primære brugssituation for de fire medlemmer.
- Appen samler fælles events og aktiviteter, vinoplevelser, individuelle gæt og smagsvurderinger, stilling, medlemsprofiler og klubbens vinkælder.
- Hver person har et stabilt id og kan angive og ændre sit viste navn. Navnet identificerer ikke personen i data.
- Grupper har stabile id’er; flere grupper kan have samme navn. Vinklubben er den første gruppe, og det skal være muligt at oprette flere.
- Et medlemskab forbinder en person med en gruppe. En person kan være medlem af flere grupper. Invitationer og egentligt login er senere funktioner.
- Indtil login er indført, er valg af person i brugerfladen ikke autentifikation eller en adgangsgrænse.
- Appen bruger Supabase til delte data. Den aktuelle model giver anonym offentlig læse- og skriveadgang via de offentlige klientoplysninger; der er ingen medlemsbaseret adgangskontrol.
- Fakta om en vin, medlemmers gæt og deres smagsvurderinger er adskilte oplysninger. En vin kan markeres som blind. De seks karakteristika indtastes ét sted under Karakteristika, og de samme vurderinger danner diagrammets gennemsnit.
- Et medlems vinprofil kan beskrive baggrund og præferencer og rumme flere navngivne smagsdiagrammer. Medlemsvalg og avatarer har separate billeder.
- Vinkælderen er fælles og uafhængig af et bestemt event. Lagerantal og ønsket om at smage en vin er separate oplysninger.

Disse punkter beskriver produktets retning og den nuværende delingsmodel. Kildekoden og databasedokumenterne er stadig autoritative for, hvad appen faktisk gør.

## Pointregler

Afstandskonkurrencer for årgang, fadlagring, pris, smagskarakteristika og smagsnoters styrke giver 1 placeringspoint for hvert medlem, der er længere fra facit eller gennemsnittet. Dertil kommer afstandspoint beregnet som største afstand minus egen afstand; summen har et loft på 10 point. Ved lige afstand deles placeringen. Hvis alle mindst to svar er præcise, eller alle mindst to styrkevurderinger er ens, får hver 5 point for afstandsdelen.

Årgang og fadlagring kræver mindst to gæt. Pris kræver mindst to gæt og en positiv facitpris; afstandsforskellen skaleres med 10 divideret med vinens pris. Smagskarakteristika sammenlignes med gennemsnittet og kræver mindst tre forskellige vurderinger for point, medmindre vurderingerne er ens. En smagsnote giver 1 point, når mindst en tredjedel af de medlemmer, der har afgivet en smagsvurdering, vælger den; når mindst tre har afgivet en smagsvurdering, giver en note valgt af under en tredjedel -1 strafpoint til dem, der valgte den. Styrkevurdering af smagsnoter er valgfri; noter uden styrke tæller kun som tilstedeværelse og indgår ikke i afstandsbedømmelsen. Vurderede styrker følger samme afstandsregel, og notens enigheds- eller strafpoint ligger uden for loftet på 10.

## Åbne produktvalg

- Om appen senere skal have login, private data eller rettighedsstyring. Den nuværende offentlige model giver ikke fortrolighed.
- Om appen skal kunne arbejde offline eller gemme ændringer, mens forbindelsen mangler.
- Hosting, drift og en eventuel offentlig lancering.
- Tidspunktet for afsløring af gæt. Den aktuelle implementering beskrives i [PROJECT_INFO.md](PROJECT_INFO.md).

Nye beslutninger registreres her med tydelig status. Begrundelser og idéer kan gemmes i en afgrænset research- eller planfil, men forslag må ikke præsenteres som godkendte beslutninger.
