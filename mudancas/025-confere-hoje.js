// Diagnóstico (só leitura): soma de hoje no Horários, só Pix (sem Manual), depois de puxar de novo.
const fs = require('fs');
(async () => {
  await new Promise((r) => setTimeout(r, 60000));
  const D = '/opt/horarios/dados';
  const cfg = JSON.parse(fs.readFileSync(D + '/config.json', 'utf8'));
  const vendas = JSON.parse(fs.readFileSync(D + '/vendas.json', 'utf8'));
  const FUSO = 3 * 3600e3, hoje = new Date(Date.now() - FUSO).toISOString().slice(0, 10), ini = Date.parse(hoje + 'T00:00:00Z') + FUSO;
  const out = []; let tot = 0, totN = 0;
  for (const a of cfg.acoes || []) {
    const l = Object.values(vendas).filter((v) => v.a === a.id && v.m !== 'Manual' && Date.parse(v.p) >= ini);
    const s = l.reduce((x, v) => x + v.v, 0); tot += s; totN += l.length;
    const todos = Object.values(vendas).filter((v) => v.a === a.id);
    out.push(a.nome + ' ' + l.length + ' pedidos R$' + (s / 100).toFixed(2) + ' (guardados ' + todos.length + ', status ' + JSON.stringify(a.site && a.site.status) + ')');
  }
  console.log('hoje só Pix: ' + totN + ' pedidos R$' + (tot / 100).toFixed(2) + ' || ' + out.join(' | '));
})();
