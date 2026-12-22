// Horários de Venda: puxa os pedidos pagos direto do painel do site de cada ação (com hora e campanha).
const fs = require('fs');
const crypto = require('crypto');
const { execSync } = require('child_process');
const DIR = '/opt/horarios';
const ARQS = {
  'server.js': { antes: '65e5dc61dddc862255cd955769b4b66e5b234ed3d5c438901a6da9e9b8658454', depois: '573e82c4633b8e42e875f3d374ef88d71ed0b6138ee8e1048cfedf228370f20a', trocas: [
  [String.raw`function identificar(venda) {
  const texto`, String.raw`function identificar(venda) {
  if (venda.a) return cfg.acoes.some((x) => x.id === venda.a) ? venda.a : '';
  const texto`],
  [String.raw`async function listarTransacoes() {`, String.raw`// ---------- Pedidos direto do site de cada ação ----------
const temSite = (a) => Boolean(a.site && a.site.url && a.site.usuario && a.site.senha);
const sessoes = {};
const diaBR = (ms) => new Date(ms - 3 * 3600e3).toISOString().slice(0, 10);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function acharLogin(s) {
  const base = new URL(s.url).origin;
  const html = await (await fetch(s.url, { signal: AbortSignal.timeout(15000) })).text();
  const js = [...new Set([...html.matchAll(/\/_next\/static\/chunks\/[^"'\s]+?\.js/g)].map((m) => m[0]))];
  for (const c of js) {
    let t = ''; try { t = await (await fetch(base + c, { signal: AbortSignal.timeout(15000) })).text(); } catch { continue; }
    const i = t.indexOf('username:');
    if (i < 0) continue;
    const m = t.slice(Math.max(0, i - 400), i).match(/fetch\("(\/api\/[A-Za-z0-9_\/-]+)"[^]*$/);
    if (m) return m[1];
  }
  throw new Error('não achei a tela de login desse painel');
}
async function entrarSite(a) {
  const s = a.site, base = new URL(s.url).origin;
  if (!s.login) { s.login = await acharLogin(s); salvarCfg(); }
  const r = await fetch(base + s.login, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: s.usuario, password: s.senha }), signal: AbortSignal.timeout(15000) });
  const j = await r.json().catch(() => ({}));
  if (!j.success) { if (r.status === 404) s.login = ''; throw new Error(j.error || 'o site não aceitou o usuário e a senha'); }
  const ck = (r.headers.getSetCookie ? r.headers.getSetCookie() : []).map((c) => c.split(';')[0]).join('; ');
  if (!ck) throw new Error('o site não devolveu a sessão');
  sessoes[a.id] = ck;
}
async function pedidosSite(a, inicio, fim, pagina) {
  const base = new URL(a.site.url).origin;
  const q = new URLSearchParams({ page: String(pagina), product_id: '', status_id: '2', payment_method: '', start_date: inicio, end_date: fim });
  for (let tent = 0; tent < 2; tent++) {
    if (!sessoes[a.id]) await entrarSite(a);
    const r = await fetch(base + '/api/admin/relatorios?' + q, { headers: { cookie: sessoes[a.id], accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
    const j = await r.json().catch(() => null);
    if (j && j.success) return j;
    delete sessoes[a.id];
  }
  throw new Error('o site não devolveu os pedidos');
}
let sincronizando = false;
async function sincronizarSites(soId) {
  if (sincronizando) return { ocupado: true };
  sincronizando = true;
  const resumo = {};
  try {
    for (const a of cfg.acoes) {
      if (!temSite(a) || (soId && a.id !== soId)) continue;
      const st = { quando: Date.now(), ok: false, novos: 0 };
      try {
        const fim = diaBR(Date.now());
        const inicio = a.site.ultimo ? diaBR(Date.parse(a.site.ultimo + 'T12:00:00Z') - 864e5) : diaBR(Date.now() - 60 * 864e5);
        let pagina = 1, total = 1;
        while (pagina <= total && pagina <= 2000) {
          const j = await pedidosSite(a, inicio, fim, pagina);
          total = (j.pagination && j.pagination.totalPages) || 1;
          for (const p of j.data || []) {
            const id = 's' + a.id + '-' + p.id;
            if (!vendas[id]) st.novos++;
            const quando = dataValida(p.date_created) || new Date().toISOString();
            vendas[id] = { s: 'PAID', v: Math.round(Number(p.total_amount || 0) * 100), c: quando, p: quando, t: String(p.product_name || '').slice(0, 120), x: '', o: 'site', a: a.id };
          }
          pagina++;
          await espera(150);
        }
        a.site.ultimo = fim; st.ok = true;
      } catch (e) { st.erro = e.message; }
      a.site.status = st; resumo[a.nome] = st;
      salvarVendas(); salvarCfg();
    }
  } finally { sincronizando = false; }
  return resumo;
}
setTimeout(() => sincronizarSites().catch(() => {}), 8000);
setInterval(() => sincronizarSites().catch(() => {}), 5 * 60e3);
async function listarTransacoes() {`],
  [String.raw`        acoes: cfg.acoes, webhook: urlWebhook(req), ultimoWebhook: cfg.ultimoWebhook || null,`, String.raw`        acoes: cfg.acoes.map((a) => Object.assign({}, a, { site: a.site ? { url: a.site.url || '', usuario: a.site.usuario || '', temSenha: !!a.site.senha, status: a.site.status || null } : null })),
        webhook: urlWebhook(req), ultimoWebhook: cfg.ultimoWebhook || null,`],
  [String.raw`            logo: velha.logo || 0, logoTipo: velha.logoTipo,
          };`, String.raw`            logo: velha.logo || 0, logoTipo: velha.logoTipo,
            site: (() => {
              const n = a.site || {}, v = velha.site || {};
              const url = String(n.url || '').trim().slice(0, 300), usuario = String(n.usuario || '').trim().slice(0, 100);
              if (!url && !usuario) return null;
              const mesmo = url === v.url && usuario === v.usuario;
              return { url, usuario, senha: n.senha ? String(n.senha).slice(0, 200) : (v.senha || ''), login: url === v.url ? v.login : '', ultimo: mesmo ? v.ultimo : '', status: mesmo ? v.status : null };
            })(),
          };`],
  [String.raw`    if (u.pathname === '/api/vendas') {
      const lista = [], semAcao = new Map();
      for (const id of Object.keys(vendas)) {
        const v = vendas[id];
        if (v.s !== 'PAID' || !v.p) continue;`, String.raw`    if (u.pathname === '/api/sincronizar' && req.method === 'POST') {
      const r = await sincronizarSites();
      return enviar(res, 200, { ok: true, resumo: r });
    }
    if (u.pathname === '/api/vendas') {
      const lista = [], semAcao = new Map(), usaSites = cfg.acoes.some(temSite);
      for (const id of Object.keys(vendas)) {
        const v = vendas[id];
        if (v.s !== 'PAID' || !v.p) continue;
        if (usaSites && !v.a) continue;`]
  ] },
  'index.html': { antes: '2d3bb6ffa6c5f0522da83e80010f9beebde2367a1d7eee2a2ee5cbe39faaf22e', depois: '1ce2e7464b815092b4fef7c5216c069bc573546fe8ec125047901fe24ce07fed', trocas: [
  [String.raw`      <div class="grid2">
        <div class="caixa">
          <h2>Link do webhook</h2>`, String.raw`      <div class="caixa">
        <div class="caixa-cab"><div><h2>Sites das ações</h2><p class="sub">O programa entra no painel de cada site e puxa os pedidos pagos, com a hora certinha. Cole o endereço do painel (o link da tela de login), o usuário e a senha. A senha fica guardada só no servidor.</p></div><button type="button" class="btn" id="ajSincronizar">Sincronizar agora</button></div>
        <div class="sites-ed" id="ajSites"></div>
        <div class="linha-acoes"><button type="button" class="btn principal" id="ajSalvarSites">Salvar sites</button><span id="ajSitesMsg"></span></div>
      </div>
      <div class="grid2">
        <div class="caixa">
          <h2>Link do webhook</h2>`],
  [String.raw`  .ok { color:#16a34a; font-weight:600; font-size:14px; }`, String.raw`  .ok { color:#16a34a; font-weight:600; font-size:14px; }
  .sites-ed { display:grid; gap:10px; }
  .st { display:grid; grid-template-columns:180px 2fr 1fr 1fr; gap:10px; align-items:center; padding:10px; border:1px solid var(--linha); border-radius:16px; background:var(--painel2); }
  .st-nome { display:flex; align-items:center; gap:10px; font-weight:700; }
  .st-nome small { display:block; font-weight:500; font-size:12px; color:var(--mudo); }
  .st-nome small.erro { color:#dc2626; }
  .st-nome small.bom { color:#16a34a; }
  @media (max-width:900px) { .st { grid-template-columns:1fr; } }`],
  [String.raw`    acoesEd = c.acoes.map((a) => Object.assign({}, a));
    desenharAcoes();`, String.raw`    acoesEd = c.acoes.map((a) => Object.assign({}, a));
    desenharAcoes(); desenharSites();`],
  [String.raw`$('ajNovaAcao').onclick = () => {`, String.raw`function statusSite(s) {
  if (!s || !s.url) return '<small>Sem site ligado</small>';
  if (!s.status) return '<small>Aguardando a primeira sincronização…</small>';
  const q = new Date(s.status.quando).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return s.status.ok ? '<small class="bom">✓ Sincronizado às ' + q + (s.status.novos ? ' · ' + s.status.novos + ' novos' : '') + '</small>' : '<small class="erro">Erro às ' + q + ': ' + esc(s.status.erro || '') + '</small>';
}
function desenharSites() {
  $('ajSites').innerHTML = acoesEd.filter((a) => a.id).map((a) => {
    const s = a.site || {};
    return '<div class="st" data-id="' + esc(a.id) + '"><div class="st-nome">' + av(a, 36) + '<div>' + esc(a.nome) + statusSite(s) + '</div></div>' +
      '<input type="text" data-s="url" value="' + esc(s.url || '') + '" placeholder="https://site.com/painel">' +
      '<input type="text" data-s="usuario" value="' + esc(s.usuario || '') + '" placeholder="Usuário" autocomplete="off">' +
      '<input type="password" data-s="senha" value="" placeholder="' + (s.temSenha ? 'Senha salva ✓' : 'Senha') + '" autocomplete="new-password"></div>';
  }).join('');
}
$('ajSalvarSites').onclick = async () => {
  $('ajSitesMsg').textContent = '';
  document.querySelectorAll('#ajSites .st').forEach((linha) => {
    const a = acoesEd.find((x) => x.id === linha.dataset.id); if (!a) return;
    const v = (k) => linha.querySelector('[data-s=' + k + ']').value.trim();
    a.site = { url: v('url'), usuario: v('usuario'), senha: v('senha') };
  });
  try {
    await api('/api/config', 'PUT', { acoes: acoesEd });
    $('ajSitesMsg').innerHTML = '<span class="ok">Salvo ✓ Sincronizando…</span>';
    await api('/api/sincronizar', 'POST').catch(() => {});
    $('ajSitesMsg').innerHTML = '<span class="ok">Salvo e sincronizado ✓</span>';
    carregarAjustes();
  } catch (e) { $('ajSitesMsg').textContent = e.message; }
};
$('ajSincronizar').onclick = async () => {
  const b = $('ajSincronizar'); b.disabled = true; $('ajSitesMsg').textContent = 'Sincronizando…';
  try { await api('/api/sincronizar', 'POST'); $('ajSitesMsg').innerHTML = '<span class="ok">Sincronizado ✓</span>'; carregarAjustes(); }
  catch (e) { $('ajSitesMsg').textContent = e.message; }
  b.disabled = false;
};
$('ajNovaAcao').onclick = () => {`]
  ] },
};
const sh = (c) => execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const hashDe = (t) => crypto.createHash('sha256').update(t).digest('hex');
const novos = {};
for (const [nome, d] of Object.entries(ARQS)) {
  let t = fs.readFileSync(DIR + '/' + nome, 'utf8');
  if (hashDe(t) === d.depois) { novos[nome] = t; continue; }
  if (hashDe(t) !== d.antes) { console.error(nome + ' diferente do esperado'); process.exit(1); }
  for (const [de, para] of d.trocas) { if (t.split(de).length !== 2) { console.error(nome + ': trecho não encontrado: ' + de.slice(0, 50)); process.exit(1); } t = t.replace(de, para); }
  if (hashDe(t) !== d.depois) { console.error(nome + ': resultado diferente do testado'); process.exit(1); }
  novos[nome] = t;
}
fs.writeFileSync(DIR + '/novo-server.js', novos['server.js']);
sh('node --check ' + DIR + '/novo-server.js');
fs.renameSync(DIR + '/novo-server.js', DIR + '/server.js');
fs.writeFileSync(DIR + '/index.html', novos['index.html']);
sh('systemctl restart horarios');
console.log('Horários: sincronização com os sites ligada');
