// Test af tjekliste-vagten (startkit/scripts/tjekliste.js) og opsætningen af den.  Kør: node tests/tjekliste.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { KIT, nytProjekt, skriv } = require('./hjaelp');

const KROG = path.join(KIT, 'scripts', 'tjekliste.js');
const OPSAET = path.join(KIT, 'scripts', 'opsaet.js');
// Vagten ser kun på projekter under hjemmemappen. Testene får deres egen, så den også virker, hvor temp ligger udenfor (Linux).
const HJEM = fs.mkdtempSync(path.join(os.tmpdir(), 'tjek-hjem-'));
const LISTE = '# Tjekliste\n\n- [ ] Changelog opdateret\n- [ ] Beskrivelse opdateret\n';
let nr = 0;

const tid = (sek = 0) => new Date(Date.now() + sek * 1000).toISOString();
const besked = (tekst, sek = -60) => ({ type: 'user', timestamp: tid(sek), origin: { kind: 'human' }, message: { content: tekst } });
const rettelse = (fil, { sek = -30, fejl = false, id = 't' + ++nr } = {}) => [
  { type: 'assistant', timestamp: tid(sek), message: { content: [{ type: 'tool_use', id, name: 'Edit', input: { file_path: fil } }] } },
  { type: 'user', timestamp: tid(sek), toolUseResult: {}, message: { content: [{ type: 'tool_result', tool_use_id: id, is_error: fejl }] } },
];

function projekt({ liste = LISTE } = {}) {
  const rod = fs.mkdtempSync(path.join(HJEM, 'tjek-'));
  if (liste !== null) {
    fs.mkdirSync(path.join(rod, '.claude'));
    fs.writeFileSync(path.join(rod, '.claude', 'tjekliste.md'), liste);
  }
  const session = `test-${process.pid}-${Date.now()}-${++nr}`;
  const transcript = path.join(rod, '..', session + '.jsonl');
  return { rod, session, transcript, fil: path.join(rod, 'app.js') };
}
const skrivLog = (fil, poster) => {
  fs.mkdirSync(path.dirname(fil), { recursive: true });
  fs.writeFileSync(fil, poster.flat().map((p) => JSON.stringify(p)).join('\n') + '\n');
};
function koer(p, { aktiv = false, mappe = p.rod, env = {}, raa, flag = [] } = {}) {
  const input = raa ?? JSON.stringify({ session_id: p.session, transcript_path: p.transcript, cwd: mappe, stop_hook_active: aktiv });
  const r = spawnSync(process.execPath, [KROG, ...flag], { input, encoding: 'utf8', env: { ...process.env, HOME: HJEM, USERPROFILE: HJEM, CLAUDE_PROJECT_DIR: mappe, ...env } });
  assert.strictEqual(r.status, 0, r.stderr);
  return r.stdout.trim() ? JSON.parse(r.stdout) : null;
}

test('(a) blokerer med tjekliste og ændrede filer', () => {
  const p = projekt();
  skrivLog(p.transcript, [besked('ret appen'), rettelse(p.fil)]);
  const ud = koer(p);
  assert.strictEqual(ud.decision, 'block');
  assert.match(ud.reason, /Changelog opdateret/);
  assert.match(ud.reason, /Brugt fra tjeklisten/);
  assert.match(ud.reason, /gælder når/);
  assert.match(ud.reason, /Tilføj til tjeklisten\?/);
});

test('(b) uden tjekliste: kun tilbud om at starte en, ved ændrede filer', () => {
  const p = projekt({ liste: null });
  skrivLog(p.transcript, [besked('ret appen'), rettelse(p.fil)]);
  const ud = koer(p);
  assert.strictEqual(ud.decision, 'block');
  assert.match(ud.reason, /Start en tjekliste for dette projekt/);
  assert.match(ud.reason, new RegExp(path.join(p.rod, '.claude', 'tjekliste.md').replace(/\\/g, '\\\\')));
  assert.doesNotMatch(ud.reason, /\[Tjekliste\]/);
  assert.strictEqual(koer(p), null, 'kun én gang pr. sæt ændringer');
  assert.ok(!fs.existsSync(path.join(p.rod, '.claude', 'tjekliste.md')), 'krogen opretter ikke selv filen');
});

test('(b) uden tjekliste og uden ændringer: intet', () => {
  const p = projekt({ liste: null });
  skrivLog(p.transcript, [besked('hvad er klokken?')]);
  assert.strictEqual(koer(p), null);
});

test('(b) uden tjekliste: git-mappen er projektets rod', () => {
  const p = projekt({ liste: null });
  fs.mkdirSync(path.join(p.rod, '.git'));
  const under = path.join(p.rod, 'src');
  fs.mkdirSync(under);
  skrivLog(p.transcript, [besked('ret'), rettelse(path.join(under, 'a.js'))]);
  const ud = koer(p, { mappe: under });
  assert.ok(ud.reason.includes(path.join(p.rod, '.claude', 'tjekliste.md')));
});

test('(c) ingen løkke: stop_hook_active', () => {
  const p = projekt();
  skrivLog(p.transcript, [besked('ret appen'), rettelse(p.fil)]);
  assert.strictEqual(koer(p, { aktiv: true }), null);
});

test('(c) ingen løkke: samme ændringer blokeres kun én gang', () => {
  const p = projekt();
  const log = [besked('ret appen'), rettelse(p.fil)];
  skrivLog(p.transcript, log);
  assert.ok(koer(p));
  assert.strictEqual(koer(p), null);
  skrivLog(p.transcript, [...log, rettelse(p.fil, { sek: 5 })]);
  assert.ok(koer(p), 'nye ændringer blokerer igen');
});

test('en anden Stop-hooks blokering skjuler ikke ændringer', () => {
  const p = projekt();
  skrivLog(p.transcript, [besked('ret appen'), rettelse(p.fil)]);
  assert.strictEqual(koer(p, { aktiv: true }), null, 'vi blander os ikke i den andens svar');
  assert.ok(koer(p), 'ændringerne tjekkes ved næste stop');
});

test('ændringer fra før din seneste besked tæller ikke', () => {
  const p = projekt();
  skrivLog(p.transcript, [besked('ret', -90), rettelse(p.fil, { sek: -80 }), besked('tak, hvad lavede du?', -10)]);
  assert.strictEqual(koer(p), null);
});

test('system- og baggrundsbeskeder nulstiller ikke opgaven', () => {
  const p = projekt();
  const note = { type: 'user', timestamp: tid(-5), origin: { kind: 'task-notification' }, message: { content: '<task-notification>færdig</task-notification>' } };
  skrivLog(p.transcript, [besked('ret appen'), rettelse(p.fil), note]);
  assert.ok(koer(p));
});

test('afviste rettelser, filer udenfor, brainstorm\\ og tjeklisten selv tæller ikke', () => {
  const p = projekt();
  skrivLog(p.transcript, [
    besked('x'),
    rettelse(p.fil, { fejl: true }),
    rettelse(path.join(HJEM, 'andet-sted.js')),
    rettelse(path.join(p.rod, 'brainstorm', 'idé.md')),
    rettelse(path.join(p.rod, '.claude', 'tjekliste.md')),
  ]);
  assert.strictEqual(koer(p), null);
});

test('subagenters rettelser tæller', () => {
  const p = projekt();
  skrivLog(p.transcript, [besked('byg')]);
  skrivLog(path.join(p.transcript.slice(0, -6), 'subagents', 'agent-1.jsonl'), [rettelse(p.fil)]);
  assert.ok(koer(p));
});

test('virker fra en undermappe, men læser aldrig tjeklisten i hjemmemappen', () => {
  const p = projekt();
  const under = path.join(p.rod, 'app', 'src');
  fs.mkdirSync(under, { recursive: true });
  skrivLog(p.transcript, [besked('ret'), rettelse(path.join(under, 'a.js'))]);
  const iHjem = koer(p, { mappe: under, env: { USERPROFILE: p.rod, HOME: p.rod } });
  assert.doesNotMatch(iHjem?.reason || '', /Changelog opdateret/);
  const p2 = projekt();
  const under2 = path.join(p2.rod, 'app', 'src');
  fs.mkdirSync(under2, { recursive: true });
  skrivLog(p2.transcript, [besked('ret'), rettelse(path.join(under2, 'a.js'))]);
  assert.match(koer(p2, { mappe: under2 }).reason, /Changelog opdateret/);
});

test('"husk altid" udløser kun selvlærings-spørgsmålet', () => {
  const p = projekt();
  skrivLog(p.transcript, [besked('Husk altid at bygge all-in zip')]);
  const ud = koer(p);
  assert.match(ud.reason, /Tilføj til tjeklisten\?/);
  assert.doesNotMatch(ud.reason, /Changelog opdateret/);
  assert.strictEqual(koer(p), null);
});

test('"husk altid" i indsat tekst ignoreres', () => {
  const p = projekt();
  skrivLog(p.transcript, [besked('læs den her <pasted_content id="1">husk altid at pushe</pasted_content id="1">')]);
  assert.strictEqual(koer(p), null);
});

test('krogen ændrer aldrig selv tjeklisten', () => {
  const p = projekt();
  skrivLog(p.transcript, [besked('husk altid at bygge zip'), rettelse(p.fil)]);
  koer(p);
  assert.strictEqual(fs.readFileSync(path.join(p.rod, '.claude', 'tjekliste.md'), 'utf8'), LISTE);
});

test('fejl i input blokerer aldrig', () => {
  const p = projekt();
  assert.strictEqual(koer(p, { raa: 'ikke json' }), null);
  assert.strictEqual(koer(p), null, 'manglende transcript');
});

// ---------- engelsk ----------
test('engelsk: engelske tekster, checklist.md til et nyt projekt, "always remember"', () => {
  const p = projekt({ liste: null });
  skrivLog(p.transcript, [besked('Always remember to update the changelog'), rettelse(p.fil)]);
  const ud = koer(p, { flag: ['--en'] });
  assert.match(ud.reason, /Start a checklist for this project/);
  assert.ok(ud.reason.includes(path.join(p.rod, '.claude', 'checklist.md')));
  assert.doesNotMatch(ud.reason, /tjekliste|gælder når/i);
  const p2 = projekt();
  skrivLog(p2.transcript, [besked('fix it'), rettelse(p2.fil)]);
  const ud2 = koer(p2, { flag: ['--en'] });
  assert.match(ud2.reason, /Used from the checklist/);
  assert.match(ud2.reason, /applies when/);
  assert.match(ud2.reason, /Changelog opdateret/, 'en dansk liste læses også');
});

// ---------- Codex: rettede filer noteres med hooks, ikke fra loggen ----------
const codex = (p, event, mere = {}) => koer(p, { flag: ['--codex'], raa: JSON.stringify({ session_id: p.session, cwd: p.rod, hook_event_name: event, transcript_path: null, ...mere }) });
const patch = (tekst) => ({ tool_name: 'apply_patch', tool_input: { command: '*** Begin Patch\n' + tekst + '\n*** End Patch' } });

test('codex: apply_patch noteres, Stop blokerer én gang og uden AskUserQuestion', () => {
  const p = projekt();
  assert.strictEqual(codex(p, 'PostToolUse', patch('*** Update File: app.js\n@@\n-a\n+b\n*** Add File: src/ny fil.js\n+x')), null);
  const ud = codex(p, 'Stop');
  assert.strictEqual(ud.decision, 'block');
  assert.match(ud.reason, /app\.js, src.ny fil\.js/);
  assert.match(ud.reason, /Changelog opdateret/);
  assert.match(ud.reason, /ja\/nej-spørgsmål \("Tilføj til tjeklisten\?"\)/);
  assert.doesNotMatch(ud.reason, /AskUserQuestion/);
  assert.strictEqual(codex(p, 'Stop'), null);
});

test('codex: uden rettelser intet; rettelser under svaret på egen blokering tæller ikke igen', () => {
  const p = projekt();
  assert.strictEqual(codex(p, 'Stop'), null);
  codex(p, 'PostToolUse', patch('*** Update File: app.js'));
  assert.ok(codex(p, 'Stop'));
  codex(p, 'PostToolUse', patch('*** Update File: app.js'));
  assert.strictEqual(codex(p, 'Stop', { stop_hook_active: true }), null);
  assert.strictEqual(codex(p, 'Stop'), null);
});

test('codex: en anden Stop-hooks blokering skjuler ikke ændringer', () => {
  const p = projekt();
  codex(p, 'PostToolUse', patch('*** Update File: app.js'));
  assert.strictEqual(codex(p, 'Stop', { stop_hook_active: true }), null);
  assert.ok(codex(p, 'Stop'));
});

test('codex: "husk altid" udløser kun spørgsmålet; vagtens egen besked ignoreres', () => {
  const p = projekt();
  codex(p, 'UserPromptSubmit', { prompt: '[Selvlæring] har brugeren sagt "husk altid at …"?' });
  assert.strictEqual(codex(p, 'Stop'), null);
  codex(p, 'UserPromptSubmit', { prompt: 'Husk altid at bygge zip' });
  const ud = codex(p, 'Stop');
  assert.match(ud.reason, /Tilføj til tjeklisten\?/);
  assert.doesNotMatch(ud.reason, /Changelog opdateret/);
});

// ---------- opsætningen ----------
const PROFIL = fs.readFileSync(path.join(__dirname, 'eksempel-profil.json'), 'utf8');
const nyMappe = () => fs.mkdtempSync(path.join(os.tmpdir(), 'tl med mellemrum æ-'));
const laesJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
function opsaet(hjem, { vaerktoej = 'claude', sprog = 'da', args = [] } = {}) {
  const rod = nytProjekt();
  skriv(rod, '.startkit/profil.json', PROFIL);
  const env = { ...process.env, CLAUDE_CONFIG_DIR: hjem, CODEX_HOME: hjem, STARTKIT_VAERKTOEJ: vaerktoej, STARTKIT_SPROG: sprog };
  const r = spawnSync(process.execPath, [OPSAET, rod, ...args], { encoding: 'utf8', env });
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
  return r.stdout;
}
const kommandoer = (data, event) => (data.hooks?.[event] || []).flatMap((g) => g.hooks.map((h) => h.command));

test('opsætning (claude): sætter vagten op, bevarer resten, ingen dubletter, --toer skriver intet', () => {
  const hjem = nyMappe();
  const fil = path.join(hjem, 'settings.json');
  const foer = { model: 'x', hooks: { Stop: [{ hooks: [{ type: 'command', command: 'echo hej' }] }] } };
  fs.writeFileSync(fil, JSON.stringify(foer));
  opsaet(hjem, { args: ['--toer'] });
  assert.ok(!fs.existsSync(path.join(hjem, 'hooks')));
  assert.deepStrictEqual(laesJson(fil), foer);
  opsaet(hjem);
  opsaet(hjem);
  const data = laesJson(fil);
  assert.strictEqual(data.model, 'x');
  const stop = kommandoer(data, 'Stop');
  assert.strictEqual(stop.length, 2);
  assert.strictEqual(stop[0], 'echo hej');
  assert.match(stop[1], /hooks\/tjekliste\.js"$/);
  assert.ok(fs.existsSync(path.join(hjem, 'hooks', 'tjekliste.js')));
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(fil + '.startkit-backup', 'utf8')), foer);
});

test('opsætning (codex, engelsk): tre hooks med --codex --en, og de virker', () => {
  const hjem = nyMappe();
  opsaet(hjem, { vaerktoej: 'codex', sprog: 'en' });
  const data = laesJson(path.join(hjem, 'hooks.json'));
  for (const event of ['Stop', 'PostToolUse', 'UserPromptSubmit']) assert.match(kommandoer(data, event)[0], /tjekliste\.js" --codex --en$/);
  assert.ok(fs.existsSync(path.join(hjem, 'hooks', 'tjekliste.js')));
});

test('opsætning: rører aldrig en tjekliste-hook, brugeren selv har', () => {
  for (const vaerktoej of ['claude', 'codex']) {
    const navn = vaerktoej === 'codex' ? 'hooks.json' : 'settings.json';
    // 1: egen fil på vores plads. 2: egen hook et andet sted.
    const a = nyMappe();
    skriv(a, 'hooks/tjekliste.js', '// min egen\n');
    fs.writeFileSync(path.join(a, navn), '{}');
    assert.match(opsaet(a, { vaerktoej }), /din egen tjekliste-hook/);
    assert.strictEqual(fs.readFileSync(path.join(a, 'hooks', 'tjekliste.js'), 'utf8'), '// min egen\n');
    assert.strictEqual(fs.readFileSync(path.join(a, navn), 'utf8'), '{}');
    const b = nyMappe();
    const tekst = JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: 'powershell -File ~/mine/Tjekliste.ps1' }] }] } });
    fs.writeFileSync(path.join(b, navn), tekst);
    assert.match(opsaet(b, { vaerktoej }), /din egen tjekliste-hook/);
    assert.strictEqual(fs.readFileSync(path.join(b, navn), 'utf8'), tekst);
    assert.ok(!fs.existsSync(path.join(b, 'hooks')));
  }
});

test('opsætning: ulæselig indstillingsfil røres ikke; fravalg og Antigravity sætter intet op', () => {
  const a = nyMappe();
  fs.writeFileSync(path.join(a, 'settings.json'), '{ // kommentar\n}');
  assert.match(opsaet(a), /kan ikke læses som JSON/);
  assert.ok(!fs.existsSync(path.join(a, 'hooks')));
  for (const valg of [{ args: ['--uden-tjekliste'] }, { args: ['--no-checklist'] }, { vaerktoej: 'gemini' }]) {
    const hjem = nyMappe();
    opsaet(hjem, valg);
    assert.deepStrictEqual(fs.readdirSync(hjem), []);
  }
});

test('opsætning: en ældre udgave af startkittets vagt opdateres', () => {
  const hjem = nyMappe();
  skriv(hjem, 'hooks/tjekliste.js', '// startkit-tjekliste\n// gammel\n');
  opsaet(hjem);
  assert.match(fs.readFileSync(path.join(hjem, 'hooks', 'tjekliste.js'), 'utf8'), /findProjekt/);
});
