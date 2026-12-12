// Guarda as ofertas de cada dia e gera o CALENDARIO.html
import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARQ_DADOS = path.join(RAIZ, 'data', 'ofertas-por-dia.json');
export const ARQ_CALENDARIO = path.join(RAIZ, 'CALENDARIO.html');

export function hojeISO() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  return p; // AAAA-MM-DD
}

export function lerDias() {
  try { return JSON.parse(fs.readFileSync(ARQ_DADOS, 'utf8')); } catch { return {}; }
}

export function salvarDia(data, ofertas) {
  const dias = lerDias();
  dias[data] = ofertas;
  fs.mkdirSync(path.dirname(ARQ_DADOS), { recursive: true });
  fs.writeFileSync(ARQ_DADOS, JSON.stringify(dias, null, 2));
  gerarCalendario(dias);
}

export function gerarCalendario(dias = lerDias()) {
  const dadosJson = JSON.stringify(dias).replace(/</g, '\\u003c');
  const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Achadinhos</title>
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Achadinhos">
<meta name="theme-color" content="#ee4d2d">
<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🛍️</text></svg>">
<style>
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f4f1ec;margin:0;color:#1b1b1b}
  .wrap{max-width:1100px;margin:auto;padding:20px;display:grid;grid-template-columns:380px 1fr;gap:24px}
  @media(max-width:860px){.wrap{grid-template-columns:1fr;padding:12px;gap:14px}.cal{position:static}}
  h1{font-size:22px;margin:0 0 4px} .sub{color:#666;font-size:14px;margin:0 0 16px}
  .cal{background:#fff;border-radius:16px;padding:16px;box-shadow:0 1px 3px #0001;align-self:start;position:sticky;top:20px}
  .nav{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
  .nav b{font-size:17px}
  .nav button{border:0;background:#f0ece6;border-radius:8px;width:36px;height:36px;font-size:18px;cursor:pointer}
  .grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}
  .dow{font-size:12px;color:#888;padding:4px 0;font-weight:600}
  .dia{aspect-ratio:1;border:0;border-radius:10px;background:#faf8f5;cursor:pointer;font-size:14px;position:relative;color:#bbb}
  .dia.tem{background:#fff3e8;color:#1b1b1b;font-weight:600}
  .dia.tem::after{content:attr(data-n);position:absolute;bottom:3px;left:50%;transform:translateX(-50%);font-size:10px;background:#ee4d2d;color:#fff;border-radius:6px;padding:0 5px;line-height:15px}
  .dia.hoje{outline:2px solid #ee4d2d}
  .dia.sel{background:#ee4d2d;color:#fff}
  .dia.sel::after{background:#fff;color:#ee4d2d}
  .dia.vazio{visibility:hidden}
  .legend{font-size:12px;color:#777;margin-top:12px}
  .titulo-dia{font-size:20px;margin:0 0 14px}
  .lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
  .card{background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px #0001;display:flex;flex-direction:column}
  .card.enviado{opacity:.55}
  .hora{background:#1b1b1b;color:#fff;font-weight:700;padding:8px 14px;font-size:14px;display:flex;justify-content:space-between}
  .card img{width:100%;aspect-ratio:1;object-fit:cover;background:#eee}
  .corpo{padding:14px;display:flex;flex-direction:column;gap:10px;flex:1}
  .previa{background:#d9fdd3;border-radius:10px;padding:10px 12px;font-size:14px;line-height:1.45;word-break:break-word}
  .previa a{color:#027eb5}
  .botoes{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto}
  .botoes button,.botoes a{flex:1;border:0;border-radius:10px;padding:11px;font-size:14px;font-weight:600;cursor:pointer;text-align:center;text-decoration:none}
  .copiar{background:#25d366;color:#fff} .copiar.ok{background:#128c7e}
  .sec{background:#f0ece6;color:#1b1b1b}
  small{color:#888}
  .vazio-msg{background:#fff;border-radius:16px;padding:40px;text-align:center;color:#777}
</style></head><body>
<div class="wrap">
  <div>
    <div class="cal">
      <h1>🛍️ Achadinhos</h1>
      <p class="sub">Clique numa data para ver as ofertas</p>
      <div class="nav"><button id="ant">‹</button><b id="mes"></b><button id="prox">›</button></div>
      <div class="grid" id="grid"></div>
      <p class="legend">🟠 = dia com ofertas · o número mostra quantas</p>
    </div>
  </div>
  <div id="painel"></div>
</div>
<script>
const DIAS = ${dadosJson};
const HOJE = '${hojeISO()}';
let sel = DIAS[HOJE] ? HOJE : (Object.keys(DIAS).sort().pop() || HOJE);
let ref = new Date(sel + 'T12:00:00');

const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const previa = t => esc(t).replace(/\\*([^*\\n]+)\\*/g,'<b>$1</b>').replace(/(^|\\s)_([^_\\n]+)_/g,'$1<i>$2</i>').replace(/~([^~\\n]+)~/g,'<s>$1</s>').replace(/(https?:\\/\\/\\S+)/g,'<a href="$1" target="_blank">$1</a>').replace(/\\n/g,'<br>');
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const iso = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
let enviados = {}; try { enviados = JSON.parse(localStorage.getItem('achadinhos-enviados')||'{}'); } catch {}
const salvarEnv = () => { try { localStorage.setItem('achadinhos-enviados', JSON.stringify(enviados)); } catch {} };

function desenharCal(){
  const y = ref.getFullYear(), m = ref.getMonth();
  document.getElementById('mes').textContent = cap(ref.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}));
  const g = document.getElementById('grid'); g.innerHTML = '';
  ['D','S','T','Q','Q','S','S'].forEach(d => g.insertAdjacentHTML('beforeend','<div class="dow">'+d+'</div>'));
  const ini = new Date(y,m,1).getDay(), total = new Date(y,m+1,0).getDate();
  for (let i=0;i<ini;i++) g.insertAdjacentHTML('beforeend','<button class="dia vazio"></button>');
  for (let d=1; d<=total; d++){
    const k = iso(new Date(y,m,d)); const n = (DIAS[k]||[]).length;
    const b = document.createElement('button');
    b.className = 'dia' + (n?' tem':'') + (k===HOJE?' hoje':'') + (k===sel?' sel':'');
    b.textContent = d; if(n) b.dataset.n = n;
    b.onclick = () => { sel = k; desenharCal(); desenharPainel(); if (innerWidth < 860) document.getElementById('painel').scrollIntoView({behavior:'smooth'}); };
    g.appendChild(b);
  }
}

function desenharPainel(){
  const p = document.getElementById('painel');
  const titulo = cap(new Date(sel+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}));
  const lista = DIAS[sel] || [];
  if (!lista.length){ p.innerHTML = '<h2 class="titulo-dia">'+titulo+'</h2><div class="vazio-msg">Nenhuma oferta gerada neste dia.<br><br>Para gerar as de hoje, dê dois cliques em <b>GERAR-OFERTAS-AGORA</b>.</div>'; return; }
  p.innerHTML = '<h2 class="titulo-dia">'+titulo+'</h2><div class="lista">' + lista.map((o,i) => {
    const id = sel+'-'+i, env = enviados[id];
    return '<div class="card'+(env?' enviado':'')+'" id="c'+i+'">'+
      '<div class="hora"><span>⏰ Postar às '+o.horario+'</span><span>'+(env?'✅ Enviado':'')+'</span></div>'+
      '<img src="'+esc(o.imagem||'')+'" alt="" loading="lazy">'+
      '<div class="corpo"><div class="previa">'+previa(o.legenda)+'</div>'+
      '<small>Comissão: '+(o.comissao*100).toFixed(1).replace('.',',')+'% · busca: "'+esc(o.palavra)+'"</small>'+
      '<div class="botoes"><button class="copiar" onclick="copiar('+i+',this)">📋 Copiar legenda</button>'+
      '<a class="sec" href="'+esc(o.imagem||'#')+'" target="_blank">🖼️ Imagem</a>'+
      '<button class="sec" onclick="marcar('+i+')">'+(env?'↩️ Desmarcar':'✔️ Já enviei')+'</button></div></div></div>';
  }).join('') + '</div>';
}

async function gravar(t){ try{ await navigator.clipboard.writeText(t); return true; } catch { const x=document.createElement('textarea'); x.value=t; document.body.appendChild(x); x.select(); const ok=document.execCommand('copy'); x.remove(); return ok; } }
async function copiar(i,b){ if(await gravar(DIAS[sel][i].legenda)){ b.textContent='✅ Copiado!'; b.classList.add('ok'); setTimeout(()=>{b.textContent='📋 Copiar legenda'; b.classList.remove('ok')},2000);} }
function marcar(i){ const id=sel+'-'+i; if(enviados[id]) delete enviados[id]; else enviados[id]=1; salvarEnv(); desenharPainel(); }

document.getElementById('ant').onclick = () => { ref = new Date(ref.getFullYear(), ref.getMonth()-1, 1); desenharCal(); };
document.getElementById('prox').onclick = () => { ref = new Date(ref.getFullYear(), ref.getMonth()+1, 1); desenharCal(); };
desenharCal(); desenharPainel();
</script></body></html>`;
  fs.writeFileSync(ARQ_CALENDARIO, html);
  // Cópia para o site (GitHub Pages): pasta docs/
  fs.mkdirSync(path.join(RAIZ, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, 'docs', 'index.html'), html);
  return ARQ_CALENDARIO;
}

export function abrirNoNavegador(arquivo = ARQ_CALENDARIO) {
  const cmd =
    process.platform === 'win32' ? `start "" "${arquivo}"`
    : process.platform === 'darwin' ? `open "${arquivo}"`
    : process.env.PREFIX?.includes('com.termux') ? `termux-open "${arquivo}"`
    : `xdg-open "${arquivo}"`;
  exec(cmd, () => {});
}
