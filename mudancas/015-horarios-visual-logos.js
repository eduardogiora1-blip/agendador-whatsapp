// Horários de Venda: visual novo (ranking com logo, gráfico ao clicar na ação) e logos por ação.
// Na primeira vez, copia as logos e cores que já estão no agendador para as ações de mesmo nome.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const REPO = 'eduardogiora1-blip/agendador-whatsapp';
const DIR = '/opt/horarios';
const HASH_SERVER = '0b8ac7715e9627bcc2b35b8673a9d740150f89c3428cb702c67ba58b0c1bc419';
const HASH_PAGINA = '2d3bb6ffa6c5f0522da83e80010f9beebde2367a1d7eee2a2ee5cbe39faaf22e';
const TROCAS = [
  [String.raw`
const LOG_F = path.join(DADOS, 'webhook.log');
`, String.raw`
const LOG_F = path.join(DADOS, 'webhook.log');
const LOGOS = path.join(DADOS, 'logos');
fs.mkdirSync(LOGOS, { recursive: true });
`],
  [String.raw`        cfg.acoes = b.acoes.slice(0, 50).map((a) => ({
          id: String(a.id || uid()).slice(0, 20), nome: String(a.nome || '').slice(0, 40) || 'Sem nome',
          palavras: String(a.palavras || '').slice(0, 300), cor: /^#[0-9a-f]{6}$/i.test(a.cor || '') ? a.cor : '#16a34a',
        }));`, String.raw`        const antigas = new Map(cfg.acoes.map((a) => [a.id, a]));
        cfg.acoes = b.acoes.slice(0, 50).map((a) => {
          const id = String(a.id || uid()).slice(0, 20), velha = antigas.get(id) || {};
          return {
            id, nome: String(a.nome || '').slice(0, 40) || 'Sem nome',
            palavras: String(a.palavras || '').slice(0, 300), cor: /^#[0-9a-f]{6}$/i.test(a.cor || '') ? a.cor : '#16a34a',
            logo: velha.logo || 0, logoTipo: velha.logoTipo,
          };
        });`],
  [String.raw`    if (u.pathname === '/api/registro') {`, String.raw`    const mLogo = u.pathname.match(/^\/api\/logo\/([\w-]+)$/);
    if (mLogo) {
      const a = cfg.acoes.find((x) => x.id === mLogo[1]);
      const arq = path.join(LOGOS, mLogo[1]);
      if (req.method === 'GET') {
        if (!a || !a.logo || !fs.existsSync(arq)) return enviar(res, 404, { erro: 'Sem logo.' });
        res.writeHead(200, { 'Content-Type': a.logoTipo || 'image/png', 'Cache-Control': 'private, max-age=31536000' });
        return res.end(fs.readFileSync(arq));
      }
      if (req.method === 'POST') {
        if (!a) return enviar(res, 404, { erro: 'Salve a ação antes de colocar a logo.' });
        const b = lerJSONCorpo(await lerCorpo(req));
        if (b.remover) { try { fs.unlinkSync(arq); } catch {} a.logo = 0; delete a.logoTipo; }
        else {
          const mm = /^data:(image\/(?:png|jpeg|webp|gif));base64,(.+)$/.exec(String(b.data || ''));
          if (!mm) return enviar(res, 400, { erro: 'Imagem inválida.' });
          const buf = Buffer.from(mm[2], 'base64');
          if (buf.length > 1.4e6) return enviar(res, 400, { erro: 'Imagem grande demais.' });
          fs.writeFileSync(arq, buf); a.logo = Date.now(); a.logoTipo = mm[1];
        }
        salvarCfg();
        return enviar(res, 200, { ok: true, logo: a.logo });
      }
    }
    if (u.pathname === '/api/registro') {`],
];
const sh = (c) => execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const chave = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');

const hashDe = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
async function baixar(nome, hash) {
  for (let i = 0; i < 6; i++) {
    for (const url of [
      'https://raw.githubusercontent.com/' + REPO + '/main/horarios/' + nome + '?t=' + Date.now(),
      'https://api.github.com/repos/' + REPO + '/contents/horarios/' + nome + '?ref=main',
    ]) {
      try {
        const r = await fetch(url, { headers: url.includes('api.github') ? { accept: 'application/vnd.github.raw' } : {} });
        if (!r.ok) continue;
        const buf = Buffer.from(await r.arrayBuffer());
        if (crypto.createHash('sha256').update(buf).digest('hex') === hash) return buf;
      } catch {}
    }
    await espera(10000);
  }
  throw new Error('não consegui baixar a versão certa de ' + nome);
}
function tipoImagem(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return 'image/png';
  if (buf[0] === 0xff && buf[1] === 0xd8) return 'image/jpeg';
  if (buf.slice(0, 4).toString() === 'RIFF') return 'image/webp';
  if (buf.slice(0, 3).toString() === 'GIF') return 'image/gif';
  return null;
}

(async () => {
  const pagina = await baixar('index.html', HASH_PAGINA);
  let srv = fs.readFileSync(DIR + '/server.js', 'utf8');
  if (hashDe(srv) !== HASH_SERVER) {
    for (const [de, para] of TROCAS) { if (srv.split(de).length !== 2) throw new Error('trecho do servidor não encontrado: ' + de.trim().slice(0, 50)); srv = srv.replace(de, para); }
    if (hashDe(srv) !== HASH_SERVER) throw new Error('o servidor remendado não bateu com a versão testada');
  }
  fs.writeFileSync(DIR + '/novo-server.js', srv);
  sh('node --check ' + DIR + '/novo-server.js');
  fs.unlinkSync(DIR + '/novo-server.js');

  sh('systemctl stop horarios');
  fs.writeFileSync(DIR + '/server.js', srv);
  fs.writeFileSync(DIR + '/index.html', pagina);

  // Logos e cores do agendador
  const relatorio = [];
  try {
    const cfgF = DIR + '/dados/config.json';
    const cfg = JSON.parse(fs.readFileSync(cfgF, 'utf8'));
    const AG = '/opt/agendador/app/data';
    let projetos = {}; try { projetos = JSON.parse(fs.readFileSync(AG + '/projetos.json', 'utf8')); } catch {}
    if (projetos.projetos && typeof projetos.projetos === 'object') projetos = projetos.projetos;
    let arquivos = []; try { arquivos = fs.readdirSync(AG + '/projetos'); } catch {}
    fs.mkdirSync(DIR + '/dados/logos', { recursive: true });
    for (const a of cfg.acoes || []) {
      const k = chave(a.nome);
      const p = projetos[k];
      if (p && /^#[0-9a-f]{6}$/i.test(p.cor || '')) a.cor = p.cor;
      if (a.logo) continue;
      const nomeArq = (p && typeof p.logo === 'string' && arquivos.includes(p.logo)) ? p.logo : arquivos.find((f) => chave(f.replace(/\.[a-z0-9]+$/i, '')) === k || f.toLowerCase().startsWith(k + '.') || f.toLowerCase().startsWith(k + '-'));
      if (!nomeArq) continue;
      const buf = fs.readFileSync(path.join(AG, 'projetos', nomeArq));
      const tipo = tipoImagem(buf);
      if (!tipo) continue;
      fs.writeFileSync(path.join(DIR, 'dados', 'logos', a.id), buf);
      a.logo = Date.now(); a.logoTipo = tipo;
      relatorio.push(a.nome);
    }
    fs.writeFileSync(cfgF, JSON.stringify(cfg));
  } catch (e) { relatorio.push('(logos: ' + e.message + ')'); }

  sh('systemctl start horarios');
  let ok = false;
  for (let i = 0; i < 10 && !ok; i++) { await espera(1500); try { ok = (await fetch('http://127.0.0.1:3100/api/eu')).ok; } catch {} }
  if (!ok) throw new Error('o programa não voltou na porta 3100');
  console.log('Horários de Venda atualizado. Logos copiadas: ' + (relatorio.join(', ') || 'nenhuma'));
})().catch((e) => { try { sh('systemctl start horarios'); } catch {} console.error('ERRO: ' + e.message); process.exit(1); });
