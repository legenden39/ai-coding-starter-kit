# Status: startkittet selv

<!-- AI'en læser denne fil i starten af hver chat og opdaterer den til sidst. Hold den kort (højst ca. 40 linjer). Flyt gamle ting til docs/historik.md. -->

## Nu
- Seneste udgivelse: 0.11.0-beta (pull request 32): Antigravity-udgaven og vagtens rettelse for læse-kommandoer. Før den: 0.10.0-beta.
- Kittets hooks kører på kittet selv (vagten kun-registrér, gemmepunkter, færdig-tjek). Opsætningen (`.startkit/config.json`, `scripts/startkit/bevis.js`) ligger i git siden pull request 33, så den også findes i appens worktrees.
- Ældre afsnit: `docs/historik.md`.

## Prøvet 29. nov. 2026: færdig-tjekket i en frisk worktree (efter pull request 33)
- Worktreen var lavet fra `main` med `7faa702`; `.startkit/config.json` og `scripts/startkit/bevis.js` fandtes uden at køre noget.
- Afprøvet: vagten kalder sig selv i worktreen (`.startkit/vagt-puls.json` fik nyt tidspunkt), chattens start er husket, og vagten kører i kun-registrér (intet blev afvist, heller ikke læsning af indstillingsfilerne).
- Afprøvet (færdig-tjekket kaldt direkte med chattens rigtige id): efter en prøvekommentar i `tools/hooks-lokalt.js` og uden bevis svarer det `block` ("Ikke færdig endnu …"). Efter `node scripts/startkit/bevis.js` (GRØNT, alle testfiler) svarer det ok. Prøvekommentaren er fjernet igen.
- I selve chatten: Stop-hook'en kører først, når en tur slutter, så den kunne ikke ses undervejs. Prøveændringen blev fjernet før turens slut, og `.md`-filer tæller ikke som kode, så koden var som ved start, og færdig-tjekket har intet at stoppe for.
- IKKE afprøvet: en tur, der slutter med ændret kode og uden bevis (at appen så faktisk viser stoppet), og om stoppet kommer igen ved senere beskeder. Det kræver en ny chat med flere beskeder.
- Gemmepunkt: der kom intet nyt ved chattens start. Det er forventet: worktreen var ren, og der laves kun et gemmepunkt, når noget er ændret siden sidste commit.

## Næste skridt
- Prøv hele forløbet i en rigtig chat i et testprojekt (`docs/afproevning-fundament.md`).
- Antigravity i en rigtig chat: om hooks kaldes med `".*"`, om `continuationActive` virker, og om `allow` fjerner "Allow once" (vejledning `PROEV-I-ANTIGRAVITY.md` i testprojektet).
- Ejeren sætter version og udgiver. Sprog-sporet (`confident-jones-ecb9ed`) kan komme bagefter.
- `interview.md` (8 runder) og `research.md` bruges nu kun af projekttrinnet; overvej senere, om de skal kortes.
- Hvis ejeren vil have en lås for modelvalg: prøv hook'en ved modelskift igen i en ny chat (`docs/modelvalg-som-laas.md`).

## Åbne problemer
- Loop-stop, små fund (ikke rettet): to handlinger på samme tid kan give to stop for én fejl eller en tabt optælling (`loopstop.js`, uden lås); `hvorfor-blev-jeg-stoppet.md` / `why-was-i-stopped.md` forklarer ikke loop-stoppet; tællerens filer i systemets midlertidige mappe slettes aldrig.
- Nøgletjekket før commit er stadig langsomt, når en commit med mange filer faktisk indeholder en nøgle. Ikke afprøvet på Mac.
- Med vagten i kun-registrér kan AI'en ændre hook-filer og kittets scripts uden at blive stoppet; beskyttelsen er ejerens gennemgang af pull requests. Se `docs/hooks-paa-kittet-selv.md`.
- Hooks i worktrees peger på hovedmappens scripts (fast sti i `.claude/settings.local.json`), ikke worktreens. En ændring i vagten eller færdig-tjekket på en gren virker altså først i chats, når den er i hovedmappen.
- Modelvalg-reglen er en tekstregel og ikke afprøvet i en rigtig chat; hook'en ved modelskift blev ikke kaldt i skrivebordsappen (2.1.321).
- `tjek-opsaetning.js` viser "Antigravity kalder vagten ✅" også efter et manuelt kald af `vagt.js`.
