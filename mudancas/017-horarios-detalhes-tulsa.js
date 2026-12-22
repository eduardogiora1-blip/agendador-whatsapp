// Horários de Venda: quando a venda chega sem o nome do produto, pergunta os detalhes para a TulsaPay
// (precisa das chaves em Ajustes). Também refaz isso para as vendas que já chegaram.
const fs = require('fs');
const crypto = require('crypto');
const { execSync } = require('child_process');
const DIR = '/opt/horarios';
const HASH_ANTES = '0b8ac7715e9627bcc2b35b8673a9d740150f89c3428cb702c67ba58b0c1bc419';
const HASH_DEPOIS = '65e5dc61dddc862255cd955769b4b66e5b234ed3d5c438901a6da9e9b8658454';
const TROCAS = [
  [String.raw`            titulo: v.titulo || c.titulo, texto: v.texto || c.texto,`, String.raw`            titulo: v.titulo || c.titulo, texto: [v.texto, c.texto, c.titulo].filter(Boolean).join(' | ').slice(0, 600),`],
  [String.raw`    x: v.texto || (a && a.x) || '',`, String.raw`    x: [a && a.x, v.texto].filter(Boolean).sort((p, q) => q.length - p.length)[0] || '',`],
  [String.raw`async function listarTransacoes() {`, String.raw`// Vendas sem ação reconhecida: pergunta os detalhes (nome do produto) para a TulsaPay.
let completando = false;
async function completarVendas() {
  if (completando || !temChaves()) return 0;
  completando = true; let n = 0, mostrou = false;
  try {
    for (const id of Object.keys(vendas)) {
      const v = vendas[id];
      if (v.k || identificar(v)) continue;
      const of = await buscarTransacao(id);
      v.k = 1;
      if (!of) continue;
      if (!mostrou) { registrar('detalhe da TulsaPay tem os campos: ' + Object.keys(of).join(', ')); mostrou = true; }
      const c = normalizarTransacao(of);
      const texto = [v.x, c.texto, c.titulo].filter(Boolean).join(' | ').slice(0, 600);
      if (texto !== v.x) { v.x = texto; n++; }
      if (!v.t && c.titulo) v.t = c.titulo;
    }
    salvarVendas();
  } finally { completando = false; }
  return n;
}
setTimeout(() => completarVendas().catch(() => {}), 5000);
setInterval(() => completarVendas().catch(() => {}), 10 * 60e3);
async function listarTransacoes() {`],
  [String.raw`      if (b.apagarChaves) cfg.tulsa = { publica: '', secreta: '' };
      salvarCfg();`, String.raw`      if (b.apagarChaves) cfg.tulsa = { publica: '', secreta: '' };
      salvarCfg();
      if ((b.publica || b.secreta) && temChaves()) { for (const id of Object.keys(vendas)) delete vendas[id].k; completarVendas().catch(() => {}); }`],
  [String.raw`      for (const t of lista) if (guardarVenda(normalizarTransacao(t), 'importacao')) n++;`, String.raw`      for (const t of lista) if (guardarVenda(normalizarTransacao(t), 'importacao')) n++;
      await completarVendas().catch(() => 0);`]
];
const sh = (c) => execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const hashDe = (t) => crypto.createHash('sha256').update(t).digest('hex');
let srv = fs.readFileSync(DIR + '/server.js', 'utf8');
if (hashDe(srv) === HASH_DEPOIS) { console.log('já estava'); process.exit(0); }
if (hashDe(srv) !== HASH_ANTES) { console.error('servidor do Horários diferente do esperado'); process.exit(1); }
for (const [de, para] of TROCAS) { if (srv.split(de).length !== 2) { console.error('trecho não encontrado: ' + de.slice(0, 50)); process.exit(1); } srv = srv.replace(de, para); }
if (hashDe(srv) !== HASH_DEPOIS) { console.error('resultado diferente do testado'); process.exit(1); }
fs.writeFileSync(DIR + '/novo-server.js', srv);
sh('node --check ' + DIR + '/novo-server.js');
fs.renameSync(DIR + '/novo-server.js', DIR + '/server.js');
sh('systemctl restart horarios');
console.log('Horários: busca de detalhes na TulsaPay ligada');
