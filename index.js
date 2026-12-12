// ============================================================
//  ROBÔ DE ACHADINHOS — Shopee
//  npm start           → deixa o robô ligado (monta as 4 ofertas do dia sozinho)
//  npm run gerar       → monta AGORA as ofertas de hoje (substitui as de hoje)
//  npm run calendario  → abre o calendário
//  npm run teste       → mostra ofertas no terminal (não salva)
//  (modo whatsapp)  npm run grupos / npm run agora
// ============================================================
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import cron from 'node-cron';
import config from './config.js';
import { escolherOfertas, registrarEnvio } from './src/curadoria.js';
import { montarLegenda } from './src/legenda.js';
import { gerarLinkCurto } from './src/shopee.js';
import { hojeISO, lerDias, salvarDia, gerarCalendario, abrirNoNavegador } from './src/calendario.js';

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(RAIZ, 'CHAVES.txt'), quiet: true });
dotenv.config({ path: path.join(RAIZ, '.env'), quiet: true });

const modo = process.argv[2] || 'start';
const esperar = (s) => new Promise((r) => setTimeout(r, s * 1000));
const hora = () => new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const subIdHora = (h) => 'h' + h.slice(0, 2); // ex.: h09, h12...

function checarChaves() {
  const id = process.env.SHOPEE_APP_ID, sec = process.env.SHOPEE_SECRET;
  if (!id || !sec || id.includes('COLE_AQUI') || sec.includes('COLE_AQUI')) {
    console.log('\n❌ Falta colar suas chaves da Shopee no arquivo CHAVES.txt (App ID e Secret).\n');
    return false;
  }
  return true;
}

async function link(p, subId) {
  return (await gerarLinkCurto(p.linkProduto, subId)) || p.link;
}

// ---------- MODO COPIAR: monta as ofertas do dia no calendário ----------
async function gerarOfertasDoDia({ forcar = false, silencioso = false } = {}) {
  const hoje = hojeISO();
  if (!forcar && lerDias()[hoje]?.length) {
    if (!silencioso) console.log(`[${hora()}] As ofertas de hoje já estão no calendário.`);
    return;
  }
  if (!checarChaves()) return;

  console.log(`\n[${hora()}] Buscando as melhores ofertas na Shopee...`);
  const total = config.horarios.length * config.produtosPorEnvio;
  try {
    const produtos = await escolherOfertas(total);
    if (!produtos.length) return console.log('Nenhuma oferta passou nos filtros. Afrouxe os filtros no config.js.');

    const ofertas = [];
    for (const [i, p] of produtos.entries()) {
      const horario = config.horarios[Math.floor(i / config.produtosPorEnvio)] || config.horarios.at(-1);
      const url = await link(p, subIdHora(horario));
      ofertas.push({
        horario, nome: p.nome, preco: p.preco, desconto: p.desconto, comissao: p.comissao,
        imagem: p.imagem, palavra: p.palavra, link: url, legenda: montarLegenda(p, url, horario),
      });
      registrarEnvio(p.id);
    }
    salvarDia(hoje, ofertas);
    console.log(`✅ ${ofertas.length} ofertas de hoje prontas no CALENDARIO.html`);
    if (config.abrirCalendarioAutomaticamente && !process.env.CI) abrirNoNavegador();
  } catch (e) {
    console.error('Erro ao gerar ofertas:', e.message);
  }
}

// ---------- MODO WHATSAPP: envia sozinho ----------
async function rodadaWhatsApp() {
  const { enviarProduto } = await import('./src/whatsapp.js');
  const grupo = process.env.GRUPO_ID;
  if (!grupo) return console.error('Preencha GRUPO_ID no CHAVES.txt (use: npm run grupos)');
  if (!checarChaves()) return;
  const h = new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hour12: false });
  console.log(`\n[${hora()}] Iniciando envio...`);
  try {
    const produtos = await escolherOfertas(config.produtosPorEnvio);
    for (const [i, p] of produtos.entries()) {
      const url = await link(p, 'h' + h);
      await enviarProduto(grupo, p.imagem, montarLegenda(p, url));
      registrarEnvio(p.id);
      console.log(`  ✔ Enviado: ${p.nome.slice(0, 60)}`);
      if (i < produtos.length - 1) await esperar(config.intervaloEntreMensagens);
    }
  } catch (e) {
    console.error('Erro na rodada de envio:', e.message);
  }
}

async function main() {
  if (modo === 'teste') {
    if (!checarChaves()) return;
    const produtos = await escolherOfertas(config.horarios.length * config.produtosPorEnvio);
    if (!produtos.length) console.log('Nenhuma oferta passou nos filtros.');
    for (const p of produtos) console.log('\n' + '─'.repeat(40) + '\n' + montarLegenda(p, p.link));
    return;
  }
  if (modo === 'gerar') return gerarOfertasDoDia({ forcar: true });
  if (modo === 'nuvem') return gerarOfertasDoDia({ forcar: process.env.FORCAR === 'true' });
  if (modo === 'calendario') { gerarCalendario(); abrirNoNavegador(); return; }

  if (modo === 'grupos' || modo === 'agora') {
    const wa = await import('./src/whatsapp.js');
    await wa.conectarWhatsApp();
    if (modo === 'grupos') {
      const grupos = await wa.listarGrupos();
      console.log('\nSeus grupos (copie o ID do grupo para GRUPO_ID no CHAVES.txt):\n');
      grupos.forEach((g) => console.log(`  ${g.nome}  (${g.membros} membros)\n  ID: ${g.id}\n`));
    } else {
      await rodadaWhatsApp();
      await esperar(5);
    }
    process.exit(0);
  }

  // npm start
  if (config.modoEnvio === 'whatsapp') {
    const wa = await import('./src/whatsapp.js');
    await wa.conectarWhatsApp();
    for (const h of config.horarios) {
      const [hh, mm] = h.split(':');
      cron.schedule(`${Number(mm)} ${Number(hh)} * * *`, rodadaWhatsApp, { timezone: 'America/Sao_Paulo' });
    }
    console.log(`🤖 Robô ligado (envio automático no WhatsApp): ${config.horarios.join(', ')}`);
    return;
  }

  const [gh, gm] = config.horaDeGerar.split(':');
  cron.schedule(`${Number(gm)} ${Number(gh)} * * *`, () => gerarOfertasDoDia(), { timezone: 'America/Sao_Paulo' });
  // A cada 30 min confere se as ofertas do dia já existem (cobre o computador que estava dormindo às 7h30)
  cron.schedule('*/30 * * * *', () => {
    const agora = new Date().toLocaleString('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });
    if (agora >= config.horaDeGerar.padStart(5, '0')) gerarOfertasDoDia({ silencioso: true });
  }, { timezone: 'America/Sao_Paulo' });
  console.log('🤖 Robô ligado! Deixe esta janela aberta (pode minimizar).');
  console.log(`   Todo dia às ${config.horaDeGerar} ele monta as ${config.horarios.length * config.produtosPorEnvio} ofertas do dia no CALENDARIO.html`);
  await gerarOfertasDoDia(); // se ainda não tem as de hoje, monta agora
}

main();
