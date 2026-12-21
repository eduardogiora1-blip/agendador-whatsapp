// Programação: lista de tarefas manuais por projeto e horário (compartilhada entre os logins),
// com "feito" por dia, anexos e as mensagens automáticas do dia para referência.
const fs = require('fs');
let s = fs.readFileSync('server.js', 'utf8');
if (s.includes('/api/programacao')) { console.log('já existia'); process.exit(0); }
const marca = "  // ---------- Administração de contas ----------\n";
if (!s.includes(marca)) throw new Error('marca não encontrada');
const CODIGO = String.raw`  // ---------- Programação (tarefas do dia, vista por todos os logins) ----------
  const PROG_FILE = path.join(DATA_DIR, 'programacao.json');
  const PROG_DIR = path.join(DATA_DIR, 'programacao');
  fs.mkdirSync(PROG_DIR, { recursive: true });
  const lerProg = () => {
    try { const j = JSON.parse(fs.readFileSync(PROG_FILE, 'utf8')); return { itens: j.itens || [], feitos: j.feitos || {} }; }
    catch { return { itens: [], feitos: {} }; }
  };
  const salvarProg = (p) => {
    const dias = Object.keys(p.feitos).sort();
    while (dias.length > 45) delete p.feitos[dias.shift()];
    fs.writeFileSync(PROG_FILE + '.tmp', JSON.stringify(p, null, 2));
    fs.renameSync(PROG_FILE + '.tmp', PROG_FILE);
  };
  const uploadProg = multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, PROG_DIR),
      filename: (req, file, cb) => cb(null, crypto.randomUUID() + path.extname(file.originalname)),
    }),
    limits: { fileSize: 64 * 1024 * 1024 },
  });
  const apagarArquivoProg = (nome) => { if (nome) fs.rm(path.join(PROG_DIR, path.basename(nome)), () => {}); };
  const limparItem = (b, antigo) => {
    antigo = antigo || {};
    const hora = /^\d{2}:\d{2}$/.test(b.horario || '') ? b.horario : (antigo.horario || '08:00');
    let dias = antigo.dias || [0, 1, 2, 3, 4, 5, 6];
    if (b.dias !== undefined) {
      try { const d = typeof b.dias === 'string' ? JSON.parse(b.dias) : b.dias; if (Array.isArray(d)) dias = [...new Set(d.map(Number).filter((n) => n >= 0 && n <= 6))].sort(); } catch {}
    }
    const txt = (v, a, max) => String(v !== undefined ? v : (a || '')).trim().slice(0, max);
    return Object.assign({}, antigo, {
      projeto: txt(b.projeto, antigo.projeto, 40) || 'Geral',
      grupo: txt(b.grupo, antigo.grupo, 80),
      horario: hora,
      tipo: txt(b.tipo, antigo.tipo, 20) || 'outro',
      titulo: txt(b.titulo, antigo.titulo, 140),
      instrucoes: String(b.instrucoes !== undefined ? b.instrucoes : (antigo.instrucoes || '')).slice(0, 4000),
      dias,
    });
  };

  app.get('/api/programacao', (req, res) => {
    const p = lerProg();
    const de = Number(req.query.de) || Date.now() - 86400000;
    const ate = Number(req.query.ate) || Date.now() + 86400000;
    const automaticas = [];
    for (const [usuario, inst] of instancias) {
      for (const m of inst.mensagens || []) {
        if (m.horario >= de && m.horario < ate && m.status !== 'perdida') {
          automaticas.push({ id: m.id, horario: m.horario, destinoNome: m.destinoNome, texto: String(m.texto || '').slice(0, 300), arquivoNome: m.arquivoNome || null, status: m.status, conta: usuario });
        }
      }
    }
    res.json({ itens: p.itens, feitos: p.feitos, automaticas, podeEditar: !!req.conta.admin });
  });

  app.post('/api/programacao', soAdmin, uploadProg.single('arquivo'), (req, res) => {
    const p = lerProg();
    const it = limparItem(req.body || {});
    if (!it.titulo) { if (req.file) apagarArquivoProg(req.file.filename); return res.status(400).json({ erro: 'Escreva o que deve ser feito.' }); }
    it.id = crypto.randomUUID();
    it.criadoEm = Date.now();
    if (req.file) { it.arquivo = req.file.filename; it.arquivoNome = req.file.originalname; }
    p.itens.push(it);
    salvarProg(p);
    res.json(it);
  });

  app.put('/api/programacao/:id', soAdmin, uploadProg.single('arquivo'), (req, res) => {
    const p = lerProg();
    const i = p.itens.findIndex((x) => x.id === req.params.id);
    if (i === -1) { if (req.file) apagarArquivoProg(req.file.filename); return res.status(404).json({ erro: 'Não encontrada' }); }
    const it = limparItem(req.body || {}, p.itens[i]);
    if (!it.titulo) { if (req.file) apagarArquivoProg(req.file.filename); return res.status(400).json({ erro: 'Escreva o que deve ser feito.' }); }
    if (req.file) { apagarArquivoProg(it.arquivo); it.arquivo = req.file.filename; it.arquivoNome = req.file.originalname; }
    else if (req.body && req.body.tirarArquivo === '1') { apagarArquivoProg(it.arquivo); it.arquivo = null; it.arquivoNome = null; }
    p.itens[i] = it;
    salvarProg(p);
    res.json(it);
  });

  app.delete('/api/programacao/:id', soAdmin, (req, res) => {
    const p = lerProg();
    const i = p.itens.findIndex((x) => x.id === req.params.id);
    if (i === -1) return res.status(404).json({ erro: 'Não encontrada' });
    const [it] = p.itens.splice(i, 1);
    apagarArquivoProg(it.arquivo);
    for (const dia of Object.keys(p.feitos)) delete p.feitos[dia][it.id];
    salvarProg(p);
    res.json({ ok: true });
  });

  app.post('/api/programacao/:id/feito', (req, res) => {
    const p = lerProg();
    if (!p.itens.some((x) => x.id === req.params.id)) return res.status(404).json({ erro: 'Não encontrada' });
    const dia = String((req.body && req.body.dia) || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) return res.status(400).json({ erro: 'Dia inválido' });
    p.feitos[dia] = p.feitos[dia] || {};
    if (req.body.feito) p.feitos[dia][req.params.id] = { por: req.conta.nome || req.conta.usuario, em: Date.now() };
    else delete p.feitos[dia][req.params.id];
    salvarProg(p);
    res.json({ feitos: p.feitos[dia] });
  });

  app.get('/api/programacao/arquivo/:id', (req, res) => {
    const it = lerProg().itens.find((x) => x.id === req.params.id);
    if (!it || !it.arquivo) return res.status(404).send('Arquivo não encontrado');
    res.download(path.join(PROG_DIR, path.basename(it.arquivo)), it.arquivoNome || it.arquivo);
  });

`;
s = s.replace(marca, CODIGO + marca);
fs.writeFileSync('server.js', s);
console.log('programação adicionada');
