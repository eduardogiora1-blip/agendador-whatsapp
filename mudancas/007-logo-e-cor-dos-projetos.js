// Logo e cor de cada projeto (Goiano, Mauro…), definidos pelo administrador e usados em todo o Agendador.
const fs = require('fs');

// ---------- servidor ----------
let s = fs.readFileSync('server.js', 'utf8');
if (!s.includes('/api/projetos')) {
  const marca = "  // ---------- Administração de contas ----------\n";
  if (!s.includes(marca)) throw new Error('marca do servidor não encontrada');
  const COD = String.raw`  // ---------- Projetos: logo e cor ----------
  const PROJ_FILE = path.join(DATA_DIR, 'projetos.json');
  const PROJ_DIR = path.join(DATA_DIR, 'projetos');
  fs.mkdirSync(PROJ_DIR, { recursive: true });
  const lerProj = () => { try { return JSON.parse(fs.readFileSync(PROJ_FILE, 'utf8')) || {}; } catch { return {}; } };
  const salvarProj = (p) => { fs.writeFileSync(PROJ_FILE + '.tmp', JSON.stringify(p, null, 2)); fs.renameSync(PROJ_FILE + '.tmp', PROJ_FILE); };
  const chaveOk = (k) => /^[\p{L}\p{N}_-]{1,40}$/u.test(k);
  const uploadLogo = multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, PROJ_DIR),
      filename: (req, file, cb) => cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase()),
    }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => cb(null, /^image\//.test(file.mimetype)),
  });
  app.get('/api/projetos', (req, res) => {
    const p = lerProj(), out = {};
    for (const [k, v] of Object.entries(p)) out[k] = { cor: v.cor || null, logo: !!v.logo, v: v.v || 0 };
    res.json(out);
  });
  app.post('/api/projetos/:chave', soAdmin, uploadLogo.single('logo'), (req, res) => {
    const k = String(req.params.chave || '');
    if (!chaveOk(k)) { if (req.file) fs.rm(req.file.path, () => {}); return res.status(400).json({ erro: 'Projeto inválido' }); }
    const p = lerProj(), it = p[k] || {};
    if (req.body && /^#[0-9a-fA-F]{6}$/.test(req.body.cor || '')) it.cor = req.body.cor.toLowerCase();
    if (req.body && req.body.cor === '') delete it.cor;
    if (req.file || (req.body && req.body.tirarLogo === '1')) { if (it.logo) fs.rm(path.join(PROJ_DIR, path.basename(it.logo)), () => {}); delete it.logo; }
    if (req.file) it.logo = req.file.filename;
    it.v = Date.now();
    p[k] = it;
    salvarProj(p);
    res.json({ cor: it.cor || null, logo: !!it.logo, v: it.v });
  });
  app.get('/api/projetos/:chave/logo', (req, res) => {
    const it = lerProj()[String(req.params.chave || '')];
    if (!it || !it.logo) return res.status(404).send('sem logo');
    res.set('Cache-Control', 'private, max-age=31536000');
    res.sendFile(path.join(PROJ_DIR, path.basename(it.logo)));
  });

`;
  s = s.replace(marca, COD + marca);
  fs.writeFileSync('server.js', s);
  console.log('servidor: projetos adicionados');
}

// ---------- tela ----------
const ARQ = 'public/index.html';
let h = fs.readFileSync(ARQ, 'utf8');
if (h.includes('/* projetos-007 */')) { console.log('tela já tinha'); process.exit(0); }

const CSS = String.raw`
  /* projetos-007 */
  .fp-av.com-logo, .p-av.com-logo { background:#fff; border:1px solid var(--linha); padding:0; overflow:hidden; }
  .fp-av img, .p-av img { width:100%; height:100%; object-fit:cover; display:block; }
  .proj-tag { display:inline-flex; align-items:center; gap:5px; }
  .proj-tag img { width:15px; height:15px; border-radius:4px; object-fit:cover; background:#fff; margin-left:-3px; }
  .proj i.com-logo { width:16px; height:16px; border-radius:5px; overflow:hidden; background:#fff !important; }
  .proj i.com-logo img { width:100%; height:100%; object-fit:cover; display:block; }
  .caixa > header .btn-proj { margin-left:auto; }
  .p-lista { display:grid; gap:10px; }
  .p-linha { display:flex; align-items:center; gap:12px; padding:10px 12px; border:1px solid var(--linha); border-radius:14px; flex-wrap:wrap; }
  .p-av { width:42px; height:42px; border-radius:12px; display:grid; place-items:center; color:#fff; font-weight:800; font-size:18px; flex:none; }
  .p-nome { font-weight:700; min-width:90px; }
  .p-cores { display:flex; gap:5px; flex-wrap:wrap; margin-left:auto; align-items:center; }
  .p-cor { width:22px; height:22px; border-radius:50%; border:2px solid var(--painel); box-shadow:0 0 0 1px var(--linha-forte); cursor:pointer; padding:0; }
  .p-cor[aria-pressed=true] { box-shadow:0 0 0 2px var(--tinta); }
  .p-cores input[type=color] { width:28px; height:26px; border:1px solid var(--linha-forte); border-radius:8px; padding:1px; background:var(--painel); cursor:pointer; }
  .p-acoes { display:flex; gap:6px; flex-basis:100%; justify-content:flex-end; }
  .p-acoes label.btn { position:relative; overflow:hidden; }
  .p-acoes label.btn input { position:absolute; inset:0; opacity:0; cursor:pointer; }
`;

const DLG = String.raw`
<dialog class="painel-conta" id="dlgProjetos" aria-labelledby="pjTitulo">
  <div class="pc-topo"><h2 id="pjTitulo">Logo e cor dos projetos</h2><button type="button" class="btn pequeno" id="fecharProjetos">Fechar</button></div>
  <section class="pc-sec">
    <p class="sub">A logo e a cor aparecem na fila, na Programação e nos filtros. Para um projeto novo aparecer aqui, ele precisa ter ao menos uma mensagem ou tarefa (ou um grupo com o nome dele).</p>
    <div class="p-lista" id="pjLista"></div>
    <span class="pc-msg" id="pjMsg" role="status"></span>
  </section>
</dialog>
`;

const JS = String.raw`
/* ---------- logo e cor dos projetos ---------- */
const PALETA = ['#0f9d6e', '#16a34a', '#65a30d', '#ca8a04', '#ea580c', '#dc2626', '#db2777', '#7c3aed', '#4f46e5', '#2563eb', '#0891b2', '#0d9488', '#111827'];
function logoProjeto(k) { const c = projetosCfg[k]; return c && c.logo ? '/api/projetos/' + encodeURIComponent(k) + '/logo?v=' + c.v : null; }
function avatarProjeto(k, nome, cls) {
  const url = logoProjeto(k);
  if (url) return '<span class="' + cls + ' com-logo"><img src="' + url + '" alt=""></span>';
  return '<span class="' + cls + '" style="background:' + corProjeto(k) + '">' + esc(String(nome || '?').charAt(0).toUpperCase()) + '</span>';
}
function tagProjeto(k, nome) {
  const url = logoProjeto(k);
  return '<span class="proj-tag" style="background:' + corProjeto(k) + '">' + (url ? '<img src="' + url + '" alt="">' : '') + esc(nome) + '</span>';
}
function miniProjeto(k) {
  const url = logoProjeto(k);
  return url ? '<i class="com-logo"><img src="' + url + '" alt=""></i>' : '<i style="background:' + corProjeto(k) + '"></i>';
}
async function carregarProjetos(redesenhar) {
  try { projetosCfg = await json('/api/projetos'); } catch { return; }
  if (redesenhar) { desenharFila(); if (typeof desenharProg === 'function') desenharProg(); }
}
function projetosConhecidos() {
  const m = new Map();
  const add = (nome) => { if (!nome) return; const k = chaveProjeto(nome); if (!m.has(k)) m.set(k, nomeProjeto(nome)); };
  (mensagens || []).forEach(x => add(x.destinoNome));
  ((typeof prog !== 'undefined' && prog.itens) || []).forEach(x => add(x.projeto));
  ((typeof prog !== 'undefined' && prog.automaticas) || []).forEach(x => add(x.destinoNome));
  (conversas || []).filter(c => c.grupo && c.tipo !== 'pai').forEach(c => add(c.nome));
  return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'));
}
function desenharProjetosCfg() {
  const lista = projetosConhecidos();
  $('pjLista').innerHTML = lista.length ? lista.map(([k, nome]) => {
    const atual = corProjeto(k);
    return '<div class="p-linha" data-k="' + esc(k) + '">' + avatarProjeto(k, nome, 'p-av') + '<span class="p-nome">' + esc(nome) + '</span>' +
      '<div class="p-cores">' + PALETA.map(c => '<button type="button" class="p-cor" data-cor="' + c + '" style="background:' + c + '" aria-pressed="' + (c === atual) + '" title="' + c + '"></button>').join('') +
      '<input type="color" value="' + atual + '" title="Outra cor"></div>' +
      '<div class="p-acoes"><label class="btn pequeno">' + IC('imagem') + (logoProjeto(k) ? 'Trocar logo' : 'Colocar logo') + '<input type="file" accept="image/*"></label>' +
      (logoProjeto(k) ? '<button type="button" class="btn pequeno fantasma perigo" data-tirar="1">Tirar logo</button>' : '') +
      ((projetosCfg[k] || {}).cor ? '<button type="button" class="btn pequeno fantasma" data-padrao="1">Cor padrão</button>' : '') + '</div></div>';
  }).join('') : '<p class="sub">Nenhum projeto ainda.</p>';
}
async function salvarProjeto(k, campos) {
  const fd = new FormData();
  for (const [a, b] of Object.entries(campos)) fd.append(a, b);
  try {
    projetosCfg[k] = await json('/api/projetos/' + encodeURIComponent(k), { method: 'POST', body: fd });
    pcMsg('pjMsg', 'Salvo.', 'ok');
  } catch (e) { pcMsg('pjMsg', e.message, 'erro'); }
  desenharProjetosCfg(); desenharFila(); if (vista === 'prog') desenharProg();
}
$('pjLista').addEventListener('click', (e) => {
  const linha = e.target.closest('.p-linha'); if (!linha) return;
  const k = linha.dataset.k, b = e.target.closest('button'); if (!b) return;
  if (b.dataset.cor) salvarProjeto(k, { cor: b.dataset.cor });
  else if (b.dataset.tirar) salvarProjeto(k, { tirarLogo: '1' });
  else if (b.dataset.padrao) salvarProjeto(k, { cor: '' });
});
$('pjLista').addEventListener('change', (e) => {
  const linha = e.target.closest('.p-linha'); if (!linha) return;
  const k = linha.dataset.k;
  if (e.target.type === 'color') salvarProjeto(k, { cor: e.target.value });
  else if (e.target.type === 'file' && e.target.files[0]) salvarProjeto(k, { logo: e.target.files[0] });
});
function abrirProjetos() { pcMsg('pjMsg', ''); desenharProjetosCfg(); $('dlgProjetos').showModal(); }
$('fecharProjetos').onclick = () => $('dlgProjetos').close();
$('dlgProjetos').addEventListener('click', (e) => { if (e.target === $('dlgProjetos')) $('dlgProjetos').close(); });
$('btnProjetos').onclick = abrirProjetos;
carregarProjetos(true);
setInterval(() => carregarProjetos(false), 60000);
`;

const trocas = [
  ['function corProjeto(chave) {', 'let projetosCfg = {};\nfunction corProjeto(chave) {\n  if (projetosCfg[chave] && projetosCfg[chave].cor) return projetosCfg[chave].cor;'],
  ["'<span class=\"fp-av\">' + esc(b.nome.charAt(0)) + '</span>", "avatarProjeto(k, b.nome, 'fp-av') + '"],
  ["<span class=\"proj-tag\" style=\"background:' + cor + '\">' + esc(nomeProjeto(t.projeto)) + '</span>'", "' + tagProjeto(k, nomeProjeto(t.projeto))"],
  ["<span class=\"proj-tag\" style=\"background:' + corProjeto(k) + '\">' + esc(nomeProjeto(a.destinoNome)) + '</span>'", "' + tagProjeto(k, nomeProjeto(a.destinoNome))"],
  ["<i style=\"background:' + corProjeto(k) + '\"></i>'", "' + miniProjeto(k)"],
  ['<h2 id="tFila">Fila de mensagens</h2></header>', '<h2 id="tFila">Fila de mensagens</h2><button type="button" class="btn pequeno fantasma btn-proj" id="btnProjetos" title="Logo e cor dos projetos"><svg class="ic" viewBox="0 0 24 24"><circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 3a9 9 0 000 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A4.7 4.7 0 0022 9.7C22 5.9 17.5 3 12 3z"/></svg>Logo e cor</button></header>'],
];
for (const [a, b] of trocas) { if (!h.includes(a)) throw new Error('não achei: ' + a.slice(0, 70)); h = h.split(a).join(b); }
h = h.replace('</style>', CSS + '</style>');
h = h.replace('<div class="conexao" id="blocoConexao"', DLG + '\n<div class="conexao" id="blocoConexao"');
const marcaIni = 'mudou();\ncarregarEu();';
if (!h.includes(marcaIni)) throw new Error('não achei a inicialização');
h = h.replace(marcaIni, JS + '\n' + marcaIni);
fs.writeFileSync(ARQ, h);
console.log('tela: logo e cor dos projetos');
