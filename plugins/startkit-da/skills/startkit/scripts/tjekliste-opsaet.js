// Sætter tjekliste-vagten (tjekliste.js) op for ALLE brugerens projekter: scriptet kopieres til brugerens egen
// mappe (~/.claude eller ~/.codex), og hooks'ene skrives i brugerens egne indstillinger.
// Har brugeren allerede en tjekliste-hook, som startkittet ikke har lavet, røres intet.
// Alt andet i indstillingerne bevares, og der gemmes en kopi (.startkit-backup), før filen ændres første gang.
const fs = require("fs");
const os = require("os");
const path = require("path");

const MAERKE = "// startkit-tjekliste";
const KILDE = path.join(__dirname, "tjekliste.js");
const lf = (s) => String(s).replace(/\r\n/g, "\n");
const laes = (p) => { try { return lf(fs.readFileSync(p, "utf8")); } catch { return null; } };
const skraa = (s) => String(s).replace(/\\/g, "/");

function steder(vaerktoej) {
  const codex = vaerktoej === "codex";
  const mappe = (codex ? process.env.CODEX_HOME : process.env.CLAUDE_CONFIG_DIR) || path.join(os.homedir(), codex ? ".codex" : ".claude");
  return { mappe, script: path.join(mappe, "hooks", "tjekliste.js"), indstillinger: path.join(mappe, codex ? "hooks.json" : "settings.json") };
}

// Vis stien uden brugernavn (udskriften kan ende i en feedback-fil).
const kort = (sti) => (sti.startsWith(os.homedir() + path.sep) ? "~" + skraa(sti.slice(os.homedir().length)) : skraa(sti));

function vores(vaerktoej, script, sprog, statusBesked) {
  const flag = (vaerktoej === "codex" ? " --codex" : "") + (sprog === "en" ? " --en" : "");
  const hook = () => ({ type: "command", command: `node "${skraa(script)}"${flag}`, timeout: 20 });
  const ud = { Stop: { hooks: [{ ...hook(), statusMessage: statusBesked }] } };
  if (vaerktoej === "codex") {
    ud.PostToolUse = { matcher: "apply_patch|Edit|Write", hooks: [hook()] };
    ud.UserPromptSubmit = { hooks: [hook()] };
  }
  return ud;
}

// Regner ud, hvad der skal ske. Skriver intet selv.
// handling: ny | opdateres | uaendret | egen (brugeren har sin egen: røres ikke) | ulaeselig (kan ikke læse filen)
function plan(vaerktoej, sprog, statusBesked) {
  const s = steder(vaerktoej);
  const ud = { ...s, handling: "egen", vis: kort(s.indstillinger), filer: [] };

  const script = laes(s.script);
  if (script !== null && !script.startsWith(MAERKE)) return ud;

  const tekst = laes(s.indstillinger);
  let data = {};
  if (tekst !== null && tekst.trim()) {
    try { data = JSON.parse(tekst.replace(/^﻿/, "")); } catch { return { ...ud, handling: "ulaeselig" }; }
    if (!data || typeof data !== "object" || Array.isArray(data)) return { ...ud, handling: "ulaeselig" };
  }

  // En tjekliste-hook, der ikke er vores (et andet sted, eller skrevet på en anden måde), er brugerens egen.
  const erVores = (h) => skraa(h && h.command).includes(skraa(s.script));
  const alle = Object.values(data.hooks || {}).flatMap((g) => (Array.isArray(g) ? g : [])).flatMap((g) => (g && Array.isArray(g.hooks) ? g.hooks : []));
  if (alle.some((h) => /tjekliste/i.test(String((h && h.command) || "")) && !erVores(h))) return ud;
  if (vaerktoej === "codex" && /tjekliste\.(js|ps1|py|sh)/i.test(laes(path.join(s.mappe, "config.toml")) || "")) return ud;

  const nyData = { ...data, hooks: { ...(data.hooks || {}) } };
  for (const [event, gruppe] of Object.entries(vores(vaerktoej, s.script, sprog, statusBesked))) {
    const andre = (Array.isArray(nyData.hooks[event]) ? nyData.hooks[event] : [])
      .map((g) => (g && Array.isArray(g.hooks) ? { ...g, hooks: g.hooks.filter((h) => !erVores(h)) } : g))
      .filter((g) => !(g && Array.isArray(g.hooks) && !g.hooks.length));
    nyData.hooks[event] = [...andre, gruppe];
  }

  const kilde = laes(KILDE);
  const filer = [];
  if (script !== kilde) filer.push({ sti: s.script, indhold: kilde });
  if (JSON.stringify(nyData) !== JSON.stringify(data)) filer.push({ sti: s.indstillinger, indhold: JSON.stringify(nyData, null, 2) + "\n", backup: tekst !== null });
  return { ...ud, handling: !filer.length ? "uaendret" : script === null ? "ny" : "opdateres", filer };
}

function udfoer(trin) {
  for (const f of trin.filer) {
    fs.mkdirSync(path.dirname(f.sti), { recursive: true });
    if (f.backup && !fs.existsSync(f.sti + ".startkit-backup")) fs.copyFileSync(f.sti, f.sti + ".startkit-backup");
    fs.writeFileSync(f.sti, f.indhold);
  }
}

module.exports = { plan, udfoer, steder, MAERKE };
