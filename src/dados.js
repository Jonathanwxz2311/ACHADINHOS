// Banco de dados do site: docs/dados.json (ofertas geradas + relatório criptografado)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARQ = path.join(RAIZ, 'docs', 'dados.json');

export function lerDados() {
  try { return JSON.parse(fs.readFileSync(ARQ, 'utf8')); }
  catch { return { ofertas: [], relatorio: null, atualizadoEm: 0 }; }
}

export function salvarDados(d) {
  d.atualizadoEm = Date.now();
  fs.mkdirSync(path.dirname(ARQ), { recursive: true });
  fs.writeFileSync(ARQ, JSON.stringify(d));
}

export function hojeISO() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
