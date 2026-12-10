// Coffre des données : le contenu réel (liens, noms, questions) n'est jamais publié en clair.
//   node scripts/vault.mjs encrypt   chiffre data/private/*.json  →  data/vault.json
//   node scripts/vault.mjs decrypt   déchiffre data/vault.json    →  data/private/*.json
//   node scripts/vault.mjs check     déchiffre en mémoire et vérifie les données
// Le code d'accès est lu dans la variable VAULT_KEY, sinon demandé au clavier.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { validate, FILES } from './validate.mjs';

const root = new URL('../data/', import.meta.url);
const ITER = 310000;
const b64 = b => Buffer.from(b).toString('base64'), unb64 = s => new Uint8Array(Buffer.from(s, 'base64'));

async function key(pass, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function pass() {
  if (process.env.VAULT_KEY) return process.env.VAULT_KEY.trim();
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const p = await rl.question('Code d\'accès : '); rl.close(); return p.trim();
}
export async function open(p) {
  const v = JSON.parse(readFileSync(new URL('vault.json', root), 'utf8'));
  const k = await key(p, unb64(v.salt));
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(v.iv) }, k, unb64(v.data));
  return JSON.parse(new TextDecoder().decode(plain));
}
const cmd = process.argv[2];
if (cmd === 'encrypt') {
  const bundle = Object.fromEntries(FILES.map(f => [f, JSON.parse(readFileSync(new URL(`private/${f}.json`, root), 'utf8'))]));
  const errors = validate(bundle); if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  const p = await pass(); if (p.length < 12) { console.error('Code trop court : 12 caractères minimum.'); process.exit(1); }
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(p, salt), new TextEncoder().encode(JSON.stringify(bundle)));
  writeFileSync(new URL('vault.json', root), JSON.stringify({ v: 1, kdf: 'PBKDF2-SHA256', iter: ITER, salt: b64(salt), iv: b64(iv), data: b64(data) }) + '\n');
  console.log('✓ data/vault.json mis à jour');
} else if (cmd === 'decrypt') {
  const bundle = await open(await pass());
  mkdirSync(new URL('private/', root), { recursive: true });
  for (const f of FILES) writeFileSync(new URL(`private/${f}.json`, root), JSON.stringify(bundle[f], null, 2) + '\n');
  console.log('✓ données déchiffrées dans data/private/ (jamais commité)');
} else if (cmd === 'check') {
  if (!existsSync(new URL('vault.json', root))) { console.error('data/vault.json introuvable'); process.exit(1); }
  let bundle; try { bundle = await open(await pass()); } catch { console.error('✗ Code d\'accès incorrect ou coffre abîmé'); process.exit(1); }
  const errors = validate(bundle);
  if (errors.length) { console.error(`✗ ${errors.length} problème(s) :\n` + errors.map(e => '  • ' + e).join('\n')); process.exit(1); }
  console.log('✓ Coffre lisible et données valides');
} else {
  console.log('Usage : node scripts/vault.mjs encrypt | decrypt | check');
}
