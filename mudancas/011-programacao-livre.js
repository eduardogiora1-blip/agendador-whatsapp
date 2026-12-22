// Programação livre: quadro de cards que o administrador escreve do jeito que quiser
// (título, cor, logo, linhas com horário e texto, descrição que abre ao clicar). Sem checklist.
const fs = require('fs');

let s = fs.readFileSync('server.js', 'utf8');
if (!s.includes('/api/quadro')) {
  const marca = "  // ---------- Administração de contas ----------\n";
  if (!s.includes(marca)) throw new Error('marca do servidor não encontrada');
  const COD = String.raw`  // ---------- Quadro da Programação (livre, editado pelo admin) ----------
  const QUADRO_FILE = path.join(DATA_DIR, 'quadro.json');
  const lerQuadro = () => { try { return JSON.parse(fs.readFileSync(QUADRO_FILE, 'utf8')); } catch { return { cards: [] }; } };
  app.get('/api/quadro', (req, res) => res.json(Object.assign({ cards: [] }, lerQuadro(), { podeEditar: !!req.conta.admin })));
  app.put('/api/quadro', soAdmin, (req, res) => {
    const b = req.body || {};
    const str = (v, m) => String(v == null ? '' : v).slice(0, m);
    const cards = (Array.isArray(b.cards) ? b.cards : []).slice(0, 60).map((c) => ({
      id: str(c.id, 40) || crypto.randomUUID(),
      titulo: str(c.titulo, 80),
      cor: /^#[0-9a-fA-F]{6}$/.test(c.cor || '') ? c.cor : '#0f9d6e',
      logo: str(c.logo, 40),
      itens: (Array.isArray(c.itens) ? c.itens : []).slice(0, 100).map((i) => ({
        id: str(i.id, 40) || crypto.randomUUID(), hora: str(i.hora, 20), texto: str(i.texto, 160), descricao: str(i.descricao, 4000),
      })),
    }));
    const q = { cards, atualizadoEm: Date.now(), por: req.conta.nome || req.conta.usuario };
    fs.writeFileSync(QUADRO_FILE + '.tmp', JSON.stringify(q, null, 2));
    fs.renameSync(QUADRO_FILE + '.tmp', QUADRO_FILE);
    res.json(q);
  });

`;
  s = s.replace(marca, COD + marca);
  fs.writeFileSync('server.js', s);
  console.log('servidor: quadro adicionado');
}

const ARQ = 'public/index.html';
let h = fs.readFileSync(ARQ, 'utf8');
if (h.includes('id="qLista"')) { console.log('tela já tinha'); process.exit(0); }

const MARKUP = String.raw`
  <div class="hero"><div><h1>Programação</h1><p>O que deve ser enviado em cada horário. Clique numa linha para ver os detalhes.</p></div>
    <div class="hero-acoes"><span class="q-info" id="qInfo"></span><button type="button" class="btn" id="qNovo" hidden></button><button type="button" class="btn" id="qEditar" hidden></button></div></div>
  <div class="q-grade" id="qLista"><div class="vazio-fila">Carregando…</div></div>
  <div id="progAntigo" hidden>
`;

const CSS = String.raw`
  /* quadro-011 */
  #navProgN { display:none !important; }
  .q-info { font-size:13px; color:var(--mudo); }
  .q-grade { display:grid; grid-template-columns:repeat(auto-fill, minmax(330px, 1fr)); gap:18px; align-items:start; }
  .qc { background:var(--painel); border:1px solid var(--linha); border-radius:18px; box-shadow:var(--sombra); overflow:hidden; border-top:5px solid var(--cor); }
  .qc-cab { display:flex; align-items:center; gap:12px; padding:16px 18px 8px; }
  .qc-cab h3 { margin:0; font-size:17px; letter-spacing:-.01em; flex:1; }
  .qc-logo { width:40px; height:40px; border-radius:12px; flex:none; }
  .qc-logo.com-logo { background:#fff; border:1px solid var(--linha); overflow:hidden; }
  .qc-logo img { width:100%; height:100%; object-fit:cover; display:block; }
  .qc-itens { list-style:none; margin:0; padding:4px 10px 12px; }
  .qi + .qi { border-top:1px dashed var(--linha); }
  .qi-linha { width:100%; display:flex; align-items:center; gap:12px; padding:11px 10px; border:0; background:none; border-radius:12px; cursor:pointer; text-align:left; color:var(--tinta); font-size:15.5px; }
  .qi-linha:hover:not(:disabled) { background:var(--painel2); }
  .qi-linha:disabled { cursor:default; color:var(--tinta); }
  .qi-hora { font-weight:800; font-size:13px; padding:3px 10px; border-radius:8px; background:var(--cor); color:#fff; min-width:64px; text-align:center; font-variant-numeric:tabular-nums; flex:none; }
  .qi-txt { flex:1; font-weight:600; }
  .qi-chev { color:var(--mudo); transition:transform .2s; }
  .qi.aberto .qi-chev { transform:rotate(180deg); }
  .qi-desc { margin:0 10px 12px 86px; padding:10px 12px; border-radius:10px; background:var(--painel2); border:1px solid var(--linha); white-space:pre-wrap; word-break:break-word; color:var(--suave); font-size:14px; display:grid; gap:8px; }
  .qi-desc .btn { justify-self:start; }
  @media (max-width:520px) { .qi-desc { margin-left:10px; } }
  .qc.editando .qc-titulo { flex:1; font-size:16px; font-weight:700; border-style:dashed; padding:8px 10px; }
  .qc-opcoes { display:flex; gap:10px; align-items:center; flex-wrap:wrap; padding:0 18px 12px; }
  .qc-opcoes .p-cores { margin-left:0; }
  .qc-opcoes select { width:auto; padding:6px 10px; font-size:13px; }
  .qe-itens { display:grid; gap:10px; padding:2px 18px 10px; }
  .qe { padding:10px; border:1px solid var(--linha); border-radius:12px; background:var(--painel2); display:grid; gap:8px; }
  .qe-linha { display:flex; gap:8px; align-items:center; }
  .qe-linha .qe-hora { width:92px; flex:none; }
  .qe-linha .qe-txt { flex:1; min-width:0; }
  .qe textarea.qe-desc { min-height:60px; font-size:14px; }
  .qc.editando > .btn { margin:0 18px 16px; }
`;

const JS = String.raw`
/* ---------- quadro da programação (livre) ---------- */
ICONES.mais = '<path d="M12 5v14M5 12h14"/>';
const SETA_CIMA = '<svg class="ic" viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
let quadro = { cards: [] }, editandoQuadro = false, salvarTimer = null, abertosQ = new Set();
const uidQ = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
async function carregarQuadro() {
  try { quadro = await json('/api/quadro'); }
  catch (e) { $('qLista').innerHTML = '<div class="caixa vazio-fila"><strong>Não consegui carregar</strong>' + esc(e.message) + '</div>'; return; }
  desenharQuadro();
}
function logoCard(c) {
  const url = c.logo ? logoProjeto(c.logo) : null;
  return url ? '<span class="qc-logo com-logo"><img src="' + url + '" alt=""></span>' : '<span class="qc-logo" style="background:' + c.cor + '"></span>';
}
function desenharQuadro() {
  $('qEditar').hidden = !quadro.podeEditar;
  $('qEditar').innerHTML = editandoQuadro ? IC('check') + 'Concluir' : IC('editar') + 'Editar';
  $('qEditar').classList.toggle('principal', editandoQuadro);
  $('qNovo').hidden = !editandoQuadro;
  $('qNovo').innerHTML = IC('mais') + 'Novo card';
  if (!/Salv/.test($('qInfo').textContent)) $('qInfo').textContent = quadro.atualizadoEm && editandoQuadro ? 'Atualizado ' + quandoTexto(quadro.atualizadoEm) : '';
  const cards = quadro.cards || [];
  if (!cards.length) {
    $('qLista').innerHTML = '<div class="caixa vazio-fila"><div class="vz-ic">' + IC('calendario') + '</div><strong>Nada na programação ainda</strong>' + (quadro.podeEditar ? (editandoQuadro ? 'Clique em "Novo card".' : 'Clique em "Editar" para montar a programação.') : '') + '</div>';
    return;
  }
  $('qLista').innerHTML = cards.map((c, ci) => editandoQuadro ? cardEdicao(c, ci) : cardVisual(c)).join('');
}
function cardVisual(c) {
  return '<article class="qc" style="--cor:' + c.cor + '"><header class="qc-cab">' + logoCard(c) + '<h3>' + esc(c.titulo || 'Sem título') + '</h3></header><ul class="qc-itens">' +
    (c.itens || []).filter(i => (i.texto || i.hora || '').trim()).map(i => {
      const tem = !!(i.descricao || '').trim(), ab = abertosQ.has(i.id);
      return '<li class="qi' + (ab ? ' aberto' : '') + '"><button type="button" class="qi-linha" data-qi="' + esc(i.id) + '"' + (tem ? '' : ' disabled') + '>' +
        (i.hora ? '<span class="qi-hora">' + esc(i.hora) + '</span>' : '') + '<span class="qi-txt">' + esc(i.texto) + '</span>' +
        (tem ? '<svg class="ic qi-chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>' : '') + '</button>' +
        (tem && ab ? '<div class="qi-desc">' + esc(i.descricao) + '<button type="button" class="btn pequeno" data-qcopiar="' + esc(i.id) + '">' + IC('copiar') + 'Copiar</button></div>' : '') + '</li>';
    }).join('') + '</ul></article>';
}
function cardEdicao(c, ci) {
  const logos = Object.entries(projetosCfg || {}).filter(([k, v]) => v.logo && !v.oculto);
  return '<article class="qc editando" style="--cor:' + c.cor + '" data-ci="' + ci + '">' +
    '<header class="qc-cab">' + logoCard(c) + '<input type="text" class="qc-titulo" data-campo="titulo" value="' + esc(c.titulo) + '" placeholder="Título (ex.: GOIANO PREMIAÇÕES)">' +
    '<button type="button" class="ib" data-acao="subirCard" title="Mover para cima">' + SETA_CIMA + '</button><button type="button" class="ib perigo" data-acao="apagarCard" title="Apagar card">' + IC('apagar') + '</button></header>' +
    '<div class="qc-opcoes"><div class="p-cores">' + PALETA.map(x => '<button type="button" class="p-cor" data-acao="cor" data-cor="' + x + '" style="background:' + x + '" aria-pressed="' + (x === c.cor) + '"></button>').join('') + '</div>' +
    (logos.length ? '<select data-campo="logo"><option value="">Sem logo</option>' + logos.map(([k]) => '<option value="' + esc(k) + '"' + (c.logo === k ? ' selected' : '') + '>Logo: ' + esc(nomeProjeto(k)) + '</option>').join('') + '</select>' : '') + '</div>' +
    '<div class="qe-itens">' + (c.itens || []).map((i, ii) =>
      '<div class="qe" data-ii="' + ii + '"><div class="qe-linha"><input type="text" class="qe-hora" data-icampo="hora" value="' + esc(i.hora) + '" placeholder="08hrs">' +
      '<input type="text" class="qe-txt" data-icampo="texto" value="' + esc(i.texto) + '" placeholder="O que mandar (ex.: Bom dia)">' +
      '<button type="button" class="ib" data-acao="subirItem" title="Subir">' + SETA_CIMA + '</button><button type="button" class="ib perigo" data-acao="apagarItem" title="Apagar linha">' + IC('apagar') + '</button></div>' +
      '<textarea class="qe-desc" data-icampo="descricao" placeholder="Descrição que aparece ao clicar (opcional)">' + esc(i.descricao) + '</textarea></div>').join('') + '</div>' +
    '<button type="button" class="btn pequeno fantasma" data-acao="addItem">' + IC('mais') + 'Adicionar linha</button></article>';
}
function agendarSalvarQ() { $('qInfo').textContent = 'Salvando…'; clearTimeout(salvarTimer); salvarTimer = setTimeout(salvarQuadro, 700); }
async function salvarQuadro() {
  try { const r = await enviarJSON('/api/quadro', 'PUT', { cards: quadro.cards || [] }); quadro.atualizadoEm = r.atualizadoEm; $('qInfo').textContent = 'Salvo ✓'; }
  catch (e) { $('qInfo').textContent = 'Erro ao salvar: ' + e.message; }
}
$('qLista').addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.qi) { abertosQ.has(b.dataset.qi) ? abertosQ.delete(b.dataset.qi) : abertosQ.add(b.dataset.qi); desenharQuadro(); return; }
  if (b.dataset.qcopiar) {
    const it = (quadro.cards || []).flatMap(c => c.itens || []).find(i => i.id === b.dataset.qcopiar);
    try { await navigator.clipboard.writeText(it ? it.descricao : ''); b.innerHTML = IC('check') + 'Copiado!'; } catch {}
    return;
  }
  const card = b.closest('.qc'); if (!card || !b.dataset.acao) return;
  const ci = Number(card.dataset.ci), c = quadro.cards[ci], qe = b.closest('.qe'), ii = qe ? Number(qe.dataset.ii) : -1, a = b.dataset.acao;
  if (a === 'cor') c.cor = b.dataset.cor;
  else if (a === 'apagarCard') { if (!confirm('Apagar o card "' + (c.titulo || 'sem título') + '"?')) return; quadro.cards.splice(ci, 1); }
  else if (a === 'subirCard') { if (ci > 0) quadro.cards.splice(ci - 1, 0, quadro.cards.splice(ci, 1)[0]); }
  else if (a === 'addItem') { c.itens = c.itens || []; c.itens.push({ id: uidQ(), hora: '', texto: '', descricao: '' }); }
  else if (a === 'apagarItem') c.itens.splice(ii, 1);
  else if (a === 'subirItem') { if (ii > 0) c.itens.splice(ii - 1, 0, c.itens.splice(ii, 1)[0]); }
  desenharQuadro(); agendarSalvarQ();
  if (a === 'addItem') { const campos = $('qLista').querySelectorAll('.qc')[ci].querySelectorAll('.qe-hora'); if (campos.length) campos[campos.length - 1].focus(); }
});
$('qLista').addEventListener('input', (e) => {
  const el = e.target, card = el.closest('.qc'); if (!card || card.dataset.ci === undefined) return;
  const c = quadro.cards[Number(card.dataset.ci)];
  if (el.dataset.campo) { c[el.dataset.campo] = el.value; if (el.dataset.campo === 'logo') desenharQuadro(); }
  else if (el.dataset.icampo) { c.itens[Number(el.closest('.qe').dataset.ii)][el.dataset.icampo] = el.value; }
  else return;
  agendarSalvarQ();
});
$('qEditar').onclick = () => { editandoQuadro = !editandoQuadro; if (!editandoQuadro) { clearTimeout(salvarTimer); salvarQuadro(); } desenharQuadro(); };
$('qNovo').onclick = () => {
  quadro.cards = quadro.cards || [];
  quadro.cards.push({ id: uidQ(), titulo: '', cor: PALETA[quadro.cards.length % PALETA.length], logo: '', itens: [{ id: uidQ(), hora: '', texto: '', descricao: '' }] });
  desenharQuadro(); agendarSalvarQ();
  const t = $('qLista').querySelectorAll('.qc-titulo'); if (t.length) t[t.length - 1].focus();
};
const mostrarVistaOriginal = mostrarVista;
mostrarVista = function (v) { mostrarVistaOriginal(v); if (vista === 'prog' && !editandoQuadro) carregarQuadro(); };
setInterval(() => { if (vista === 'prog' && !editandoQuadro) carregarQuadro(); }, 30000);
carregarQuadro();
`;

const trocas = [
  ['<section id="vistaProg" hidden>', '<section id="vistaProg" hidden>' + MARKUP],
  ['  <div id="progLista"><div class="vazio-fila">Carregando…</div></div>\n</section>', '  <div id="progLista"><div class="vazio-fila">Carregando…</div></div>\n  </div>\n</section>'],
  ['</style>', CSS + '</style>'],
];
for (const [a, b] of trocas) { if (!h.includes(a)) throw new Error('não achei: ' + a.slice(0, 60)); h = h.replace(a, b); }
const marcaIni = 'mudou();\ncarregarEu();';
if (!h.includes(marcaIni)) throw new Error('não achei a inicialização');
h = h.replace(marcaIni, JS + '\n' + marcaIni);
fs.writeFileSync(ARQ, h);
console.log('tela: programação livre');
