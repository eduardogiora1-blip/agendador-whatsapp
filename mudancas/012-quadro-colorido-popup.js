// Quadro da Programação: cards um embaixo do outro, card todo na cor do projeto,
// blocos clicáveis que abrem um pop-up com a descrição.
const fs = require('fs');
const ARQ = 'public/index.html';
let h = fs.readFileSync(ARQ, 'utf8');
if (h.includes('id="qPop"')) { console.log('já tinha'); process.exit(0); }

const POPUP = String.raw`<dialog id="qPop" class="qpop"><div class="qpop-in">
    <div class="qpop-cab"><span class="qpop-proj" id="qPopProj"></span><h3 id="qPopTit"></h3><span class="qpop-hora" id="qPopHora"></span><button type="button" class="qpop-x" id="qPopX" aria-label="Fechar">×</button></div>
    <div class="qpop-corpo" id="qPopDesc"></div>
    <div class="qpop-pe"><button type="button" class="btn" id="qPopCopiar"></button><button type="button" class="btn principal" id="qPopOk">Fechar</button></div>
  </div></dialog>
  `;

const CSS = String.raw`
  /* quadro-012 */
  .q-grade { grid-template-columns:1fr !important; gap:20px; }
  .qc-cheio { background:var(--cor); border:0 !important; color:#fff; box-shadow:0 14px 34px -16px var(--cor); }
  .qc-cheio .qc-cab { padding:20px 22px 6px; }
  .qc-cheio .qc-cab h3 { color:#fff; font-size:20px; font-weight:800; letter-spacing:.01em; }
  .qc-cheio .qc-logo { width:50px; height:50px; border:2px solid rgba(255,255,255,.4); }
  .qc-n { font-size:12.5px; font-weight:700; padding:4px 11px; border-radius:999px; background:rgba(255,255,255,.18); color:#fff; white-space:nowrap; }
  .qb-grade { display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:12px; padding:12px 22px 22px; }
  .qb { display:flex; flex-direction:column; align-items:flex-start; gap:10px; padding:16px; border-radius:16px; border:1px solid rgba(255,255,255,.25); background:rgba(255,255,255,.13); color:#fff; text-align:left; cursor:pointer; transition:transform .15s, background .15s; font:inherit; }
  .qb:hover { background:rgba(255,255,255,.22); transform:translateY(-2px); }
  .qb-hora { display:inline-flex; align-items:center; gap:6px; font-weight:800; font-size:13px; padding:4px 11px; border-radius:999px; background:#fff; color:var(--cor); }
  .qb-hora .ic, .qb-mais .ic { width:14px; height:14px; }
  .qb-tit { font-size:17px; font-weight:700; line-height:1.25; }
  .qb-mais { font-size:12.5px; opacity:.85; display:inline-flex; align-items:center; gap:5px; margin-top:auto; }
  .qc-vazio { padding:4px 22px 22px; opacity:.85; }
  .qpop { padding:0; border:0; border-radius:20px; width:min(560px, calc(100vw - 32px)); background:var(--painel); color:var(--tinta); box-shadow:0 30px 80px -20px rgba(0,0,0,.5); }
  .qpop::backdrop { background:rgba(15,23,42,.55); backdrop-filter:blur(3px); }
  .qpop-cab { background:var(--cor); color:#fff; padding:20px 22px; position:relative; display:grid; gap:8px; }
  .qpop-proj { font-size:12px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; opacity:.85; padding-right:40px; }
  .qpop-cab h3 { margin:0; font-size:22px; color:#fff; padding-right:40px; }
  .qpop-hora { justify-self:start; font-weight:800; font-size:13px; padding:4px 11px; border-radius:999px; background:#fff; color:var(--cor); }
  .qpop-x { position:absolute; top:14px; right:14px; width:34px; height:34px; border-radius:10px; border:0; background:rgba(255,255,255,.22); color:#fff; font-size:22px; line-height:1; cursor:pointer; }
  .qpop-corpo { padding:20px 22px; white-space:pre-wrap; word-break:break-word; font-size:15.5px; line-height:1.55; max-height:55vh; overflow:auto; }
  .qpop-corpo.vazia { color:var(--mudo); font-style:italic; }
  .qpop-pe { display:flex; justify-content:flex-end; gap:10px; padding:0 22px 20px; }
`;

const VISUAL = String.raw`function cardVisual(c) {
  const itens = (c.itens || []).filter(i => (i.texto || i.hora || '').trim());
  return '<article class="qc qc-cheio" style="--cor:' + c.cor + '"><header class="qc-cab">' + logoCard(c) + '<h3>' + esc(c.titulo || 'Sem título') + '</h3>' +
    '<span class="qc-n">' + itens.length + (itens.length === 1 ? ' bloco' : ' blocos') + '</span></header>' +
    (itens.length ? '<div class="qb-grade">' + itens.map(i =>
      '<button type="button" class="qb" data-qi="' + esc(i.id) + '">' +
      (i.hora ? '<span class="qb-hora">' + IC('qrelogio') + esc(i.hora) + '</span>' : '') +
      '<span class="qb-tit">' + esc(i.texto || '') + '</span>' +
      ((i.descricao || '').trim() ? '<span class="qb-mais">' + IC('qolho') + 'Ver descrição</span>' : '') +
      '</button>').join('') + '</div>' : '<div class="qc-vazio">Nenhum bloco ainda.</div>') +
    '</article>';
}
`;

const JS = String.raw`
/* ---------- pop-up dos blocos do quadro ---------- */
ICONES.qrelogio = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
ICONES.qolho = '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
function abrirItemQ(id) {
  let card = null, it = null;
  for (const c of quadro.cards || []) { const x = (c.itens || []).find(i => i.id === id); if (x) { card = c; it = x; break; } }
  if (!it) return;
  const d = $('qPop');
  d.style.setProperty('--cor', card.cor);
  $('qPopProj').textContent = card.titulo || '';
  $('qPopTit').textContent = it.texto || '';
  $('qPopHora').textContent = it.hora || '';
  $('qPopHora').hidden = !it.hora;
  const tem = !!(it.descricao || '').trim();
  $('qPopDesc').textContent = tem ? it.descricao : 'Sem descrição ainda.' + (quadro.podeEditar ? ' Clique em "Editar" para escrever uma.' : '');
  $('qPopDesc').classList.toggle('vazia', !tem);
  $('qPopCopiar').hidden = !tem;
  $('qPopCopiar').innerHTML = IC('copiar') + 'Copiar texto';
  $('qPopCopiar').onclick = async () => { try { await navigator.clipboard.writeText(it.descricao); $('qPopCopiar').innerHTML = IC('check') + 'Copiado!'; } catch {} };
  if (d.showModal) d.showModal(); else d.setAttribute('open', '');
}
$('qPopOk').onclick = $('qPopX').onclick = () => $('qPop').close();
$('qPop').addEventListener('click', (e) => { if (e.target === $('qPop')) $('qPop').close(); });
`;

function trocar(a, b) { if (h.split(a).length !== 2) throw new Error('não achei (ou repetido): ' + a.slice(0, 60)); h = h.replace(a, b); }
trocar('<div class="q-grade" id="qLista">', POPUP + '<div class="q-grade" id="qLista">');
trocar('</style>', CSS + '</style>');
trocar("  if (b.dataset.qi) { abertosQ.has(b.dataset.qi) ? abertosQ.delete(b.dataset.qi) : abertosQ.add(b.dataset.qi); desenharQuadro(); return; }", "  if (b.dataset.qi) { abrirItemQ(b.dataset.qi); return; }");
const i0 = h.indexOf('function cardVisual(c) {'), i1 = h.indexOf('function cardEdicao(c, ci) {');
if (i0 < 0 || i1 < i0) throw new Error('não achei cardVisual');
h = h.slice(0, i0) + VISUAL + h.slice(i1);
trocar('mudou();\ncarregarEu();', JS + '\nmudou();\ncarregarEu();');
fs.writeFileSync(ARQ, h);
console.log('quadro colorido com pop-up');
