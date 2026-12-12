// ============================================================
//  ROBÔ DE ACHADINHOS — Shopee (versão nuvem / GitHub)
//  node index.js nuvem       → gera um novo lote de ofertas (QUANTIDADE, padrão 4)
//  node index.js relatorio   → atualiza o painel de vendas/comissões (criptografado)
//  node index.js teste       → mostra ofertas no terminal (não salva)
// ============================================================
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { escolherOfertas, registrarEnvio } from './src/curadoria.js';
import { montarLegenda } from './src/legenda.js';
import { gerarLinkCurto } from './src/shopee.js';
import { lerDados, salvarDados, hojeISO } from './src/dados.js';

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(RAIZ, 'CHAVES.txt'), quiet: true });
dotenv.config({ path: path.join(RAIZ, '.env'), quiet: true });

const modo = process.argv[2] || 'nuvem';

function checarChaves() {
  const id = process.env.SHOPEE_APP_ID, sec = process.env.SHOPEE_SECRET;
  if (!id || !sec || id.includes('COLE_AQUI')) {
    console.log('❌ Faltam as chaves da Shopee (SHOPEE_APP_ID e SHOPEE_SECRET).');
    process.exit(1);
  }
}

async function gerarLote() {
  checarChaves();
  const qtd = Math.min(Math.max(Number(process.env.QUANTIDADE) || 4, 1), 12);
  const lote = Date.now();
  // Sub ID: data do lote (ex.: d1212) — aparece nos relatórios da Shopee
  const subId = 'd' + hojeISO().slice(5).replace('-', '');
  console.log(`Buscando ${qtd} ofertas novas...`);

  const produtos = await escolherOfertas(qtd);
  if (!produtos.length) {
    console.log('Nenhuma oferta nova passou nos filtros.');
    return;
  }
  const dados = lerDados();
  for (const p of produtos) {
    const link = (await gerarLinkCurto(p.linkProduto, subId)) || p.link;
    dados.ofertas.push({
      id: p.id, lote, data: hojeISO(), nome: p.nome, preco: p.preco, desconto: p.desconto,
      nota: p.nota, vendas: p.vendas, comissao: p.comissao, imagem: p.imagem,
      palavra: p.palavra, loja: p.loja || '', link, legenda: montarLegenda(p, link),
    });
    registrarEnvio(p.id, p.nome);
  }
  salvarDados(dados);
  console.log(`✅ ${produtos.length} ofertas novas adicionadas ao site.`);
}

async function atualizarRelatorio() {
  checarChaves();
  const senha = process.env.SENHA_PAINEL;
  const { buscarRelatorio, criptografar } = await import('./src/relatorio.js');
  try {
    const rel = await buscarRelatorio(60);
    const total = rel.conversoes.reduce((s, c) => s + c.comissao, 0);
    console.log(`Relatório: ${rel.conversoes.length} conversões, comissão total ${total.toFixed(2)}`);
    if (!senha) return console.log('ℹ️ SENHA_PAINEL não configurada — painel de vendas não foi salvo.');
    const dados = lerDados();
    dados.relatorio = criptografar(rel, senha);
    salvarDados(dados);
    console.log(`✅ Relatório atualizado: ${rel.conversoes.length} conversões nos últimos 60 dias.`);
  } catch (e) {
    console.log('⚠️ Não consegui atualizar o relatório:', e.message);
  }
}

async function main() {
  if (modo === 'nuvem') return gerarLote();
  if (modo === 'relatorio') return atualizarRelatorio();
  if (modo === 'teste') {
    checarChaves();
    for (const p of await escolherOfertas(4)) console.log('\n' + '─'.repeat(40) + '\n' + montarLegenda(p, p.link));
  }
}

main();
