// Cifra o nome do deployment do GECX com a senha da demonstração e grava o
// resultado em src/components/GecxDemo.astro. A senha e o deployment ficam só em
// .env.local (fora do git). Uso:
//   node scripts/gecx-senha.mjs            -> usa GECX_SENHA do .env.local (gera uma se faltar)
//   node scripts/gecx-senha.mjs "nova"     -> troca a senha
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const ENV = '.env.local', PAGE = 'src/components/GecxDemo.astro', ITER = 210000;
const env = existsSync(ENV) ? readFileSync(ENV, 'utf8') : '';
const get = key => env.match(new RegExp(`^${key}=(.*)$`, 'm'))?.[1].trim();
const b64 = bytes => Buffer.from(bytes).toString('base64');

const deployment = get('GECX_DEPLOYMENT');
if (!deployment?.startsWith('projects/')) {
  console.error('Falta GECX_DEPLOYMENT=projects/... em .env.local');
  process.exit(1);
}
let senha = process.argv[2] || get('GECX_SENHA');
if (!senha) {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  const pick = crypto.getRandomValues(new Uint8Array(12));
  senha = [...pick].map((n, i) => (i && i % 4 === 0 ? '-' : '') + abc[n % abc.length]).join('');
}
if (senha.length < 12) { console.error('Senha curta: use 12 caracteres ou mais.'); process.exit(1); }

const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(deployment));

const line = `    const GATE={iter:${ITER},salt:'${b64(salt)}',iv:'${b64(iv)}',data:'${b64(new Uint8Array(data))}'};`;
const page = readFileSync(PAGE, 'utf8');
if (!/^ *const GATE=\{.*\};$/m.test(page)) { console.error('Linha "const GATE={...};" não encontrada em ' + PAGE); process.exit(1); }
writeFileSync(PAGE, page.replace(/^ *const GATE=\{.*\};$/m, line));

const rest = env.split(/\r?\n/).filter(l => l && !l.startsWith('GECX_SENHA='));
writeFileSync(ENV, [...rest, `GECX_SENHA=${senha}`].join('\n') + '\n');
console.log('Página atualizada. A senha está em .env.local (GECX_SENHA).');
