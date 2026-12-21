// Projetos: renomear (nome de exibição) e excluir da lista (ocultar), com opção de restaurar.
const fs = require('fs');

let s = fs.readFileSync('server.js', 'utf8');
if (!s.includes('it.oculto')) {
  const trocasS = [
    ["    if (req.body && req.body.cor === '') delete it.cor;\n",
     "    if (req.body && req.body.cor === '') delete it.cor;\n    if (req.body && typeof req.body.nome === 'string') { const n = req.body.nome.trim().slice(0, 40); if (n) it.nome = n; else delete it.nome; }\n    if (req.body && req.body.oculto === '1') it.oculto = true;\n    if (req.body && req.body.oculto === '0') delete it.oculto;\n"],
    ["out[k] = { cor: v.cor || null, logo: !!v.logo, v: v.v || 0 };", "out[k] = { cor: v.cor || null, logo: !!v.logo, v: v.v || 0, nome: v.nome || null, oculto: !!v.oculto };"],
    ["res.json({ cor: it.cor || null, logo: !!it.logo, v: it.v });", "res.json({ cor: it.cor || null, logo: !!it.logo, v: it.v, nome: it.nome || null, oculto: !!it.oculto });"],
  ];
  for (const [a, b] of trocasS) { if (!s.includes(a)) throw new Error('servidor: não achei ' + a.slice(0, 60)); s = s.replace(a, b); }
  fs.writeFileSync('server.js', s);
  console.log('servidor ok');
}

const ARQ = 'public/index.html';
let h = fs.readFileSync(ARQ, 'utf8');
if (h.includes('/* projetos-008 */')) { console.log('tela já tinha'); process.exit(0); }
const trocas = [
  ['function nomeProjeto(nome) {', 'function nomeProjeto(nome) {\n  const kk = chaveProjeto(nome); if (projetosCfg[kk] && projetosCfg[kk].nome) return projetosCfg[kk].nome;'],
  ["const lista = projetosConhecidos();\n  $('pjLista').innerHTML = lista.length ?",
   "const todos = projetosConhecidos(); const ocultos = todos.filter(([k]) => (projetosCfg[k] || {}).oculto); const lista = todos.filter(([k]) => mostrarOcultos || !(projetosCfg[k] || {}).oculto);\n  $('pjLista').innerHTML = lista.length ?"],
  ["'<span class=\"p-nome\">' + esc(nome) + '</span>' +",
   "'<span class=\"p-nome\">' + esc(nome) + ((projetosCfg[k] || {}).oculto ? ' <span class=\"tag perdida\">excluído</span>' : '') + '</span><button type=\"button\" class=\"ib\" data-renomear=\"1\" title=\"Renomear\">' + IC('editar') + '</button>' + ((projetosCfg[k] || {}).oculto ? '<button type=\"button\" class=\"ib verde\" data-restaurar=\"1\" title=\"Restaurar\">' + IC('check') + '</button>' : '<button type=\"button\" class=\"ib perigo\" data-excluir=\"1\" title=\"Excluir da lista\">' + IC('apagar') + '</button>') +"],
  ["}).join('') : '<p class=\"sub\">Nenhum projeto ainda.</p>';",
   "}).join('') : '<p class=\"sub\">Nenhum projeto ainda.</p>';\n  if (ocultos.length) $('pjLista').insertAdjacentHTML('beforeend', '<button type=\"button\" class=\"btn pequeno fantasma\" data-ocultos=\"1\">' + (mostrarOcultos ? 'Esconder os excluídos' : 'Mostrar os excluídos (' + ocultos.length + ')') + '</button>');"],
  ["function abrirProjetos() {",
   "let mostrarOcultos = false;\n$('pjLista').addEventListener('click', (e) => {\n  const b = e.target.closest('button'); if (!b) return;\n  if (b.dataset.ocultos) { mostrarOcultos = !mostrarOcultos; desenharProjetosCfg(); return; }\n  const linha = b.closest('.p-linha'); if (!linha) return;\n  const k = linha.dataset.k, nomeAtual = linha.querySelector('.p-nome').firstChild.textContent.trim();\n  if (b.dataset.renomear) { const n = prompt('Novo nome para \"' + nomeAtual + '\" (deixe vazio para voltar ao nome original):', nomeAtual); if (n === null) return; salvarProjeto(k, { nome: n.trim() }); }\n  else if (b.dataset.excluir) { if (!confirm('Excluir \"' + nomeAtual + '\" da lista de projetos?\\n\\nAs mensagens e tarefas NÃO são apagadas: ele só some desta lista e perde a logo, a cor e o nome personalizado. Dá para restaurar depois.')) return; salvarProjeto(k, { oculto: '1', cor: '', nome: '', tirarLogo: '1' }); }\n  else if (b.dataset.restaurar) salvarProjeto(k, { oculto: '0' });\n});\nfunction abrirProjetos() { mostrarOcultos = false;"],
  ['</style>', '  /* projetos-008 */\n  .p-linha .ib { width:30px; height:30px; }\n  .p-nome { display:flex; align-items:center; gap:6px; }\n  #pjLista > .btn { justify-self:start; }\n</style>'],
];
for (const [a, b] of trocas) { if (!h.includes(a)) throw new Error('tela: não achei ' + a.slice(0, 60)); h = h.replace(a, b); }
fs.writeFileSync(ARQ, h);
console.log('tela ok: renomear e excluir projetos');
