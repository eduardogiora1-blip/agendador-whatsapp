// Fila de mensagens refeita: cada projeto em um bloco separado (cor, contagem, próxima),
// mensagens compactas em ordem de horário, separadas por dia; blocos podem ser recolhidos.
const fs = require('fs');
const ARQ = 'public/index.html';
let h = fs.readFileSync(ARQ, 'utf8');
if (h.includes('/* fila-006 */')) { console.log('já existia'); process.exit(0); }

const CSS = String.raw`
  /* fila-006 */
  #lista { padding:6px 0 14px; }
  .fp { margin:12px 16px 0; border:1px solid var(--linha); border-radius:14px; overflow:hidden; background:var(--painel); }
  .fp-cab { width:100%; display:flex; align-items:center; gap:10px; padding:11px 14px; border:0; border-bottom:1px solid var(--linha); background:color-mix(in srgb, var(--cor) 8%, var(--painel)); cursor:pointer; text-align:left; color:var(--tinta); }
  .fp-cab[aria-expanded=false] { border-bottom:0; }
  .fp-av { width:30px; height:30px; border-radius:9px; background:var(--cor); color:#fff; display:grid; place-items:center; font-weight:800; font-size:14px; flex:none; }
  .fp-nome { font-weight:700; font-size:15px; }
  .fp-n { font-size:12px; font-weight:700; color:var(--cor); background:color-mix(in srgb, var(--cor) 14%, transparent); padding:2px 9px; border-radius:99px; }
  .fp-prox { margin-left:auto; font-size:12.5px; color:var(--suave); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .fp-prox b { color:var(--tinta); font-weight:650; }
  .fp-chev { flex:none; color:var(--mudo); transition:transform .2s; }
  .fp-cab:not(:has(.fp-prox)) .fp-chev { margin-left:auto; }
  .fp-cab[aria-expanded=false] .fp-chev { transform:rotate(-90deg); }
  .fp-dia { padding:10px 14px 2px; font-size:11.5px; font-weight:700; text-transform:uppercase; letter-spacing:.05em; color:var(--mudo); display:flex; gap:6px; }
  .fp-dia span { text-transform:none; letter-spacing:0; font-weight:500; }
  .fm { display:grid; grid-template-columns:50px minmax(0,1fr) auto; gap:12px; padding:10px 14px; align-items:start; border-top:1px solid var(--linha); }
  .fp-dia + .fm { border-top:0; }
  .fm:hover { background:var(--painel2); }
  .fm.erro, .fm.perdida { background:color-mix(in srgb, var(--verm) 6%, var(--painel)); }
  .fm-hora { font-weight:750; font-variant-numeric:tabular-nums; font-size:15px; letter-spacing:-.01em; padding-top:1px; }
  .fm-top { display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
  .fm-grupo { font-weight:600; font-size:13.5px; }
  .fm .texto-item { font-size:13.5px; -webkit-line-clamp:2; margin-top:2px; }
  .fm .anexo-item { display:inline-flex; align-items:center; gap:5px; margin-top:5px; padding:2px 8px; border-radius:6px; background:var(--painel2); border:1px solid var(--linha); font-size:12px; }
  .fm .anexo-item .ic { width:13px; height:13px; }
  .fm-acoes { display:flex; gap:4px; opacity:.5; transition:opacity .15s; }
  .fm:hover .fm-acoes, .fm:focus-within .fm-acoes { opacity:1; }
  .ib { width:32px; height:32px; border-radius:9px; border:1px solid var(--linha); background:var(--painel); display:grid; place-items:center; cursor:pointer; color:var(--suave); }
  .ib:hover { color:var(--tinta); border-color:var(--linha-forte); }
  .ib.verde:hover { color:var(--verde-esc); background:var(--verde-claro); border-color:transparent; }
  .ib.perigo:hover { color:var(--verm); background:var(--verm-claro); border-color:transparent; }
  .ib .ic { width:16px; height:16px; }
  @media (hover:none), (max-width:760px) { .fm-acoes { opacity:1; } .fp { margin:10px 10px 0; } .fp-prox { display:none; } .fp-cab .fp-chev { margin-left:auto; } }
`;

const FILA = String.raw`
let fechados = new Set((() => { try { return JSON.parse(localStorage.getItem('agendador_fechados') || '[]'); } catch { return []; } })());
const ICON_CLIP = '<svg class="ic" viewBox="0 0 24 24"><path d="M21 12.5l-8.6 8.6a5.5 5.5 0 01-7.8-7.8l9-9a3.7 3.7 0 015.2 5.2l-9 9a1.8 1.8 0 01-2.6-2.6l8.3-8.3"/></svg>';
const ICON_CHEV = '<svg class="ic fp-chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
function linhaFila(m) {
  const longo = (m.texto || '').length > 120 || (m.texto || '').split('\n').length > 2;
  const aberto = abertos.has(m.id);
  let s = '<div class="fm ' + esc(m.status) + '"><div class="fm-hora">' + hm(m.horario).slice(0, 5) + '</div><div class="corpo-item">';
  s += '<div class="fm-top"><span class="fm-grupo">' + esc(m.destinoNome) + '</span>' + (m.status !== 'agendada' ? '<span class="tag ' + esc(m.status) + '">' + (nomes[m.status] || esc(m.status)) + '</span>' : '') + '</div>';
  if (m.texto) s += '<div class="texto-item ' + (aberto ? 'aberto' : '') + '">' + esc(m.texto) + '</div>';
  if (m.texto && longo) s += '<button class="mais" data-ver="' + esc(m.id) + '">' + (aberto ? 'Mostrar menos' : 'Ver tudo') + '</button>';
  if (m.arquivoNome) s += '<div><span class="anexo-item">' + ICON_CLIP + esc(m.arquivoNome) + '</span></div>';
  if (m.status === 'enviada' && m.enviadaEm) s += '<div class="nota">Enviada às ' + hms(m.enviadaEm) + '</div>';
  if (m.erro) s += '<div class="nota erro">' + esc(m.erro) + '</div>';
  if (m.obs) s += '<div class="nota">' + esc(m.obs) + '</div>';
  s += '</div><div class="fm-acoes">';
  if (m.status !== 'enviada' && m.status !== 'enviando') s += '<button class="ib verde" data-enviar="' + esc(m.id) + '" title="Enviar agora" aria-label="Enviar agora">' + IC('enviar') + '</button>';
  s += '<button class="ib perigo" data-apagar="' + esc(m.id) + '" title="Apagar" aria-label="Apagar">' + IC('apagar') + '</button>';
  return s + '</div></div>';
}
function desenharFila() {
  const cont = (f) => mensagens.filter(grupoDe[f]).length;
  $('nProximas').textContent = cont('proximas');
  $('nEnviadas').textContent = cont('enviadas');
  $('nProblemas').textContent = cont('problemas');
  $('nTodas').textContent = mensagens.length;
  document.querySelector('[data-f=problemas]').classList.toggle('alerta', cont('problemas') > 0);
  $('projetos').innerHTML = '';
  const proximas = filtro === 'proximas';
  const itens = mensagens.filter(grupoDe[filtro]).sort((a, b) => proximas ? a.horario - b.horario : b.horario - a.horario);
  if (!itens.length) {
    $('lista').innerHTML = '<div class="vazio-fila"><div class="vz-ic">' + IC('fila') + '</div><strong>' + vazios[filtro][0] + '</strong>' + vazios[filtro][1] + '</div>';
    return;
  }
  const blocos = new Map();
  for (const m of itens) {
    const k = chaveProjeto(m.destinoNome);
    if (!blocos.has(k)) blocos.set(k, { nome: nomeProjeto(m.destinoNome), itens: [] });
    blocos.get(k).itens.push(m);
  }
  const ordem = [...blocos.entries()].sort((a, b) => proximas ? a[1].itens[0].horario - b[1].itens[0].horario : a[1].nome.localeCompare(b[1].nome, 'pt-BR'));
  let html = filtro === 'problemas' ? '<div class="aviso aviso-fila">Use o botão de enviar para tentar de novo, ou apague a mensagem.</div>' : '';
  for (const [k, b] of ordem) {
    const fechado = fechados.has(k), n = b.itens.length;
    html += '<section class="fp" style="--cor:' + corProjeto(k) + '"><button type="button" class="fp-cab" data-fp="' + esc(k) + '" aria-expanded="' + !fechado + '">' +
      '<span class="fp-av">' + esc(b.nome.charAt(0)) + '</span><span class="fp-nome">' + esc(b.nome) + '</span><span class="fp-n">' + n + ' mensage' + (n === 1 ? 'm' : 'ns') + '</span>' +
      (proximas ? '<span class="fp-prox">próxima <b>' + esc(quandoTexto(b.itens[0].horario)) + '</b></span>' : '') + ICON_CHEV + '</button>';
    if (!fechado) {
      html += '<div class="fp-lista">';
      let dia = null;
      for (const m of b.itens) {
        const d = inicioDoDia(m.horario);
        if (d !== dia) { dia = d; const [t, sub] = nomeDoDia(m.horario); html += '<div class="fp-dia">' + esc(t) + (sub ? ' <span>' + esc(sub) + '</span>' : '') + '</div>'; }
        html += linhaFila(m);
      }
      html += '</div>';
    }
    html += '</section>';
  }
  $('lista').innerHTML = html;
}
$('lista').addEventListener('click', (e) => {
  const b = e.target.closest('[data-fp]'); if (!b) return;
  const k = b.dataset.fp;
  if (fechados.has(k)) fechados.delete(k); else fechados.add(k);
  try { localStorage.setItem('agendador_fechados', JSON.stringify([...fechados])); } catch {}
  desenharFila();
});
`;

const ini = h.indexOf('function desenharFila() {');
const fim = h.indexOf("\n$('abas').onclick");
if (ini < 0 || fim < 0 || fim < ini) throw new Error('não achei a fila no código');
h = h.slice(0, ini) + FILA + h.slice(fim);
if (!h.includes('</style>')) throw new Error('sem estilo');
h = h.replace('</style>', CSS + '</style>');
fs.writeFileSync(ARQ, h);
console.log('fila refeita');
