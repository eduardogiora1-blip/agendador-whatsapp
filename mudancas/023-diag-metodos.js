// Diagnóstico (só leitura): pedidos pagos de hoje por forma de pagamento, em cada site.
const fs = require('fs');
const cfg = JSON.parse(fs.readFileSync('/opt/horarios/dados/config.json', 'utf8'));
const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
(async () => {
  const out = ['hoje=' + hoje];
  const geral = {};
  for (const a of cfg.acoes || []) {
    try {
      const s = a.site; const base = new URL(s.url).origin;
      const r = await fetch(base + s.login, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: s.usuario, password: s.senha }) });
      const ck = r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
      const por = {};
      let pag = 1, tot = 1;
      while (pag <= tot) {
        const q = new URLSearchParams({ page: String(pag), product_id: '', status_id: '2', payment_method: '', start_date: hoje, end_date: hoje });
        const j = await (await fetch(base + '/api/admin/relatorios?' + q, { headers: { cookie: ck } })).json();
        tot = j.pagination.totalPages || 1;
        for (const p of j.data || []) { const m = p.payment_method || '-'; por[m] = por[m] || [0, 0]; por[m][0]++; por[m][1] += Number(p.total_amount || 0); geral[m] = geral[m] || [0, 0]; geral[m][0]++; geral[m][1] += Number(p.total_amount || 0); }
        pag++;
      }
      out.push(a.nome + ': ' + Object.entries(por).map(([m, [n, v]]) => m + ' ' + n + ' pedidos R$' + v.toFixed(2)).join(', '));
    } catch (e) { out.push(a.nome + ': erro ' + e.message); }
  }
  out.push('TOTAL: ' + Object.entries(geral).map(([m, [n, v]]) => m + ' ' + n + ' pedidos R$' + v.toFixed(2)).join(', '));
  console.log(out.join(' ## '));
})().catch((e) => { console.error('ERRO ' + e.message); process.exit(1); });
