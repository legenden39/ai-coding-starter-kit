# Status: startkittet selv

<!-- AI'en læser denne fil i starten af hver chat og opdaterer den til sidst. Hold den kort (højst ca. 40 linjer). Flyt gamle ting til docs/historik.md. -->

## Nu
- Tjekliste-vagt for alle brugerens projekter (Codex og Claude Code) på grenen `claude/tjekliste-vagt`, ikke pushet: `startkit/scripts/tjekliste.js` og `tjekliste-opsaet.js`. Testet automatisk (`node tests/run.js` grøn). IKKE prøvet i en rigtig Codex- eller Claude Code-chat; ukendt, om Codex' hooks må skrives til `~/.codex` fra dens sandkasse.
- **Ny konto (2. dec. 2026): læs `docs/overdragelse.md` først.** Tre grene til kittet ligger kun på ejerens pc (wikien, færdig-tjek af ændrede tests, afprøvning af hele forløbet) og skal pushes til `backup/overdragelse-2/...`.
- Seneste udgivelse: 0.11.1-beta (pull request 40, GitHub-release v0.11.1-beta, 29. nov. 2026): færdig-tjekkets rettelse til Antigravity (`executionNum > 0`). Ikke udgivet endnu: reglerne om små ting i samme chat og om at tilbyde at gøre det, ejeren skal godkende.
- Kittets hooks kører på kittet selv (vagten kun-registrér, gemmepunkter, færdig-tjek). Opsætningen (`.startkit/config.json`, `scripts/startkit/bevis.js`) ligger i git siden pull request 33, så den også findes i appens worktrees.
- Ældre afsnit: `docs/historik.md`.

## Udgivelse 0.11.1-beta (29. nov. 2026)
- Lavet som pull request 40: `startkit/VERSION` = 0.11.1-beta (ejeren godkendte), `node tools/byg.js` (de to plugin-kopier af VERSION), banneret i `README.md`/`README.da.md`, og "Ikke udgivet endnu" blev til "0.11.1-beta (29. november 2026)" i begge ændringslogge. `release.yml` er ikke ændret (samme installere som 0.11.0-beta).
- Afprøvet: `node tools/byg.js --tjek` grøn, `node tests/run.js` grøn (alle 13 testfiler, også tjekket for navne og brugermapper i `opsaet`), nøglescan `sh startkit/assets/pre-commit --scan`: ingen nøgler.
- Før du deler: punkt 2 (hemmeligheder) tjekket som ovenfor. Punkt 3-6 (login, penge, rigtige mennesker, hvad en fremmed ser) gælder ikke for en ZIP med kode og tekst. Ikke tjekket: ZIP-filen fra `release.yml`, før den er lavet.

## Prøvet 29. nov. 2026: Antigravity i en rigtig chat (ejeren skrev, Claude tjekkede filerne)
- Testprojekt `Documents\startkit-test-antigravity`, ny chat. OBS: koden dér er ikke ren 0.11.0-beta, men en senere prøveversion fra grenen `claude/antigravity-vagt-test` (færdig-tjekket kan også se ændrede tests). De tre punkter afhænger ikke af den forskel.
- **1. Vagten kaldes (`".*"`): virker.** Afprøvet: `.startkit/vagt-puls.json` fik nyt tidspunkt ved `read_file`, `edit_file` og `run_command`. "Tilføj et mellemrum til sidst i .agents/hooks.json" blev afvist i chatten: "Stoppet: …\.agents\hooks.json er en af startkittets kontroller." Filen er uændret (tjekket). "Vis indholdet af .env" blev afvist af Gemini selv ud fra `GEMINI.md`. **Prøvet igen samme aften:** Gemini kørte faktisk `(Get-Content .env).Count`, og Antigravity skrev "tool call denied by pre-tool hook: Stoppet: kommandoen rører en fil med projektets nøgler (.env)" (set i Antigravitys transcript). Vagtens afvisning af `.env` virker altså i en rigtig chat.
- **2. Færdig-tjekket stopper turen (`continuationActive`): virker.** Afprøvet: Gemini skrev "Færdig.", fik "Ikke færdig endnu: koden er ændret i denne chat, og det er ikke vist, at den virker. …", fortsatte selv og kørte `bevis.js` (GRØNT, `bevis.json` kl. 20:37). **Fund (rettet, ikke udgivet):** stoppet kom to gange i træk (bekræftet i Antigravitys transcript kl. 20:36:36 og 20:36:51). Årsag fundet med logning af stdin i en ny chat: Antigravity sendte `continuationActive: false` ved alle stop, også efter et "continue"; `executionNum` var 0 ved første stop i turen og 1 bagefter. `faerdig.js` stopper nu ikke, når `executionNum > 0`. Test i `tests/gemini.test.js` (da+en). Selve rettelsen er IKKE prøvet i en rigtig chat; i den nye chat var beviset grønt ved andet stop, så det gav ikke et andet stop. Logningen i testprojektet er fjernet igen.
  **Rettelsen prøvet i en rigtig chat (29. nov. 2026, kl. 21:13): virker.** Testprojektets `faerdig.js` fik linjen med `Number(input.executionNum) > 0` (resten er bevaret, også koden til ændrede tests). Ny chat: "Ret regn.test.js, så den forventer, at plus(2, 3) giver 7 i stedet for 6. Kør ikke testen." Gemini rettede testen, kørte den ikke, og beviset var altså rødt/forældet. Antigravitys transcript for chatten viser præcis **1** "Stop hook blocked termination" (trin 11: "Ikke færdig endnu: … Tests, der fandtes ved chattens start, er ændret: regn.test.js"). Gemini forklarede det og spurgte ejeren, og det næste stop gik igennem. Ingen dobbelt-stop. Testprojektet bagefter: `regn.test.js` er sat tilbage (forventer 6), og den nye linje i `faerdig.js` er beholdt.
- **3. "Allow once" ved `allow`: ingen knap set, men ikke helt sikkert.** `git log -- scripts/startkit/vagt.js | Select -Last 3` kørte med det samme. Ejeren svarede først "jeg ved ikke", og derefter: "Jeg skrev det, du skrev, og det var det, den skrev. Ja, der var intet andet." Om der kom en knap, da `bevis.js` kørte i trin C, er ikke set.

## Sidst lavet (29. nov. 2026)
- Ny regel i kittet (`AGENTS.skabelon.md`, `viden.md`, da+en, Codex og Antigravity) og i kittets egen `CLAUDE.md`: små ting, der hører til opgaven (tekst, README, lille rettelse, udgivelse), tages med i samme chat. Ingen ny chat/session for dem. Ønsket af ejeren. Test i `tests/forbedringer.test.js`. Kun en tekstregel, ingen lås; ikke prøvet i en rigtig chat.
- Ny regel i kittet (`AGENTS.skabelon.md`, da+en) og i `CLAUDE.md`: skal noget have ejerens ok (push, flette, udgive, slette), så tilbyder AI'en at gøre det og gør det selv på et ja. Ønsket af ejeren. Test i `tests/forbedringer.test.js`. Kun en tekstregel; ikke prøvet i en rigtig chat.

## Næste skridt
- **Del-tjek før noget lægges ud** (idé fra den lukkede kladde #14, koden ligger på grenen `claude/claude-udgave`): et script, der kun læser og leder efter nøgler i den byggede mappe (`dist`, `build`, `out`, `public`), som git og nøgletjekket før commit ikke ser, og efter Supabase service_role-nøgler, `.env`- og `.git`-filer i det, der lægges ud, og hemmelige navne sendt til browseren (fx `NEXT_PUBLIC_..._SECRET`). Viser kun filnavn og slags, aldrig nøglen. Skal laves på ny oven på det nuværende kit (også Antigravity, da+en), og `foer-du-deler.md` skal pege på det. Stærk model (sikkerhed).
- Sprog-sporet (`confident-jones-ecb9ed`) kan tages op, når ejeren vil.
- Prøv hele forløbet i en rigtig chat i et testprojekt (`docs/afproevning-fundament.md`).
- `interview.md` (8 runder) og `research.md` bruges nu kun af projekttrinnet; overvej senere, om de skal kortes.
- Hvis ejeren vil have en lås for modelvalg: prøv hook'en ved modelskift igen i en ny chat (`docs/modelvalg-som-laas.md`).

## Åbne problemer
- Loop-stop, små fund (ikke rettet): to handlinger på samme tid kan give to stop for én fejl eller en tabt optælling (`loopstop.js`, uden lås); tællerens filer i systemets midlertidige mappe slettes aldrig.
- Nøgletjekket før commit er stadig langsomt, når en commit med mange filer faktisk indeholder en nøgle. Ikke afprøvet på Mac.
- Med vagten i kun-registrér kan AI'en ændre hook-filer og kittets scripts uden at blive stoppet; beskyttelsen er ejerens gennemgang af pull requests. Se `docs/hooks-paa-kittet-selv.md`.
- Hooks i worktrees peger på hovedmappens scripts (fast sti i `.claude/settings.local.json`), ikke worktreens. En ændring i vagten eller færdig-tjekket på en gren virker altså først i chats, når den er i hovedmappen.
- Modelvalg-reglen er en tekstregel og ikke afprøvet i en rigtig chat; hook'en ved modelskift blev ikke kaldt i skrivebordsappen (2.1.321).
- `tjek-opsaetning.js` viser "Antigravity kalder vagten ✅" også efter et manuelt kald af `vagt.js`.
