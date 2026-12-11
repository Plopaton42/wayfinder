// Vérifie la cohérence des données : `node scripts/validate.mjs [dossier]` (par défaut data/private, sinon data/example)
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
export const FILES = ['poles', 'tools', 'dashboards', 'map', 'synonyms', 'themes', 'questions', 'i18n'];

export function validate({ poles, tools, dashboards, map, synonyms, themes, questions, i18n = {} }) {
const errors = [], err = m => errors.push(m);
const poleIds = new Set(poles.map(p => p.id));

for (const p of poles) {
  if (!/^#[0-9a-f]{6}$/i.test(p.color)) err(`Pôle ${p.id} : couleur invalide (${p.color})`);
  if (!themes[p.id]) err(`Pôle ${p.id} : pas de formulation dans themes.json`);
  if (!map.tree[p.id]) err(`Pôle ${p.id} : absent de map.json`);
}
const seen = new Set();
for (const d of dashboards) {
  if (seen.has(d.id)) err(`Dashboard ${d.id} : identifiant en double`); seen.add(d.id);
  if (!poleIds.has(d.pole)) err(`Dashboard ${d.id} : pôle inconnu « ${d.pole} »`);
  if (!tools[d.tool]) err(`Dashboard ${d.id} : outil inconnu « ${d.tool} »`);
  if (d.url && !/^https:\/\//.test(d.url)) err(`Dashboard ${d.id} : l'URL doit commencer par https://`);
  if (!d.title?.trim()) err(`Dashboard ${d.id} : titre manquant`);
}
for (const [pid, zones] of Object.entries(map.tree)) {
  if (!poleIds.has(pid)) err(`map.json : pôle inconnu « ${pid} »`);
  for (const z of zones) for (const i of z.items) if (typeof i.linkInMap !== 'boolean') err(`map.json : ${pid} › ${z.zone} › ${i.title} : linkInMap doit valoir true ou false`);
}
if (!Array.isArray(synonyms) || synonyms.some(g => !Array.isArray(g) || g.some(w => typeof w !== 'string' || w !== w.toLowerCase())))
  err('synonyms.json : chaque groupe est une liste de mots en minuscules, sans accents');
const inMap = (p, t) => map.tree[p]?.some(z => z.items.some(i => i.title === t)) || dashboards.some(d => d.pole === p && d.title === t);
const zoneExists = (p, z) => map.tree[p]?.some(x => x.zone === z) || dashboards.some(d => d.pole === p && (map.zoneAliases[d.zone] || d.zone) === z);
for (const q of questions) {
  if (!q.question?.trim() || !q.answer?.trim()) err(`Question sans texte ou sans réponse : ${JSON.stringify(q.question)}`);
  for (const t of q.targets) {
    if (t.startsWith('slot:')) { const [, p, ...r] = t.split(':'); if (!inMap(p, r.join(':'))) err(`Question « ${q.question} » : cible introuvable ${t}`); }
    else if (t.startsWith('zone:')) { const [, p, ...r] = t.split(':'); if (!zoneExists(p, r.join(':'))) err(`Question « ${q.question} » : zone introuvable ${t}`); }
    else if (!seen.has(t)) err(`Question « ${q.question} » : dashboard introuvable ${t}`);
  }
}
const LANGS = ['nl', 'it', 'es', 'pt'];
for (const [l, t] of Object.entries(i18n)) {
  if (!LANGS.includes(l)) { err(`i18n.json : langue inconnue « ${l} »`); continue; }
  if (t.terms && typeof t.terms !== 'object') err(`i18n.json : ${l}.terms doit être un objet`);
  if (t.questions) {
    if (t.questions.length !== questions.length) err(`i18n.json : ${l} a ${t.questions.length} questions au lieu de ${questions.length}`);
    t.questions.forEach((q, i) => { if (!q.question?.trim() || !q.answer?.trim()) err(`i18n.json : ${l}, question ${i + 1} sans texte ou sans réponse`); });
  }
}
return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || (existsSync(new URL('../data/private/poles.json', import.meta.url)) ? 'data/private' : 'data/example');
  const bundle = Object.fromEntries(FILES.map(f => [f, JSON.parse(readFileSync(new URL(`../${dir}/${f}.json`, import.meta.url), 'utf8'))]));
  const errors = validate(bundle);
  if (errors.length) { console.error(`✗ ${errors.length} problème(s) dans ${dir} :\n` + errors.map(e => '  • ' + e).join('\n')); process.exit(1); }
  console.log(`✓ ${dir} : ${bundle.poles.length} pôles, ${bundle.dashboards.length} dashboards, ${bundle.questions.length} questions, ${bundle.synonyms.length} groupes de synonymes, ${Object.keys(bundle.i18n).length + 1} langue(s).`);
}
