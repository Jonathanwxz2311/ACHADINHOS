// Monta a legenda bonitinha de cada produto (formatação do WhatsApp)
import config from '../config.js';

const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const escolher = (lista) => lista[Math.floor(Math.random() * lista.length)];

function vendasTexto(n) {
  if (n >= 1_000_000) return `+${Math.floor(n / 1_000_000)} mi vendidos`;
  if (n >= 1000) return `+${Math.floor(n / 1000)} mil vendidos`;
  return `+${n} vendidos`;
}

function encurtarNome(nome, max = 90) {
  const limpo = nome.replace(/\s+/g, ' ').trim();
  return limpo.length > max ? limpo.slice(0, max - 1).trim() + '…' : limpo;
}

function saudacao(horario) {
  const h = horario ? Number(horario.split(':')[0]) : Number(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hour12: false }));
  if (h < 12) return escolher(['☀️ *Bom dia!* Começando o dia com achadinho:', '☕ *Bom dia, gente!* Olha esse achado:', '🌅 *Achadinho da manhã!*']);
  if (h < 18) return escolher(['🔥 *ACHADINHO DO DIA* 🔥', '👀 *Olha o que eu achei hoje!*', '⚡ *Oferta relâmpago no radar!*']);
  return escolher(['🌙 *Achadinho da noite!*', '🛋️ *Pra comprar no sofá:*', '✨ *Último achado do dia, corre!*']);
}

const chamadasDesconto = ['💥 Tá com *{d}% OFF*!', '📉 Baixou *{d}%*!', '🏷️ Desconto de *{d}%*!'];
const chamadasCompra = ['🛒 *Garanta o seu:*', '👉 *Compre aqui:*', '🛍️ *Link da oferta:*', '🔗 *Aproveite aqui:*'];

export function montarLegenda(p, link, horario) {
  const linhas = [saudacao(horario), '', `🛍️ *${encurtarNome(p.nome)}*`, ''];

  if (p.desconto > 0) {
    const precoAntigo = p.preco / (1 - p.desconto / 100);
    linhas.push(`❌ De: ~${reais(precoAntigo)}~`);
    linhas.push(`✅ Por: *${reais(p.preco)}*`);
    linhas.push(escolher(chamadasDesconto).replace('{d}', Math.round(p.desconto)));
  } else {
    linhas.push(`💰 Por apenas *${reais(p.preco)}*`);
  }

  linhas.push(`⭐ ${p.nota.toFixed(1).replace('.', ',')}  |  📦 ${vendasTexto(p.vendas)}`);
  linhas.push('');
  linhas.push(escolher(chamadasCompra));
  linhas.push(link);
  if (config.rodape) linhas.push('', config.rodape);

  return linhas.join('\n');
}
