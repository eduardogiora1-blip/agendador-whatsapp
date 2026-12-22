// Instala (ou atualiza) o programa "Horários de Venda" neste servidor, separado do agendador:
// pasta /opt/horarios, serviço "horarios" na porta 3100 e endereço próprio horarios.<ip>.sslip.io.
const fs = require('fs');
const crypto = require('crypto');
const { execSync } = require('child_process');

const REPO = 'eduardogiora1-blip/agendador-whatsapp';
const DIR = '/opt/horarios';
const ARQUIVOS = {
  'server.js': '167447bc59d1f25a5288011db5f3a203e9d3c4e68dd874c559e2a61544bc8c28',
  'index.html': '28c9082e46ea30502ab6873aef3d45587c9a95268a83146a061dabf434dbe037',
};
const sh = (c) => execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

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

(async () => {
  fs.mkdirSync(DIR + '/dados', { recursive: true });
  for (const [nome, hash] of Object.entries(ARQUIVOS)) {
    const buf = await baixar(nome, hash);
    fs.writeFileSync(DIR + '/' + nome + '.novo', buf);
  }
  sh('node --check ' + DIR + '/server.js.novo');
  for (const nome of Object.keys(ARQUIVOS)) fs.renameSync(DIR + '/' + nome + '.novo', DIR + '/' + nome);

  // Código de primeiro acesso (só enquanto a senha não foi criada)
  const cfgF = DIR + '/dados/config.json';
  let cfg = {}; try { cfg = JSON.parse(fs.readFileSync(cfgF, 'utf8')); } catch {}
  if (!cfg.senha && !cfg.codigoInicial) { cfg.codigoInicial = String(crypto.randomInt(100000, 1000000)); fs.writeFileSync(cfgF, JSON.stringify(cfg)); }

  fs.writeFileSync('/etc/systemd/system/horarios.service', [
    '[Unit]', 'Description=Horarios de Venda', 'After=network-online.target', 'Wants=network-online.target', '',
    '[Service]', 'WorkingDirectory=' + DIR, 'Environment=PORT=3100', 'ExecStart=/usr/bin/node server.js', 'Restart=always', 'RestartSec=5', '',
    '[Install]', 'WantedBy=multi-user.target', '',
  ].join('\n'));
  sh('systemctl daemon-reload');
  sh('systemctl enable horarios >/dev/null 2>&1 || true');
  sh('systemctl restart horarios');

  // Endereço próprio no Caddy
  const CF = '/etc/caddy/Caddyfile';
  let caddy = fs.readFileSync(CF, 'utf8');
  const m = caddy.match(/^\s*([0-9a-z-]+\.sslip\.io)\s*\{/m);
  if (!m) throw new Error('não achei o endereço no Caddyfile');
  const dom = 'horarios.' + m[1];
  if (!caddy.includes(dom)) {
    fs.copyFileSync(CF, CF + '.antes-horarios');
    caddy = caddy.trimEnd() + '\n\n' + dom + ' {\n  encode gzip\n  reverse_proxy 127.0.0.1:3100\n}\n';
    fs.writeFileSync(CF, caddy);
    try { sh('caddy validate --config ' + CF + ' --adapter caddyfile'); }
    catch (e) { fs.copyFileSync(CF + '.antes-horarios', CF); throw new Error('Caddyfile inválido, desfeito'); }
    sh('systemctl reload caddy');
  }

  let ok = false;
  for (let i = 0; i < 10 && !ok; i++) { await espera(1500); try { ok = (await fetch('http://127.0.0.1:3100/api/eu')).ok; } catch {} }
  if (!ok) throw new Error('o programa não respondeu na porta 3100');
  cfg = {}; try { cfg = JSON.parse(fs.readFileSync(cfgF, 'utf8')); } catch {}
  console.log('Horários de Venda no ar: https://' + dom + (cfg.codigoInicial ? ' | código de primeiro acesso: ' + cfg.codigoInicial : ''));
})().catch((e) => { console.error('ERRO: ' + e.message); process.exit(1); });
