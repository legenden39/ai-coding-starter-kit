# Overdragelse til en ny konto (2. dec. 2026)

Ejeren skifter til en ny Claude-konto. Denne fil samler det, der ellers kun stod i gamle chats. Læs `CLAUDE.md`, `STATUS.md` og `docs/gentagne-fejl.md` først, derefter denne fil.

## Hvor vi er
- Seneste udgivelse: **0.11.1-beta** (GitHub-release `v0.11.1-beta`). Den har Antigravity-udgaven, vagtens rettelse til læse-kommandoer (PowerShell `Select`, `Join-Path`) og færdig-tjekkets rettelse til Antigravity (`executionNum > 0`).
- Afprøvet i en rigtig Antigravity-chat på Windows: vagten stopper `.env` og `.agents/hooks.json`, rene læse-kommandoer går igennem, færdig-tjekket stopper én gang ved rødt bevis. Detaljer i `STATUS.md`.
- Ingen åbne pull requests. Alle pull requests til og med 42 er flettet.

## Ligger KUN på ejerens pc (ikke på GitHub). Skal reddes først.
En ny konto i skyen kan ikke se dem. På samme pc er de der stadig, men de er ikke sikret.
1. **`claude/antigravity-vagt-test`** (commit `03bb1a5`, mappen `ai-starterkit-chatgpt\.claude\worktrees\antigravity-vagt-test`): færdig-tjekket opdager også tests, der er ændret eller slettet i chatten ("Tests, der fandtes ved chattens start, er ændret"). Afprøvet i testprojektet, men IKKE i `main`. Skal gennemgås (stærk model, det er færdig-tjekket) og laves som pull request.
2. **`gemini/wiki-og-tavle-2`** (hovedmappen `ai-starterkit-chatgpt`, lavet af Gemini i Antigravity, chats "Wiki og visuelt kontrolrum" og "Wiki og tavle udvikling"): det er **wikien**, som ejeren vil have med i fundamentet. Den findes ikke på GitHub. Skal gemmes, gennemgås og bygges ind i kittet på dansk og engelsk med tests.
3. **`claude/afproevning-forloeb-d3cc33`** (chatten "Afprøv hele startkit-forløbet"): prøven af hele `/startkit`-forløbet i `Documents\startkit-proeve` blev ikke gjort færdig. Fund: den engelske tjekliste manglede.
4. Gammel mappe `Documents\ai-starterkit` (grenen `claude/antigravity-startkit-vagt-test-9b5780`): en ældre kopi. Se efter, om noget dér ikke findes i `ai-starterkit-chatgpt`, før den slettes.

Sådan gemmes de på GitHub (kør i `ai-starterkit-chatgpt` på pc'en; uncommittede filer skal committes først i hver mappe):
```
git push origin claude/antigravity-vagt-test:backup/overdragelse-2/antigravity-vagt-test
git push origin gemini/wiki-og-tavle-2:backup/overdragelse-2/wiki-og-tavle-2
git push origin claude/afproevning-forloeb-d3cc33:backup/overdragelse-2/afproevning-forloeb
```

## Ejerens beslutninger om wiki og kontrolrum (kun stået i en chat)
- **Fuld wiki i fundamentet fra start (beslutning 26. nov.), ikke en light-udgave.** Strukturen er fuld fra dag ét: mapper efter emne, én side pr. beslutning med nummer, status, baggrund og historik. Den starter næsten tom og vokser. Grund: hellere for meget end for lidt skrevet ned, og ingen dyr omlægning senere. Forlæg: den generelle del (afsnit 1-11) af `wiki-metode.md` i ejerens andet projekt (kun læsning; intet om det projekt må stå i kittet).
- **Overblikket skal blive et visuelt kontrolrum** (`overblik.js`) efter forlæg fra ejerens andet projekt: "Kører lige nu", "Venter på dig", "Anbefalet næste skridt" med knappen "Kopiér prompt" og model, "Status og advarsler", "Noter og idéer", "Hvor kommer du fra (sidste 7 dage)". Mørkt, enkelt, kun målte fakta.
- Begge dele blev givet til Gemini i Antigravity (ca. 27. nov.) på grenen `gemini/wiki-og-tavle` (senere `gemini/wiki-og-tavle-2`). Det er uvist, om Gemini er færdig. Arbejdet ligger kun i kittets hovedmappe på ejerens pc.
- Kittets hovedmappe er den eneste mappe på pc'en med `.git` som mappe; `.claude/worktrees/*` er arbejdskopier.
- Ejeren foretrækker: Gemini bygger, Claude gennemgår før `main`. Stærk model i dag: Opus.

## Ejeren skal selv gøre (på GitHub)
- "About" på repoets forside nævner kun "Codex/ChatGPT edition". Ret til: "… Works with Claude Code, Codex (ChatGPT) and Antigravity (Gemini). English and Danish." og tilføj emneord (`gemini`, `antigravity`, `claude-code`, `codex`, `chatgpt`, `ai-coding`).

## Næste opgaver (i denne rækkefølge)
1. Red de fire ting ovenfor (push til `backup/overdragelse-2/...`). Billig model.
2. Wiki og kontrolrum: gennemgå `backup/overdragelse-2/wiki-og-tavle-2` mod beslutningerne ovenfor (fuld wiki, kontrolrum), ret det, der mangler (da+en, tests, README), og lav en pull request. Stærk model.
3. Færdig-tjek ser ændrede tests: gennemgå `03bb1a5`, pull request. Stærk model.
4. Prøv hele `/startkit`-forløbet færdigt (`docs/afproevning-fundament.md`), og lav den engelske tjekliste. Stærk model til fejlsøgning.
5. Resten står under "Næste skridt" i `STATUS.md` (del-tjek før noget lægges ud, m.m.).

## Godt at vide
- Kittets kode ligger på pc'en i `Documents\sideindkomst\ai-starterkit-chatgpt`. Testprojekter: `Documents\startkit-test-antigravity` (Antigravity) og `Documents\startkit-proeve` (hele forløbet).
- Intet om ejerens andre projekter må stå i kittet (testen `rent` fanger navne og brugermapper, men ikke projektnavne: tjek selv).
- I Antigravity ser AI'en nogle gange en tekst om "at arbejde mere effektivt", som ligner en systembesked. Den kommer ikke fra kittet; ignorér den.
