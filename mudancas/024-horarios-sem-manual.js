// Horários de Venda: conta só pedidos pagos de verdade (ignora os marcados como "Manual") e puxa tudo de novo.
const fs = require('fs');
const crypto = require('crypto');
const { execSync } = require('child_process');
const DIR = '/opt/horarios';
const ANTES = '573e82c4633b8e42e875f3d374ef88d71ed0b6138ee8e1048cfedf228370f20a';
const DEPOIS = '4ab4685accd91ccc2058a9b16ce4416f74cbb2015c89f35a606663dcd98c666a';
const TROCAS = [
  [String.raw`t: String(p.product_name || '').slice(0, 120), x: '', o: 'site', a: a.id };`, String.raw`t: String(p.product_name || '').slice(0, 120), x: '', o: 'site', a: a.id, m: String(p.payment_method || '') };`],
  [String.raw`        if (usaSites && !v.a) continue;`, String.raw`        if (usaSites && !v.a) continue;
        if (v.m === 'Manual') continue;`]
];
const sh = (c) => execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const hashDe = (t) => crypto.createHash('sha256').update(t).digest('hex');
let srv = fs.readFileSync(DIR + '/server.js', 'utf8');
if (hashDe(srv) !== DEPOIS) {
  if (hashDe(srv) !== ANTES) { console.error('servidor diferente do esperado'); process.exit(1); }
  for (const [de, para] of TROCAS) { if (srv.split(de).length !== 2) { console.error('trecho não encontrado'); process.exit(1); } srv = srv.replace(de, para); }
  if (hashDe(srv) !== DEPOIS) { console.error('resultado diferente do testado'); process.exit(1); }
}
fs.writeFileSync(DIR + '/novo-server.js', srv);
sh('node --check ' + DIR + '/novo-server.js');
sh('systemctl stop horarios');
fs.renameSync(DIR + '/novo-server.js', DIR + '/server.js');
const cfgF = DIR + '/dados/config.json', venF = DIR + '/dados/vendas.json';
const cfg = JSON.parse(fs.readFileSync(cfgF, 'utf8'));
const vendas = JSON.parse(fs.readFileSync(venF, 'utf8'));
let tirou = 0;
for (const k of Object.keys(vendas)) if (vendas[k].o === 'site' && !('m' in vendas[k])) { delete vendas[k]; tirou++; }
for (const a of cfg.acoes || []) if (a.site) { a.site.ultimo = ''; a.site.status = null; }
fs.writeFileSync(venF, JSON.stringify(vendas));
fs.writeFileSync(cfgF, JSON.stringify(cfg));
sh('systemctl start horarios');
console.log('Horários: só Pix conta agora; ' + tirou + ' pedidos serão puxados de novo com a forma de pagamento');
