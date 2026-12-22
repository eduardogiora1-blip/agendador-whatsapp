// Programação: visão "Por projeto" (padrão, igual ao bloco de notas) e "Por horário";
// mensagens automáticas escondidas por padrão.
const fs = require('fs');
const ARQ = 'public/index.html';
let h = fs.readFileSync(ARQ, 'utf8');
if (h.includes('/* prog-010 */')) { console.log('já existia'); process.exit(0); }

const NOVO_BLOCO = String.raw`  const vazioProg = () => { $('progLista').innerHTML = '<div class="caixa vazio-fila"><div class="vz-ic">' + IC('calendario') + '</div><strong>Nada programado para este dia</strong>' +
    (prog.podeEditar ? 'Clique em "Nova tarefa" para dizer o que deve ser enviado à mão, em qual projeto e em qual horário.' : 'Quando houver tarefas, elas aparecem aqui.') + '</div>'; };
  if (!tF.length && !aF.length) return vazioProg();
  const agoraHM = hmDe(Date.now());
  let html = '';
  if (modoProg === 'projeto') {
    const porP = new Map();
    const addP = (k, nome, el) => { if (!porP.has(k)) porP.set(k, { nome, els: [] }); porP.get(k).els.push(el); };
    tF.forEach(t => addP(kT(t), nomeProjeto(t.projeto), { t, hora: t.horario }));
    aF.forEach(a => addP(kA(a), nomeProjeto(a.destinoNome), { a, hora: hmDe(a.horario) }));
    for (const [k, p] of [...porP.entries()].sort((x, y) => x[1].nome.localeCompare(y[1].nome, 'pt-BR'))) {
      const els = p.els.sort((x, y) => x.hora.localeCompare(y.hora) || (x.a ? 1 : 0) - (y.a ? 1 : 0));
      const nT = els.filter(e => e.t).length, nF = els.filter(e => e.t && feitosDia[e.t.id]).length;
      html += '<div class="bloco bloco-p"><div class="bloco-hora bloco-proj">' + avatarProjeto(k, p.nome, 'fp-av') + '<b>' + esc(p.nome) + '</b><span>' +
        (nT ? nF + '/' + nT + ' feita' + (nF === 1 ? '' : 's') : 'automático') + '</span></div><div class="bloco-itens">';
      for (const e of els) html += e.t ? cartaoTarefa(e.t, feitosDia[e.t.id]) : cartaoAuto(e.a);
      html += '</div></div>';
    }
  } else {
    const blocos = new Map();
    const add = (hora, el) => { if (!blocos.has(hora)) blocos.set(hora, []); blocos.get(hora).push(el); };
    tF.forEach(t => add(t.horario, { t }));
    aF.forEach(a => add(hmDe(a.horario), { a }));
    const horas = [...blocos.keys()].sort();
    const proxima = ehHoje() ? horas.find(hh => hh >= agoraHM.slice(0, 2) + ':00') : null;
    for (const hora of horas) {
      const els = blocos.get(hora).sort((x, y) => (x.a ? 1 : 0) - (y.a ? 1 : 0));
      const nT = els.filter(e => e.t).length, nFeitas = els.filter(e => e.t && feitosDia[e.t.id]).length;
      html += '<div class="bloco"><div class="bloco-hora' + (hora === proxima ? ' agora' : '') + '"><b>' + esc(hora) + '</b><span>' +
        (nT ? nFeitas + '/' + nT + ' feita' + (nFeitas === 1 ? '' : 's') : 'automático') + '</span></div><div class="bloco-itens">';
      for (const e of els) html += e.t ? cartaoTarefa(e.t, feitosDia[e.t.id]) : cartaoAuto(e.a);
      html += '</div></div>';
    }
  }
  $('progLista').innerHTML = html;
}

`;
const ini = h.indexOf('  const blocos = new Map();\n  const add = (hora, el)');
const fim = h.indexOf('function cartaoTarefa(t, feito) {');
if (ini < 0 || fim < 0 || fim < ini) throw new Error('não achei o desenho da programação');
h = h.slice(0, ini) + NOVO_BLOCO + h.slice(fim);

const trocas = [
  ["'<div class=\"t-corpo\"><div class=\"t-top\">' + tagProjeto(k, nomeProjeto(t.projeto))",
   "'<div class=\"t-corpo\"><div class=\"t-top\">' + (modoProg === 'projeto' ? '<span class=\"t-hora\">' + esc(t.horario) + '</span>' : tagProjeto(k, nomeProjeto(t.projeto)))"],
  ["'<div class=\"t-corpo\"><div class=\"t-top\">' + tagProjeto(k, nomeProjeto(a.destinoNome))",
   "'<div class=\"t-corpo\"><div class=\"t-top\">' + (modoProg === 'projeto' ? '<span class=\"t-hora auto\">' + hmDe(a.horario) + '</span>' : tagProjeto(k, nomeProjeto(a.destinoNome)))"],
  ['<label class="chk"><input type="checkbox" id="mostrarAuto" checked> Mostrar também as mensagens automáticas do dia</label>',
   '<div class="prog-linha"><div class="modo-prog" id="modoProg" role="group" aria-label="Organizar"><button type="button" data-modo="projeto">Por projeto</button><button type="button" data-modo="horario">Por horário</button></div><label class="chk"><input type="checkbox" id="mostrarAuto"> Mostrar também as mensagens automáticas</label></div>'],
  ['</style>', String.raw`  /* prog-010 */
  .prog-linha { display:flex; gap:14px; align-items:center; flex-wrap:wrap; justify-content:space-between; }
  .modo-prog { display:inline-flex; padding:3px; background:var(--painel2); border:1px solid var(--linha); border-radius:11px; }
  .modo-prog button { border:0; background:none; padding:6px 14px; border-radius:8px; font-weight:600; font-size:13px; color:var(--suave); cursor:pointer; }
  .modo-prog button[aria-pressed=true] { background:var(--painel); color:var(--tinta); box-shadow:0 1px 2px rgba(0,0,0,.08), 0 0 0 1px var(--linha); }
  .bloco.bloco-p { grid-template-columns:130px minmax(0,1fr); }
  @media (max-width:640px) { .bloco.bloco-p { grid-template-columns:minmax(0,1fr); } .bloco-proj { flex-direction:row !important; align-items:center; } }
  .bloco-proj { display:flex; flex-direction:column; gap:6px; }
  .bloco-proj .fp-av { width:46px; height:46px; border-radius:13px; font-size:19px; display:grid; place-items:center; color:#fff; font-weight:800; }
  .bloco-proj b { font-size:17px; }
  .t-hora { font-weight:800; font-size:13px; padding:2px 9px; border-radius:7px; background:var(--tinta); color:var(--painel); font-variant-numeric:tabular-nums; }
  .t-hora.auto { background:var(--painel); color:var(--mudo); border:1px solid var(--linha); }
</style>`],
];
for (const [a, b] of trocas) { if (!h.includes(a)) throw new Error('não achei: ' + a.slice(0, 70)); h = h.replace(a, b); }

const JS = String.raw`
/* modo da programação */
var modoProg = (() => { try { return localStorage.getItem('agendador_modo_prog') || 'projeto'; } catch { return 'projeto'; } })();
function marcarModoProg() { document.querySelectorAll('#modoProg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === modoProg)); }
$('modoProg').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; modoProg = b.dataset.modo; try { localStorage.setItem('agendador_modo_prog', modoProg); } catch {} marcarModoProg(); desenharProg(); };
try { $('mostrarAuto').checked = localStorage.getItem('agendador_auto') === '1'; } catch {}
$('mostrarAuto').addEventListener('change', () => { try { localStorage.setItem('agendador_auto', $('mostrarAuto').checked ? '1' : '0'); } catch {} });
marcarModoProg();
`;
const marcaIni = 'mudou();\ncarregarEu();';
if (!h.includes(marcaIni)) throw new Error('não achei a inicialização');
h = h.replace(marcaIni, JS + '\n' + marcaIni);
fs.writeFileSync(ARQ, h);
console.log('programação por projeto');
