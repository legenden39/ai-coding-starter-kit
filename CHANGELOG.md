# Changelog

English · [Dansk](CHANGELOG.da.md)

The version number is in `startkit/VERSION` and is written into your feedback file, so it is clear which edition the feedback is about.

All editions are betas. None of them has been tried in Codex by the person who made the kit.

## Not released yet

- **A checklist hook for all your projects (Codex and Claude Code):** the setup puts a hook in your user folder. After a task with changed files the AI goes through the project's `.claude/checklist.md`, writes "Used from the checklist: …" and asks whether something new belongs on the list; without a list it offers to start one. A checklist hook of your own is not touched, and you can skip it with `--no-checklist`. New `tests/tjekliste.test.js`. Tested automatically; not tried in a real chat.
- **Offer to do what the owner must approve:** the rules file (`AGENTS.md`) now says that the AI offers to push, merge, release or delete ("Shall I merge it for you?") and does it itself on a yes, instead of asking the owner to do it by hand. New test in `tests/forbedringer.test.js` in both languages.
- **Small things in the same chat:** the rules file (`AGENTS.md`) and `knowledge.md` (Codex and Antigravity) now say that small things that belong to the task (a text, a README, a small fix, a release) are done in the same chat, preferably several at once. The AI does not start a new chat or session for them. "One task per chat" still applies to new tasks. New test in `tests/forbedringer.test.js` in both languages.

## 0.11.1-beta (November 29, 2026)

A bug fix for the done-check in Antigravity. Nothing new besides that.

- **The done-check in Antigravity stops at most once per turn:** in a real Antigravity chat (Nov 29, 2026) it stopped twice in a row, because Antigravity sent `continuationActive: false` even on the stop after a "continue". What showed the second stop was `executionNum` (0 on the first stop of a turn, 1 after). The done-check now lets the AI stop when `executionNum` is greater than 0. Without the fix, the chat could keep being stopped for as long as the proof was not green. New test in `tests/gemini.test.js` in both languages. The fix has been tried in a real Antigravity chat (Nov 29, 2026) with a test that was changed and not run: Antigravity's transcript shows exactly one stop, and the next stop went through.
- **Tried in a real Antigravity chat (Nov 29, 2026, Windows):** three things that were unknown in 0.11.0-beta. The guard is called with the matcher `".*"` (on reading, editing and commands), and it denied both a change to `.agents/hooks.json` and a command that read `.env`. The done-check stops the turn when the proof is not green. Whether `allow` removes "Allow once" is not certain: no button came up for one command, but that was seen only once. The test used a slightly later trial version than 0.11.0-beta; the difference does not touch these three things. The whole `/startkit` flow in Antigravity has still not been run through.

## 0.11.0-beta (November 27, 2026)

An edition for Antigravity (Gemini), a guard that looks at the arguments instead of the tool names, and fewer needless stops on plain read commands.

- **The guard no longer asks on plain read commands (PowerShell Select, Join-Path and others):** before, e.g. `git log -- <kit file> | Select -Last 3` was stopped, because `Select` and `Join-Path` were missing from the list of read words. At the same time two holes are closed: commands inside PowerShell's `( ... )` and inside `"$( ... )"` are now checked too, so e.g. `Get-Content (Remove-Item <kit file>)` is stopped. `.env` is still always stopped.
- **Edition for Antigravity (Gemini):** full edition in English and Danish with the rules file `GEMINI.md`, skill folder `~/.gemini/config/skills/startkit` (`/startkit`), hooks in `.agents/hooks.json` (`SessionStart`, `PreToolUse`, `PostToolUse` for loop stop, and `Stop`), builder (`tools/byg-gemini.js` → `startkit/gemini/`), installers (`install-gemini-english.cmd`, `installer-gemini.cmd`, `install.ps1 -Vaerktoej gemini`), and automated tests in both languages (`tests/gemini.test.js`). That Antigravity actually invokes `.agents/hooks.json` (`PreToolUse`) has been verified on Windows; the whole flow has not yet been run through by a human in Antigravity.
- **Small fixes from review:** `opsaet.js` now uses the chosen tool's name instead of hardcoded "Codex"; the Claude Code `SKILL.md` now lists all four hooks in `/hooks`; `why-was-i-stopped.md` / `hvorfor-blev-jeg-stoppet.md` now also explain the loop stop; `tjek-opsaetning.js` now checks `statuslinje.js`, `what-goes-together.md` and `before-you-share.md`; small Danish/English fixes in README; `tests/noeglescan.test.js` now passes on Windows even when Git's `usr\bin` is not on `PATH`.
- **The guard in Antigravity looks at the arguments, not just the name:** Antigravity's tool names are not documented in one place, so the guard is now called before every tool (`matcher: ".*"`) and checks every path and all content, whatever the tool is called. Before, e.g. `write_to_file` on `.agents/hooks.json` and `view_file` on `.env` got through. The loop stop likewise stops everything that does not look like reading.
- **Codex keeps the `/hooks` guidance:** setup again tells Codex users that the hooks must be approved with `/hooks`. Antigravity has its own text.
- **Neutral example in `what-goes-together.md`:** the example now uses a website (home, about, contact) in both languages.
- **Not tried in this edition:** the test on Windows on Nov 27 (see `STATUS.md`, Danish) showed that `installer-gemini.cmd` works, and that the guard and the done-check answer correctly when called directly with Antigravity's JSON. But nothing has been seen in a real Antigravity chat yet. So it is unknown whether Antigravity calls the hooks with the matcher `".*"`, whether `continuationActive` works, and whether `allow` removes "Allow once". Also unknown: the whole `/startkit` flow in Antigravity, `install.ps1` on Mac/Linux, and the read-command fix to the guard in a real chat. Known bug: `tjek-opsaetning.js` shows "Antigravity calls the guard ✅" (in Danish: "Antigravity kalder vagten ✅") even after `vagt.js` was called by hand.

## 0.10.0-beta (November 2026)

The kit builds only the foundation (six short questions instead of the long interview), a short and visual README, loop stop and five improvements from a real project.

- **Status line, write block and security check:** in Claude Code a status line now shows how much of the chat has been used, and says at 70 % that it is time for a new chat (`scripts/startkit/statuslinje.js`); the documentation describes the status line in the terminal, not in the desktop app. The setup sets `permissions.blockWritesOutsideWorkingDirectories`, so the AI does not write files outside the project folder (Claude Code only). A status line or a choice the person made themselves is kept. The rules file offers a weekly security check that only reads, and the project steps suggest forbidding direct deploys. Both languages, tests in `forbedringer`. Not tried in a real chat.

- **Does the new thing fit with the rest?** New file in the project: `docs/what-goes-together.md`, a list of things that belong together ("a new page for a place also needs a walkthrough and a menu item"). The rules file and the done-check ask the AI to look at things of the same kind, say what the new one lacks, and suggest new lines and a test when it matters. Locks in the list are checked by the proof as in the mistake list. Both languages, tests in `forbedringer`. The idea comes from a real project where a new page did not get the walkthrough the other pages had.

- **The locks in the mistake list are checked:** if there is a path in backticks under "Locked by" in `docs/recurring-mistakes.md`, the proof turns red if the file disappears, and says which one. An item locked by "text rule" or "no" is not checked. The list now also says that the AI asks whether an item can be removed when it has not happened for several months. Both languages, tests in `forbedringer`.

- **One combined yes, no standstill, try it as a user:** the rules file now says that the AI gathers its questions in one list and shows a plan that the owner's yes covers; that every turn ends with work that is running, or one question at the top; and that "done" also requires it to have been tried as a user. The done-check asks for the same when it stops the AI. Both languages, new test `forbedringer`. Only text and a message: whether the AI follows it has not been tried.

- **Full test once a week:** `.startkit/config.json` can have a slow full test under `full_checks`. The proof runs the quick checks every time and the full test only when it was last green more than 7 days ago (`full_every_days`), or with `--full`. The time is saved in `.startkit/fuld-tjek.json` (kept out of git). The proof always says why the full test ran or did not. New test `fuldtest` in Danish and English. The idea comes from a real project where the whole test suite took half an hour per change.

- **New, shorter README:** the top now holds only the essentials: a drawing of the flow, a table of what you get (without and with the kit), and three steps to get started. Everything else (caveats, step by step, safety, glossary, what has been tried) is unchanged further down, folded away. Both languages. The plugin route is still only tried on Linux.

- **The kit builds only the foundation:** the run was too big, because it also interviewed about the project itself, researched solutions and built a tailored layer, and the user lost track of where they were. The run is now: introduction, computer check, key scan, a small interview (six questions about how the AI should behave), the foundation (rules, guard, done-check, key check, save points, mistakes list), a try-out of the safety net, and a wrap-up (overview, first commit, backup, feedback). The choice between a short and a full path is gone, and the phases are renumbered 1-6. The thorough interview, mapping, research and plan, and the tailored layer now live in a separate, optional project step (`en/references/project-steps.md`), taken afterwards in a new chat. `short-path.md` is now `small-interview.md`. Kit rule 12: stay with the foundation. The introduction, progress template, README, teaching files and messages are updated, and the tests follow the new run. The new run has not been taken through a real chat.

- **Loop stop (step 1 of "one command"):** if the same command fails the same way twice in one chat, the guard denies the next action once with what, why and what now; the third time it stops again, pointing to the list of repeated mistakes and a new chat. Failures are counted by a new `fejl.js` (hook on failed commands) and `loopstop.js`; numbers, times and paths (also with spaces) are stripped before failures are compared. Only a fingerprint, a count and a short excerpt are stored; passwords in addresses (`https://user:password@...`) and after `password=`, `token:` and the like are hidden in the excerpt. Claude Code only; Codex has no failure event, so there it is only a rule. Tested in Danish and English (`loopstop`, `laesning`). Not tried in a real chat.

- **The guard can run in record-only mode:** if `.startkit/config.json` has `"guard": "record-only"` (or `"vagt": "kun-registrer"`), the guard still takes the restore point and remembers the chat's start (the done-check needs it), but denies nothing. This is for the kit's own source repo, where the guard's own files are what is being built. Ordinary projects are unchanged: the AI cannot flip the switch, because the settings file is protected, and an unknown value or a broken file gives the strict guard. New script `tools/hooks-lokalt.js` sets it up locally without a copy of the kit's scripts. Tested with the Danish and the English value. The choice and what is not covered are in `docs/hooks-paa-kittet-selv.md` (Danish). Not tried in a real chat in the desktop app, nor on Mac or Linux.

## 0.9.0-beta (November 2026)

Model choice with every task, a fast key scan and a more precise README.

- **README:** the section "Who is behind this, and what can you expect?" is more precise: the kit is made by one person, who is new to tech themselves, together with AI; issues are read, but a reply is not promised; and GitHub also counts visits to the page, not only downloads (numbers only, no names).

- **The key scan is fast in large projects:** the scan and the key check before a commit started the small search program `grep` about 14 times per file. On Windows each program start costs about 50-70 ms, so a project with 222 files took over two minutes and looked like it was hanging. Now the files that hit a pattern are found first with a few calls, and only those files get the thorough check. Measured on the same folder and the same machine: from 2 min 24 s to about 1 s. The patterns and the messages are the same. New test that counts program starts instead of time. Still slow: a commit with many files where there really is a key, because then all the files are gone through to find where. Tried on Windows and Linux, not on Mac.

- **Model choice with every task:** one new line in the rules. With every new task the AI says which model it needs: the smallest (text, routine, running commands), the middle model (ordinary building from a clear plan) or the strongest (debugging, review, design, security). These are the same three steps as in section 5 of the knowledge note, and if you have a model guide, the AI follows it. It speaks up if the model does not fit, or you switch to one that is too weak in the middle of the task. Before, the model choice was only in "what now?" and in the suggestion for the next chat. It is a text rule, not a lock: it can be forgotten in a long chat, and it has not been tried in a real chat.

## 0.8.0-beta (November 2026)

Explain habit as an option, and honest information in the README.

- **Explain habit (optional):** new section 16 in the knowledge note and a yes/no offer in the wrap-up, so a person can choose to learn along the way. In Claude Code it points to the built-in answer styles `/output-style Explanatory` and `/output-style Learning` and to how to turn them off again (read in Anthropic's documentation, not tried in a real chat). In Codex it is a habit (ask for an explanation and for "why"), because nothing equivalent was found. If the person already said yes to explanations in the interview, they are not asked again. The basis is one small experiment on developers, where the link was only seen in groups of a few people, so the section says it is a hint, not proof, and that the experiment does not show the explanations were the cause.
- **README:** new section "Who is behind this, and what can you expect?": the kit is not affiliated with OpenAI or Anthropic, it is free and comes with no guarantee, help covers the kit and not your project, and the kit has no telemetry.
- **Maintenance:** the GitHub actions are updated to Node 24, so the Node 20 warning is gone.

## 0.7.0-beta (November 2026)

Undo help with save points, and the status file loads by itself in Claude Code.

- **Save points:** at the start of every chat the kit automatically takes a snapshot of all the files in the project, including those that were never saved in git. It touches neither your files, your branch nor your history, and it stays on your own computer. Files in `.gitignore` (for example `.env` with your keys) are never included. The 30 newest are kept. Applies to both Codex and Claude Code.
- **Undo:** `node scripts/startkit/fortryd.js` shows the save points. `--show 1` shows which files are different now, and `--restore 1` restores them (or only one file). Before anything is restored, what is there now is saved, so an undo can be undone too. Nothing is deleted.
- **A page about going back:** the setup writes `.startkit/how-to-undo.md` (Danish: `.startkit/saadan-fortryder-du.md`) with the four ways: undo in the tool itself, save points, git and the copy on GitHub. One new line in the rules points to it.
- **The status file at the start of the chat (Claude Code):** `STATUS.md` and the list of recurring mistakes are now loaded automatically when a chat begins, continues or is compacted. In Codex the AI still reads them because the rules say so; the automatic way is not confirmed there.
- The overview page shows the latest save point.
- Fixed: the guard refused a combined command that only read and printed text (`echo`), as if it changed the kit's controls. Found in the trial in Claude Code.
- If you set the kit up with an older version, run the setup again in the project to get the new parts.
- Tried in Claude Code 2.1.322 on Linux: the status file was loaded without tools, and Claude itself found the save point and restored a broken file by following the page.
- Not tried: save points and undo on Windows beyond the automatic tests, save points in a real Codex, and the `/rewind` part of the page.

## 0.6.0-beta (November 2026)

The guard now stops deletion, not just two git commands.

- **Fixed a gap:** until now the guard only stopped `git reset --hard` and `git clean`. Ordinary deletion went through, and the README promised more. `rm -rf ~/`, `rm -rf src`, `rmdir /s /q src`, `del /s /q *.*`, `Remove-Item -Recurse -Force` on a folder, and `git checkout .` all passed.
- **Now stopped:** deletion outside the project folder or in your home folder; "everything" in a folder; whole folders with contents; paths with a variable in them (an empty variable can turn `"$DIR/"` into `/`); `find ... -delete` without a `-name` filter; and the git commands that throw away unsaved changes (`git checkout .`, `git restore .`, `git checkout -f`, `git switch -f`, `git stash drop`, `git branch -D`).
- **Still allowed:** single files in the project, folders that can be recreated (`node_modules`, `dist`, `build`, `.next`, `coverage` and the like), `find ... -name ... -delete`, `git checkout -- one-file`, `git restore --staged`, and `git branch -d`.
- The message says what is wrong and that the owner can run the command themselves. Both languages and both editions (Codex and Claude Code).
- Honest limit: the guard reads the text of the command. Deleting through a script, or through `node -e` and the like, it cannot see.
- **Loop breaker:** one new line in the rules the kit writes (`AGENTS.md` or `CLAUDE.md`): if a fix has not worked after two attempts, the AI stops, writes the exact error text and what it tried in `STATUS.md`, and suggests a new chat. Debugging in circles is the most common complaint from beginners. Projects set up earlier get the line when the setup is run again.
- **When the usage limit hits mid-change:** a new point 15 in the kit's knowledge notes with a short recipe (wait, read `STATUS.md`, check `git status` and run the proof, and `git stash` if it is broken), and one new line in the rules: update `STATUS.md` at every sub-goal, not only at the end.
- **Before you share (draft):** the setup now writes `docs/before-you-share.md` (Danish: `docs/foer-du-deler.md`), a short checklist the AI goes through with the owner before a link, a website or an app goes out: three questions first, then secrets in browser code, login and open databases, what can cost money, real people's information, and what a stranger sees. The AI answers in three lists (checked, needs fixing, not checked) and never says "it is safe". One new line in the rules points to the file. Projects set up earlier get it when the setup is run again.
- This is a first draft. It is built from the research report and general knowledge, not from beginners using it. It is a checklist, not a security review, and it does not replace a professional when there is money, health, children or many users.
- **"What now?":** one new line in the rules. If the owner writes "what now?" in a chat, the AI reads `STATUS.md`, runs `git status`, looks at the latest commits, and answers briefly: where we are, one suggestion for the next task, whether open problems or unsaved changes come first, and which model fits. It does not start until the owner says yes. It is a rule, not a command, so it works the same in Codex and Claude Code, and a rule can be forgotten (see point 1 in the knowledge notes).
- Corrected the README: Linux is tested automatically at GitHub, Mac is not tried.
- Found by reading the earlier research report; not tried in Claude Code or Codex on a real computer, only in the automatic tests, which now cover more than 230 cases for the guard.

## 0.5.0-beta (November 2026)

A self-test of the guard, an extra layer for secret files, and installation as a plugin in Claude Code.

- **Self-test:** the guard notes every time the AI tool calls it (only the time and the tool's name, never what the AI was doing). The check of the setup and the overview page show it. If the guard is not being called, you can now see it. Before, that happened without a message. Applies to both Codex and Claude Code.
- **Extra layer in Claude Code:** the setup writes Claude Code's own deny rules for `.env` files in `.claude/settings.local.json`. They stop reading of the files even if a hook one day is not run. Your own rules in the file are kept.
- **Plugin for Claude Code:** the kit can be installed with two commands inside Claude Code (`/plugin marketplace add legenden39/ai-coding-starter-kit` and `/plugin install startkit@ai-coding-starter-kit`), without the ZIP file. The double-click installation works as before. The plugin folders are made from the source (`node tools/byg-plugin.js`), and a test stops if they drift apart.
- If you set the kit up with an older version, run the setup again in the project to get the self-test and the deny rules.
- Tried in Claude Code 2.1.322 on Linux: the self-test, the deny rules, and plugin installation from a local copy of the repository.
- Tried after the release, in Claude Code 2.1.322 on Linux: plugin installation straight from GitHub, in both languages.
- Tested automatically after the release: plugin installation in the real Claude Code at GitHub, on Windows and Linux (`node tests/plugin-installation.js`).
- Not tried: the self-test and the deny rules in Claude Code on Windows, and `/startkit` from the plugin on Windows.

## 0.4.0-beta (November 2026)

The kit is now available for Claude Code too.

- **Edition for Claude Code:** double-click `install-claude-english.cmd` (English) or `installer-claude.cmd` (Danish). The kit goes into `.claude\skills`, is started with `/startkit`, and sets up `CLAUDE.md` and `.claude/settings.local.json` instead of `AGENTS.md` and `.codex/hooks.json`. `install-english.cmd` and `installer.cmd` still give the edition for Codex, and it is unchanged.
- The two editions share the same programs and the same rules, so a fix applies to both. The guides for Claude Code are made from those for Codex (`node tools/byg-claude.js`), and a test stops if they drift apart.
- In Claude Code the guard is also called when the AI wants to read a file with its own tool, so a `.env` file cannot be read around it.
- The guard now also protects Claude Code's settings (`.claude/settings.json` and `.claude/settings.local.json`), in both editions. In the edition for Claude Code the length lock covers `CLAUDE.md` instead of `AGENTS.md`.
- Tried in Claude Code 2.1.322 in a terminal on Linux: the guard stops `git commit --no-verify`, writing and reading of `.env`, the done-check requires proof, and `/startkit` begins with the introduction.
- Not tried: the edition for Claude Code on Windows and in the Claude app, double-clicking the two new installation files, and the whole flow with a real person.

## 0.3.0-beta (November 2026)

The kit is now available in English too.

- **English edition:** double-click `install-english.cmd`. The interview, the guides, the rules in `AGENTS.md`, the templates and all messages from the programs are in English. `installer.cmd` still gives the Danish edition, and it is unchanged.
- The two editions share the same programs and the same rules, so a fix applies to both. Only the text is different.
- In the English edition, three files in the project have different names: `docs/recurring-mistakes.md`, `.startkit/why-was-i-stopped.md` and `overview.cmd`. The programs in `scripts/startkit/` have kept their Danish names.
- The programs also understand English flags: `--dry-run`, `--history`, `--5h`, `--week` and `--open`.
- Fixed: on Mac and Linux the key check before commit did not run, because the file was not marked as executable.
- The tests now run automatically on Windows and Linux at GitHub every time something changes.
- The kit is now published as a ZIP file under Releases, and the README links straight to it. GitHub counts the downloads; the kit itself still sends nothing.
- A section about supporting the work at the bottom of the README, and a Sponsor button on GitHub.
- The English edition and both installations are tested automatically (the installation on Windows at GitHub), but the English edition has not been tried in Codex, and nobody has double-clicked `install-english.cmd` on a real computer.

## 0.2.0-beta (November 2026)

First edition for more testers and for teaching.

- **Installation with a double-click:** `installer.cmd`. It says what will happen, and asks for a yes, before anything is copied.
- **Shortcut to the overview:** `overblik.cmd` in your project opens the overview page in the browser with a double-click.
- **Feedback built in:** the kit makes notes along the way when something is unclear, asks five short questions at the end and collects it in `.startkit/feedback.md`. It never sends anything itself.
- **Short or full path:** you choose yourself after the introduction.
- **Help from A to Z:** Git, name and email in git, Node, Superpowers and a private backup on GitHub.
- **The overview is always shown,** and the kit suggests improvements itself based on your answers.
- `.codex/hooks.json` is kept out of git, because the path in it contains your user name on the computer.
- README rewritten for beginners, in Danish and English, with a glossary.
- Guide for teaching: `TEACHING.md` (Danish: `UNDERVISNING.md`).
- Template for feedback as an issue on GitHub.

## 0.1.0-beta (November 2026)

First edition: introduction, interview about 8 topics, research and plan, the fixed foundation (rules, guard, done-check, key check, status file) and the overview page.
