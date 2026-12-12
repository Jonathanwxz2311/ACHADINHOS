// Conexão com a Shopee Affiliate Open API (Brasil)
import crypto from 'node:crypto';

const ENDPOINT = 'https://open-api.affiliate.shopee.com.br/graphql';

export async function chamarApi(query, variables = {}) {
  const appId = process.env.SHOPEE_APP_ID;
  const secret = process.env.SHOPEE_SECRET;
  if (!appId || !secret) throw new Error('Preencha SHOPEE_APP_ID e SHOPEE_SECRET no arquivo .env');

  const payload = JSON.stringify({ query, variables });
  const timestamp = Math.floor(Date.now() / 1000);
  const assinatura = crypto
    .createHash('sha256')
    .update(`${appId}${timestamp}${payload}${secret}`)
    .digest('hex');

  const resp = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `SHA256 Credential=${appId}, Timestamp=${timestamp}, Signature=${assinatura}`,
    },
    body: payload,
  });

  const json = await resp.json();
  if (json.errors?.length) {
    throw new Error('Erro da Shopee: ' + json.errors.map((e) => e.message).join(' | '));
  }
  return json.data;
}

const QUERY_OFERTAS = `
query Ofertas($keyword: String, $sortType: Int, $page: Int, $limit: Int) {
  productOfferV2(keyword: $keyword, sortType: $sortType, page: $page, limit: $limit) {
    nodes {
      itemId
      productName
      price
      priceMin
      priceMax
      priceDiscountRate
      sales
      ratingStar
      commissionRate
      imageUrl
      shopName
      offerLink
      productLink
    }
    pageInfo { page limit hasNextPage }
  }
}`;

// sortType: 1 = relevância, 2 = mais vendidos, 5 = maior comissão
export async function buscarOfertas(keyword, { sortType = 2, limit = 50, page = 1 } = {}) {
  let data;
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try { data = await chamarApi(QUERY_OFERTAS, { keyword, sortType, page, limit }); break; }
    catch (e) {
      if (tentativa === 3 || !/10000|System Error/.test(e.message)) throw e;
      await new Promise((r) => setTimeout(r, 2500 * tentativa));
    }
  }
  return (data?.productOfferV2?.nodes || []).map((p) => ({
    id: String(p.itemId),
    nome: p.productName,
    preco: Number(p.priceMin || p.price),
    desconto: Number(p.priceDiscountRate || 0), // em %
    vendas: Number(p.sales || 0),
    nota: Number(p.ratingStar || 0),
    comissao: Number(p.commissionRate || 0), // 0.08 = 8%
    imagem: p.imageUrl,
    loja: p.shopName,
    link: p.offerLink, // link de afiliado (comissão vai pra você)
    linkProduto: p.productLink,
  }));
}

// Gera link curto de afiliado com subId (para saber de qual horário veio a venda)
const MUT_LINK = `
mutation Link($originUrl: String!, $subIds: [String!]) {
  generateShortLink(input: { originUrl: $originUrl, subIds: $subIds }) { shortLink }
}`;

export async function gerarLinkCurto(originUrl, subId) {
  try {
    const data = await chamarApi(MUT_LINK, { originUrl, subIds: subId ? [subId] : [] });
    return data?.generateShortLink?.shortLink || null;
  } catch (e) {
    console.warn('Não consegui encurtar o link, usando o link longo:', e.message);
    return null;
  }
}
