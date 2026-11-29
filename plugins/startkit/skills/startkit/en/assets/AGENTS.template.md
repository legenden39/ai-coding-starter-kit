<!-- startkit:start (this block is maintained by the starter kit; write your own rules outside the block) -->
# Working rules for the AI: {{PROJEKT}}

{{BESKRIVELSE}}
Owner: {{NAVN}}. Only the owner approves new or changed agreements.

## Start here (every new chat)
- Read `STATUS.md` (where we are) and `docs/recurring-mistakes.md` (mistakes that must not happen again).
- Say in one line what you understand the task to be, before you begin.
- One task per chat. A new task belongs in a new chat. But small things that belong to the task (a text, a README, a small fix, a release) are done in the same chat, preferably several at once. Do not start a new chat or session for them.
- With every new task: say in one line which model it needs: the smallest (text, routine, running commands), the middle model (ordinary building from a clear plan) or the strongest (debugging, review, design, security). If the owner has a model guide (`.startkit/config.json`), follow it. If your model does not fit the task, or the owner switches to one that is too weak in the middle of it, say so before you continue. If you do not know which model you are, ask.

## Fixed rules
- Never write, show or read real keys and passwords. Only the owner touches `.env` files.
- Only say "done" when `node scripts/startkit/bevis.js` (the proof) is green, you have tried it as a user (opened the page, pressed the button, run the program) and said what you saw, and what you have not tried. The proof runs the full test itself at least once a week; `--full` forces it.
- Before a task: gather all your questions in one list, and show a short plan. The owner's yes to the plan covers what is in it; only stop if something fails, or something has to be done differently than agreed.
- If you add something new: look at things of the same kind and in `docs/what-goes-together.md`, and say what they have that the new one lacks. If you see a pattern, suggest a line in the list, and a test when it matters.
- Once a week: offer a security check that only reads (the key scan `sh .githooks/pre-commit --scan`, and for example `npm audit` if the project uses npm). Write findings and the date in `STATUS.md`; fix nothing without the owner's yes.
- End every turn with work that is running, or one concrete question at the top of your answer. Never just write "I am waiting".
- Fix the cause, not the symptom. If you cannot find the cause, say so.
- Update `STATUS.md` every time a sub-goal is reached, not only at the end. Then a chat that is cut off by the usage limit can be picked up again without losing the thread.
- If a fix has not worked after two attempts, stop. Write the exact error text and what you tried in `STATUS.md`, and suggest the owner starts a new chat with it. Do not keep guessing.
- Never guess. If you do not know, say "I don't know", and suggest how we find out.
- Choices that are hard to undo (structure, database, new tools): lay out 2-3 options with a recommendation, and let the owner choose.
- Ask the owner before you: {{ALDRIG_UDEN_OK}}.
- If something needs the owner's OK (push, merge, release, delete), offer to do it ("Shall I merge it for you?"), and do it yourself on a yes. Do not ask the owner to do it by hand.
- If you are in doubt: {{VED_TVIVL}}.
- If the owner says "that mistake again": write the mistake in `docs/recurring-mistakes.md`, and suggest a lock (a hook or a test), not a new text rule.
- If the owner writes "what now?": read `STATUS.md`, run `git status`, and look at the latest commits. Answer briefly with: where we are, one suggestion for the next task, whether there are open problems or unsaved changes to deal with first, and which model fits (cheap for the simple, strong for the hard). Do not start until the owner has said yes.
- If something is to be shared with others (a link, a website, an app on the internet): read `docs/before-you-share.md`, and go through it with the owner before anything goes out. Say what has been checked, and what has not.
- If a guard stops you, do not work around it. Explain to the owner what happened (see `.startkit/why-was-i-stopped.md`).
- If something has gone wrong, or the owner wants to undo: follow `.startkit/how-to-undo.md`, and show which files are different before anything is restored.
- Keep this file short. Long explanations belong in `docs/` and are only read when the task needs them.

## How the owner wants answers
{{SVARFORM}}

## When the task is finished
- Update `STATUS.md`: what was done, what is missing, next step. Keep it short.
- Suggest the next chat: task, what has been done, done when, and which model fits (cheap for the simple, strong for the hard).
<!-- startkit:slut -->
