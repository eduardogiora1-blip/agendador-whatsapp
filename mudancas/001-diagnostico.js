// Página de diagnóstico (só admin): /api/admin/diagnostico mostra os registros do programa e do atualizador.
const fs = require('fs');
let s = fs.readFileSync('server.js', 'utf8');
if (s.includes("/api/admin/diagnostico")) { console.log('já existia'); process.exit(0); }
const marca = "  // ---------- Administração de contas ----------\n";
if (!s.includes(marca)) throw new Error('marca não encontrada');
s = s.replace(marca, `  app.get('/api/admin/diagnostico', soAdmin, (req, res) => {
    const ler = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', timeout: 8000 }); } catch (e) { return String(e.stdout || e.message); } };
    let reg = ''; try { reg = fs.readFileSync('/opt/agendador/atualizador/registro.txt', 'utf8').split('\\n').slice(-60).join('\\n'); } catch {}
    res.type('text/plain').send('== Atualizador ==\\n' + reg + '\\n\\n== Programa (últimas 150 linhas) ==\\n' + ler('journalctl', ['-u', 'agendador', '-n', '150', '--no-pager', '-o', 'short-iso']));
  });

` + marca);
fs.writeFileSync('server.js', s);
console.log('diagnóstico adicionado');
