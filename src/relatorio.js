// Relatório de vendas/comissões da Shopee (conversionReport) — salvo CRIPTOGRAFADO no site
import crypto from 'node:crypto';
import { chamarApi } from './shopee.js';

const QUERY = `
query Rel($inicio: Int64, $fim: Int64, $scrollId: String) {
  conversionReport(purchaseTimeStart: $inicio, purchaseTimeEnd: $fim, limit: 500, scrollId: $scrollId) {
    nodes {
      purchaseTime
      clickTime
      conversionId
      totalCommission
      netCommission
      utmContent
      orders {
        orderId
        orderStatus
        items {
          itemId
          itemName
          itemPrice
          qty
          actualAmount
          itemTotalCommission
          imageUrl
        }
      }
    }
    pageInfo { hasNextPage scrollId }
  }
}`;

const num = (v) => Number(v || 0) || 0;

export async function buscarRelatorio(dias = 60) {
  const fim = Math.floor(Date.now() / 1000);
  const inicio = fim - dias * 86400;
  const conversoes = [];
  let scrollId = null;
  for (let pagina = 0; pagina < 20; pagina++) {
    const data = await chamarApi(QUERY, { inicio, fim, scrollId });
    const r = data?.conversionReport;
    for (const c of r?.nodes || []) {
      const itens = [];
      let status = 'PENDENTE';
      for (const o of c.orders || []) {
        status = o.orderStatus || status;
        for (const it of o.items || []) {
          itens.push({
            id: String(it.itemId), nome: it.itemName, qtd: num(it.qty) || 1,
            valor: num(it.actualAmount) || num(it.itemPrice) * (num(it.qty) || 1),
            comissao: num(it.itemTotalCommission), img: it.imageUrl,
          });
        }
      }
      conversoes.push({
        t: num(c.purchaseTime) * 1000,
        clique: num(c.clickTime) * 1000,
        comissao: num(c.netCommission) || num(c.totalCommission),
        valor: itens.reduce((s, i) => s + i.valor, 0),
        status,
        subId: (c.utmContent || '').split('-').filter(Boolean)[0] || '',
        itens,
      });
    }
    if (!r?.pageInfo?.hasNextPage || !r.pageInfo.scrollId) break;
    scrollId = r.pageInfo.scrollId;
    await new Promise((res) => setTimeout(res, 1500));
  }
  return { geradoEm: Date.now(), dias, conversoes };
}

// AES-256-GCM com chave derivada da senha (PBKDF2) — o site descriptografa com a mesma senha
export function criptografar(obj, senha) {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const chave = crypto.pbkdf2Sync(senha, salt, 150000, 32, 'sha256');
  const c = crypto.createCipheriv('aes-256-gcm', chave, iv);
  const dados = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final(), c.getAuthTag()]);
  return { salt: salt.toString('base64'), iv: iv.toString('base64'), dados: dados.toString('base64') };
}
