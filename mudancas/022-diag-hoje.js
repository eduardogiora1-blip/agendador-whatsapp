// Diagnóstico (só leitura): compara o "hoje" do Horários com o que cada site mostra em Relatórios hoje.
const fs = require('fs');
const D = '/opt/horarios/dados';
const cfg = JSON.parse(fs.readFileSync(D + '/config.json', 'utf8'));
const vendas = JSON.parse(fs.readFileSync(D + '/vendas.json', 'utf8'));
const FUSO = 3 * 3600e3;
const hoje = new Date(Date.now() - FUSO).toISOString().slice(0, 10);
const ini = Date.parse(hoje + 'T00:00:00Z') + FUSO;
(async () => {
  const out = ['hoje=' + hoje];
  let totLocal = 0;
  for (const a of cfg.acoes || []) {
    const minhas = Object.entries(vendas).filter(([, v]) => v.a === a.id && v.s === 'PAID' && Date.parse(v.p) >= ini);
    const soma = minhas.reduce((s, [, v]) => s + v.v, 0); totLocal += soma;
    const ids = minhas.map(([k]) => k.split('-').pop());
    const dup = ids.length - new Set(ids).size;
    let site = '';
    try {
      const s = a.site; const base = new URL(s.url).origin;
      const r = await fetch(base + s.login, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: s.usuario, password: s.senha }) });
      const ck = r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
      const q = new URLSearchParams({ page: '1', product_id: '', status_id: '2', payment_method: '', start_date: hoje, end_date: hoje });
      const j = await (await fetch(base + '/api/admin/relatorios?' + q, { headers: { cookie: ck } })).json();
      const q2 = new URLSearchParams({ page: '1', product_id: '', status_id: '', payment_method: '', start_date: hoje, end_date: hoje });
      const j2 = await (await fetch(base + '/api/admin/relatorios?' + q2, { headers: { cookie: ck } })).json();
      site = 'site pagos=' + j.stats.totalOrders + ' R$' + j.stats.totalRevenue + ' resultados=' + j.pagination.totalResults + ' | site todos=' + j2.stats.totalOrders + ' R$' + j2.stats.totalRevenue + ' resultados=' + j2.pagination.totalResults + ' | 1o pedido pago: ' + JSON.stringify((j.data || [])[0] || {}).slice(0, 160);
    } catch (e) { site = 'erro ' + e.message; }
    out.push(a.nome + ': horarios=' + minhas.length + ' R$' + (soma / 100).toFixed(2) + ' dup=' + dup + ' || ' + site);
  }
  out.push('total horarios hoje R$' + (totLocal / 100).toFixed(2));
  console.log(out.join(' ## '));
})().catch((e) => { console.error('ERRO ' + e.message); process.exit(1); });
