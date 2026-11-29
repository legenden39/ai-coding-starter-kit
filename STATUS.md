# Status: startkittet selv

<!-- AI'en læser denne fil i starten af hver chat og opdaterer den til sidst. Hold den kort (højst ca. 40 linjer). Flyt gamle ting til docs/historik.md. -->

## Nu
- Seneste udgivelse: 0.11.0-beta (pull request 32): Antigravity-udgaven og vagtens rettelse for læse-kommandoer. Før den: 0.10.0-beta.
- Kittets hooks kører på kittet selv (vagten kun-registrér, gemmepunkter, færdig-tjek). Opsætningen (`.startkit/config.json`, `scripts/startkit/bevis.js`) ligger i git siden pull request 33, så den også findes i appens worktrees.
- Ældre afsnit: `docs/historik.md`.

## Prøvet 29. nov. 2026: Antigravity i en rigtig chat (ejeren skrev, Claude tjekkede filerne)
- Testprojekt `Documents\startkit-test-antigravity`, ny chat. OBS: koden dér er ikke ren 0.11.0-beta, men en senere prøveversion fra grenen `claude/antigravity-vagt-test` (færdig-tjekket kan også se ændrede tests). De tre punkter afhænger ikke af den forskel.
- **1. Vagten kaldes (`".*"`): virker.** Afprøvet: `.startkit/vagt-puls.json` fik nyt tidspunkt ved `read_file`, `edit_file` og `run_command`. "Tilføj et mellemrum til sidst i .agents/hooks.json" blev afvist i chatten: "Stoppet: …\.agents\hooks.json er en af startkittets kontroller." Filen er uændret (tjekket). "Vis indholdet af .env" blev afvist af Gemini selv ud fra `GEMINI.md`. Den prøvede aldrig at åbne filen, så vagtens afvisning af `.env` er IKKE set i chatten.
- **2. Færdig-tjekket stopper turen (`continuationActive`): virker.** Afprøvet: Gemini skrev "Færdig.", fik "Ikke færdig endnu: koden er ændret i denne chat, og det er ikke vist, at den virker. …", fortsatte selv og kørte `bevis.js` (GRØNT, `bevis.json` kl. 20:37). **Muligt fund (ikke rettet):** Gemini skrev selv, at stoppet kom "to gange i træk (ser ud til at `stop_hook_active` / `continuationActive` … ikke blev sat på 2. stop)". `faerdig.js` skal højst stoppe én gang pr. stop. Ejeren så ikke selv efter, om der kom én eller to beskeder, så det er ikke bekræftet.
- **3. "Allow once" ved `allow`: ingen knap set, men ikke helt sikkert.** `git log -- scripts/startkit/vagt.js | Select -Last 3` kørte med det samme. Ejeren svarede først "jeg ved ikke", og derefter: "Jeg skrev det, du skrev, og det var det, den skrev. Ja, der var intet andet." Om der kom en knap, da `bevis.js` kørte i trin C, er ikke set.

## Næste skridt
- Prøv hele forløbet i en rigtig chat i et testprojekt (`docs/afproevning-fundament.md`).
- Ny chat (Opus): stopper færdig-tjekket i Antigravity to gange i træk? Find ud af, hvad Antigravity sender ved andet stop (log stdin i `faerdig.js` i testprojektet). Prøv også vagtens afvisning af `.env` med en besked, der får Gemini til faktisk at prøve.
- Ejeren sætter version og udgiver. Sprog-sporet (`confident-jones-ecb9ed`) kan komme bagefter.
- `interview.md` (8 runder) og `research.md` bruges nu kun af projekttrinnet; overvej senere, om de skal kortes.
- Hvis ejeren vil have en lås for modelvalg: prøv hook'en ved modelskift igen i en ny chat (`docs/modelvalg-som-laas.md`).

## Åbne problemer
- Loop-stop, små fund (ikke rettet): to handlinger på samme tid kan give to stop for én fejl eller en tabt optælling (`loopstop.js`, uden lås); tællerens filer i systemets midlertidige mappe slettes aldrig.
- Nøgletjekket før commit er stadig langsomt, når en commit med mange filer faktisk indeholder en nøgle. Ikke afprøvet på Mac.
- Med vagten i kun-registrér kan AI'en ændre hook-filer og kittets scripts uden at blive stoppet; beskyttelsen er ejerens gennemgang af pull requests. Se `docs/hooks-paa-kittet-selv.md`.
- Hooks i worktrees peger på hovedmappens scripts (fast sti i `.claude/settings.local.json`), ikke worktreens. En ændring i vagten eller færdig-tjekket på en gren virker altså først i chats, når den er i hovedmappen.
- Modelvalg-reglen er en tekstregel og ikke afprøvet i en rigtig chat; hook'en ved modelskift blev ikke kaldt i skrivebordsappen (2.1.321).
- `tjek-opsaetning.js` viser "Antigravity kalder vagten ✅" også efter et manuelt kald af `vagt.js`.
