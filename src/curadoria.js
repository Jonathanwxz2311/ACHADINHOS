// Escolhe as melhores ofertas e evita repetir produtos
import fs from 'node:fs';
import config from '../config.js';
import { buscarOfertas } from './shopee.js';

const ARQ_HISTORICO = new URL('../data/enviados.json', import.meta.url);

function lerHistorico() {
  try { return JSON.parse(fs.readFileSync(ARQ_HISTORICO, 'utf8')); } catch { return {}; }
}

const chaveNome = (nome = '') => 'n:' + nome.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '').slice(0, 45);

export function registrarEnvio(id, nome) {
  const h = lerHistorico();
  h[id] = Date.now();
  if (nome) h[chaveNome(nome)] = Date.now();
  fs.mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
  fs.writeFileSync(ARQ_HISTORICO, JSON.stringify(h, null, 2));
}

function jaEnviadoRecentemente(id, historico, nome) {
  const quando = historico[id] || (nome && historico[chaveNome(nome)]);
  if (!quando) return false;
  if (!config.diasSemRepetir || config.diasSemRepetir <= 0) return true; // 0 = nunca repetir
  return Date.now() - quando < config.diasSemRepetir * 24 * 60 * 60 * 1000;
}

function sortear(lista, n) {
  return [...lista].sort(() => Math.random() - 0.5).slice(0, n);
}

// Nota de 0 a ~100 para ranquear: desconto, vendas, avaliação e comissão
function pontuar(p) {
  const pDesconto = Math.min(p.desconto, 70);                 // até 70
  const pVendas = Math.min(Math.log10(p.vendas + 1) * 6, 30); // até ~30
  const pNota = (p.nota - 4) * 20;                            // até 20
  const pComissao = Math.min(p.comissao * 100, 20);           // até 20
  return pDesconto + pVendas + pNota + pComissao;
}

export async function escolherOfertas(quantidade = config.produtosPorEnvio) {
  const f = config.filtros;
  const historico = lerHistorico();
  // Temas escolhidos no app (docs/temas.json); se não existir, usa o config.js
  let lista = config.palavrasChave;
  try {
    const t = JSON.parse(fs.readFileSync(new URL('../docs/temas.json', import.meta.url), 'utf8'));
    if (Array.isArray(t.palavrasChave) && t.palavrasChave.length) lista = t.palavrasChave;
  } catch {}
  const palavras = sortear(lista, Math.min(config.palavrasPorEnvio, lista.length));
  const candidatos = new Map();

  for (const palavra of palavras) {
    await new Promise((r) => setTimeout(r, 2000)); // pausa entre buscas para a Shopee não recusar
    try {
      const pagina = 1 + Math.floor(Math.random() * 3);
      const ofertas = await buscarOfertas(palavra, { sortType: 2, page: pagina })
        .catch(() => (pagina > 1 ? buscarOfertas(palavra, { sortType: 2, page: 1 }) : Promise.reject(new Error('busca falhou'))));
      for (const p of ofertas) {
        const ok =
          p.link &&
          p.nota >= f.notaMinima &&
          p.vendas >= f.vendasMinimas &&
          p.desconto >= f.descontoMinimo &&
          p.preco >= f.precoMinimo &&
          p.preco <= f.precoMaximo &&
          p.comissao >= f.comissaoMinima &&
          !jaEnviadoRecentemente(p.id, historico, p.nome);
        if (ok) candidatos.set(p.id, { ...p, palavra, pontos: pontuar(p) });
      }
    } catch (e) {
      console.error(`Falha ao buscar "${palavra}":`, e.message);
    }
  }

  const ranqueados = [...candidatos.values()].sort((a, b) => b.pontos - a.pontos);
  // Pega produtos de palavras diferentes para variar o conteúdo
  const escolhidos = [];
  const usadas = new Set();
  for (const p of ranqueados) {
    if (escolhidos.length >= quantidade) break;
    if (usadas.has(p.palavra) && ranqueados.length > quantidade * 2) continue;
    escolhidos.push(p);
    usadas.add(p.palavra);
  }
  for (const p of ranqueados) {
    if (escolhidos.length >= quantidade) break;
    if (!escolhidos.includes(p)) escolhidos.push(p);
  }

  console.log(`Palavras: ${palavras.join(', ')} | candidatos: ${candidatos.size} | escolhidos: ${escolhidos.length}`);
  return escolhidos;
}
