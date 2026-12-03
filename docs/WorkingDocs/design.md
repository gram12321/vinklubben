# Produktretning og åbne valg

Dette dokument ejer bekræftet produktretning og åbne produktvalg. Det er ikke en komplet kravspecifikation eller dokumentation af den aktuelle kode. Se [PROJECT_INFO.md](PROJECT_INFO.md) for kildebaserede implementeringsfakta og [documentation-workflow.md](documentation-workflow.md) for dokumentgrænser.

## Formål

Vinklubben er en mobilvenlig tur-app for Lars, Jonathan, Steffensen og Gram. Den skal gøre det let at følge turens program, dele vinoplevelser og smagninger og dyste uformelt om vin. Tonen må gerne være munter og præget af kærlige stikpiller.

## Bekræftet retning

- Telefonen er den primære brugssituation for de fire medlemmer.
- Appen samler fælles events og aktiviteter, vinoplevelser, individuelle gæt og smagsvurderinger, stilling, medlemsprofiler og klubbens vinkælder.
- Medlemmer kan vælge mellem de fire navne/billeder og redigere fælles oplysninger. Det valg er identifikation i brugerfladen, ikke login.
- Appen bruger Supabase til delte data. Den aktuelle model giver anonym offentlig læse- og skriveadgang via de offentlige klientoplysninger; der er ingen medlemsbaseret adgangskontrol.
- Fakta om en vin, medlemmers gæt og deres smagsvurderinger er adskilte oplysninger. En vin kan markeres som blind. De seks karakteristika indtastes ét sted under Karakteristika, og de samme vurderinger danner diagrammets gennemsnit.
- Et medlems vinprofil kan beskrive baggrund og præferencer og rumme flere navngivne smagsdiagrammer. Medlemsvalg og avatarer har separate billeder.
- Vinkælderen er fælles og uafhængig af et bestemt event. Lagerantal og ønsket om at smage en vin er separate oplysninger.

Disse punkter beskriver produktets retning og den nuværende delingsmodel. Kildekoden og databasedokumenterne er stadig autoritative for, hvad appen faktisk gør.

## Åbne produktvalg

- Om appen senere skal have login, private data eller rettighedsstyring. Den nuværende offentlige model giver ikke fortrolighed.
- Om appen skal kunne arbejde offline eller gemme ændringer, mens forbindelsen mangler.
- Hosting, drift og en eventuel offentlig lancering.
- Om pointregler og tidspunktet for afsløring af gæt er endelige. Den aktuelle implementering beskrives i [PROJECT_INFO.md](PROJECT_INFO.md); dens eksistens i kode er ikke i sig selv en godkendelse af, at reglerne aldrig skal ændres.

Nye beslutninger registreres her med tydelig status. Begrundelser og idéer kan gemmes i en afgrænset research- eller planfil, men forslag må ikke præsenteres som godkendte beslutninger.
