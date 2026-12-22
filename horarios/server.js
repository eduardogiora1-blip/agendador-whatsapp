// Horários de Venda — recebe as vendas da TulsaPay por webhook e mostra os horários de pico por ação.
// Só usa módulos do próprio Node (sem npm).
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3100;
const DADOS = path.join(__dirname, 'dados');
fs.mkdirSync(DADOS, { recursive: true });
const CFG_F = path.join(DADOS, 'config.json');
const VENDAS_F = path.join(DADOS, 'vendas.json');
const LOG_F = path.join(DADOS, 'webhook.log');
const TULSA = 'https://api-gateway.tulsapagamentos.com';

function lerJSON(f, padrao) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return padrao; } }
function gravarJSON(f, v) { fs.writeFileSync(f + '.tmp', JSON.stringify(v)); fs.renameSync(f + '.tmp', f); }
const uid = () => crypto.randomBytes(6).toString('hex');

let cfg = lerJSON(CFG_F, {});
if (!cfg.segredo) cfg.segredo = crypto.randomBytes(32).toString('hex');
if (!cfg.tokenWebhook) cfg.tokenWebhook = crypto.randomBytes(18).toString('base64url');
if (!cfg.tulsa) cfg.tulsa = { publica: '', secreta: '' };
if (!Array.isArray(cfg.acoes)) {
  cfg.acoes = [
    ['Goiano', 'goiano', '#16a34a'], ['Mauro', 'mauro', '#2563eb'], ['Santana', 'santana', '#111827'],
    ['Laércio', 'laercio', '#ea580c'], ['Munhoz', 'munhoz', '#9333ea'],
  ].map(([nome, palavras, cor]) => ({ id: uid(), nome, palavras, cor }));
}
const salvarCfg = () => gravarJSON(CFG_F, cfg);
salvarCfg();

let vendas = lerJSON(VENDAS_F, {});
let timerVendas = null;
function salvarVendas() { clearTimeout(timerVendas); timerVendas = setTimeout(() => gravarJSON(VENDAS_F, vendas), 300); }

function registrar(linha) {
  try {
    fs.appendFileSync(LOG_F, new Date().toISOString() + ' ' + linha + '\n');
    const st = fs.statSync(LOG_F);
    if (st.size > 2e6) { const t = fs.readFileSync(LOG_F, 'utf8'); fs.writeFileSync(LOG_F, t.slice(-1e6)); }
  } catch {}
}

// ---------- Leitura das transações (mesma lógica do Lando, tolerante a formatos) ----------
function desembrulhar(corpo) {
  if (!corpo || typeof corpo !== 'object') return {};
  for (const k of ['data', 'transaction', 'transacao', 'payload', 'object']) {
    const v = corpo[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) return Object.assign({}, corpo, v);
  }
  return corpo;
}
function primeiro(obj, chaves) {
  for (const k of chaves) { const v = obj && obj[k]; if (v !== undefined && v !== null && v !== '') return v; }
  return undefined;
}
function normalizarStatus(s) {
  if (s === undefined || s === null) return 'UNKNOWN';
  const t = String(s).trim().toLowerCase();
  if (['1', 'paid', 'pago', 'approved_paid', 'completed', 'complete', 'confirmed', 'succeeded', 'success', 'concluido', 'aprovado', 'approved'].includes(t)) return 'PAID';
  if (['0', 'pending', 'pendente', 'waiting_payment', 'waiting', 'processing', 'created', 'aguardando', 'generated', 'gerado'].includes(t)) return 'PENDING';
  if (['4', 'refunded', 'estornado', 'chargeback', 'chargedback', 'reembolsado', 'med', 'infraction'].includes(t)) return 'REFUNDED';
  if (['2', 'failed', 'falhou', 'refused', 'recusado', 'error'].includes(t)) return 'FAILED';
  if (['3', 'cancelled', 'canceled', 'cancelado', 'expired', 'expirado'].includes(t)) return 'CANCELLED';
  if (/refund|estorn|chargeback/.test(t)) return 'REFUNDED';
  if (/cancel|expir/.test(t)) return 'CANCELLED';
  if (/fail|refus/.test(t)) return 'FAILED';
  if (/paid|pago/.test(t)) return 'PAID';
  if (/pend|wait|creat|generat/.test(t)) return 'PENDING';
  return 'UNKNOWN';
}
function paraCentavos(v) {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v === 'number') return Number.isInteger(v) ? v : Math.round(v * 100);
  let s = String(v).trim().replace(/[^\d.,-]/g, '');
  if (!s) return null;
  const temDecimal = /[.,]\d{1,2}$/.test(s);
  if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(',', '.');
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return temDecimal ? Math.round(n * 100) : Math.round(n);
}
function reaisParaCentavos(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}
const CHAVES_PRODUTO = new Set(['title', 'titulo', 'name', 'nome', 'description', 'descricao', 'product', 'produto', 'product_name',
  'productname', 'offer', 'oferta', 'metadata', 'externalref', 'external_ref', 'external_reference', 'referenceid', 'reference_id',
  'campaign', 'campanha', 'rifa', 'sku', 'items', 'itens', 'products', 'produtos']);
const CHAVES_IGNORAR = new Set(['customer', 'cliente', 'buyer', 'comprador', 'payer', 'pagador', 'pix', 'card', 'cartao', 'document', 'address', 'endereco', 'shipping']);
function textoDoProduto(obj, dentro, prof) {
  dentro = !!dentro; prof = prof || 0;
  if (prof > 6 || obj === null || obj === undefined) return '';
  if (typeof obj === 'string') return dentro ? obj : '';
  if (typeof obj !== 'object') return '';
  const partes = [];
  if (Array.isArray(obj)) { for (const x of obj) partes.push(textoDoProduto(x, dentro, prof + 1)); }
  else {
    for (const k of Object.keys(obj)) {
      const v = obj[k], kl = k.toLowerCase();
      if (CHAVES_IGNORAR.has(kl)) continue;
      const produto = dentro || CHAVES_PRODUTO.has(kl);
      if (typeof v === 'string' && kl === 'metadata') { try { partes.push(textoDoProduto(JSON.parse(v), true, prof + 1)); } catch { partes.push(v); } }
      else partes.push(textoDoProduto(v, produto, prof + 1));
    }
  }
  return partes.filter(Boolean).join(' | ');
}
function statusDaLista(codigo, temE2E) {
  const c = String(codigo).trim();
  if (c === '2') return 'PAID';
  if (c === '0') return temE2E ? 'PAID' : 'PENDING';
  if (c === '3') return 'CANCELLED';
  if (c === '4') return 'REFUNDED';
  return temE2E ? 'PAID' : 'UNKNOWN';
}
function dataValida(v) {
  if (!v) return null;
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(v.trim())) v = v.trim().replace(' ', 'T') + 'Z';
  const d = new Date(typeof v === 'number' && v < 1e12 ? v * 1000 : v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}
function normalizarTransacao(original) {
  const t = desembrulhar(original);
  const id = primeiro(t, ['transaction_id', 'transactionId', 'id', 'internal_id', 'internalId', 'external_reference', 'end_to_end_id']);
  const temE2E = Boolean(primeiro(t, ['end_to_end_id', 'endToEndId', 'e2e_id']));
  let status;
  if (t.payment_status !== undefined && t.payment_status !== null && t.status === undefined) status = statusDaLista(t.payment_status, temE2E);
  else {
    const bruto = primeiro(t, ['status', 'payment_status', 'paymentStatus', 'situacao', 'status_code']);
    status = normalizarStatus(bruto !== undefined ? bruto : primeiro(original || {}, ['status', 'event', 'type']));
  }
  const bruto = primeiro(t, ['gross_amount', 'grossAmount']);
  const valor = bruto !== undefined ? reaisParaCentavos(bruto) : paraCentavos(primeiro(t, ['amount', 'amount_cents', 'value', 'valor', 'total', 'paid_amount', 'paidAmount']));
  const criadoEm = primeiro(t, ['created_at', 'createdAt', 'data_criacao', 'date_created']) || null;
  let pagoEm = primeiro(t, ['paid_at', 'paidAt', 'data_pagamento', 'approved_at', 'approvedAt']) || null;
  if (status === 'PAID' && !pagoEm) pagoEm = primeiro(t, ['updated_at', 'updatedAt']) || null;
  const itens = Array.isArray(t.items) ? t.items : [];
  const titulo = (itens.map((i) => i && (i.title || i.name)).filter(Boolean).join(', ') || primeiro(t, ['description', 'descricao', 'product_name', 'title']) || '').toString().slice(0, 200);
  return {
    id: id !== undefined ? String(id) : null, status, valor, criadoEm: dataValida(criadoEm), pagoEm: dataValida(pagoEm),
    titulo, texto: textoDoProduto(t).slice(0, 600),
  };
}
const PESO = { UNKNOWN: -1, PENDING: 0, FAILED: 1, CANCELLED: 1, PAID: 2, REFUNDED: 3 };
function guardarVenda(v, origem) {
  if (!v || !v.id) return false;
  const a = vendas[v.id];
  const stA = a ? a.s : 'UNKNOWN';
  const s = (PESO[v.status] !== undefined ? PESO[v.status] : -1) >= (PESO[stA] !== undefined ? PESO[stA] : -1) ? v.status : stA;
  const n = {
    s: s === 'UNKNOWN' ? 'PENDING' : s,
    v: v.valor != null ? v.valor : (a ? a.v : 0),
    c: (a && a.c) || v.criadoEm || v.pagoEm || new Date().toISOString(),
    p: (a && a.p) || ((s === 'PAID' || s === 'REFUNDED') ? (v.pagoEm || new Date().toISOString()) : null),
    t: v.titulo || (a && a.t) || '',
    x: v.texto || (a && a.x) || '',
    o: (a && a.o) || origem,
  };
  vendas[v.id] = n;
  salvarVendas();
  return true;
}

// ---------- Identificação da ação por palavras-chave ----------
const semAcento = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function identificar(venda) {
  const texto = semAcento((venda.x || '') + ' | ' + (venda.t || ''));
  if (!texto.trim()) return '';
  for (const a of cfg.acoes) {
    const ps = String(a.palavras && a.palavras.trim() ? a.palavras : a.nome).split(',').map((p) => semAcento(p.trim())).filter(Boolean);
    if (ps.some((p) => texto.includes(p))) return a.id;
  }
  return '';
}

// ---------- TulsaPay ----------
const cabecalhosTulsa = () => ({ 'x-public-key': cfg.tulsa.publica || '', 'x-secret-key': cfg.tulsa.secreta || '', accept: 'application/json' });
const temChaves = () => Boolean(cfg.tulsa.publica && cfg.tulsa.secreta);
async function buscarTransacao(id) {
  if (!temChaves() || !id) return null;
  try {
    const r = await fetch(TULSA + '/v1/transactions/' + encodeURIComponent(id), { headers: cabecalhosTulsa(), signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    const j = await r.json().catch(() => null);
    return j && j.data ? j.data : null;
  } catch { return null; }
}
async function listarTransacoes() {
  const r = await fetch(TULSA + '/v1/transactions', { headers: cabecalhosTulsa(), signal: AbortSignal.timeout(10000) });
  if (r.status === 401 || r.status === 403) throw new Error('A TulsaPay não aceitou as chaves. Confira se copiou certinho.');
  if (!r.ok) throw new Error('A TulsaPay respondeu com erro ' + r.status + '.');
  const j = await r.json().catch(() => null);
  if (j && Array.isArray(j.data)) return j.data;
  if (j && j.data && Array.isArray(j.data.items)) return j.data.items;
  return Array.isArray(j) ? j : [];
}

// ---------- Login ----------
function hashSenha(senha, sal) { return crypto.scryptSync(String(senha), sal, 32).toString('hex'); }
function assinar(txt) { return crypto.createHmac('sha256', cfg.segredo).update(txt).digest('base64url'); }
function criarSessao() { const exp = Date.now() + 30 * 864e5; return exp + '.' + assinar('s' + exp); }
function cookies(req) {
  const o = {};
  String(req.headers.cookie || '').split(';').forEach((p) => { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); });
  return o;
}
function logado(req) {
  const c = cookies(req).hv;
  if (!c || !cfg.senha) return false;
  const [exp, sig] = c.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const esperado = assinar('s' + exp);
  return sig.length === esperado.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(esperado));
}
const tentativas = new Map();
function bloqueado(ip) {
  const t = tentativas.get(ip) || { n: 0, ate: 0 };
  return t.ate > Date.now();
}
function falhou(ip) {
  const t = tentativas.get(ip) || { n: 0, ate: 0 };
  t.n += 1; if (t.n >= 6) { t.ate = Date.now() + 10 * 60e3; t.n = 0; }
  tentativas.set(ip, t);
}

// ---------- HTTP ----------
function enviar(res, status, corpo, extra) {
  const h = Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, extra || {});
  res.writeHead(status, h);
  res.end(typeof corpo === 'string' ? corpo : JSON.stringify(corpo));
}
function lerCorpo(req) {
  return new Promise((ok, erro) => {
    let t = '';
    req.on('data', (d) => { t += d; if (t.length > 2e6) { erro(new Error('grande demais')); req.destroy(); } });
    req.on('end', () => ok(t));
    req.on('error', erro);
  });
}
function lerJSONCorpo(t) {
  try { return JSON.parse(t); } catch { return Object.fromEntries(new URLSearchParams(t)); }
}
const urlWebhook = (req) => 'https://' + (req.headers['x-forwarded-host'] || req.headers.host) + '/webhook/tulsa?token=' + cfg.tokenWebhook;
const cookieSessao = (v, idade) => 'hv=' + v + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + idade;
const PAGINA = path.join(__dirname, 'index.html');

const servidor = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  try {
    // Webhook da TulsaPay
    if (u.pathname === '/webhook/tulsa') {
      if (u.searchParams.get('token') !== cfg.tokenWebhook) return enviar(res, 401, { ok: false });
      if (req.method === 'GET') return enviar(res, 200, { ok: true, mensagem: 'Webhook do Horários de Venda pronto.' });
      if (req.method !== 'POST') return enviar(res, 405, { ok: false });
      const corpo = lerJSONCorpo(await lerCorpo(req));
      registrar(JSON.stringify(corpo).slice(0, 3000));
      cfg.ultimoWebhook = Date.now(); salvarCfg();
      let v = normalizarTransacao(corpo);
      if (v.id) {
        const oficial = await buscarTransacao(v.id);
        if (oficial) {
          const c = normalizarTransacao(oficial);
          v = Object.assign({}, v, {
            status: c.status !== 'UNKNOWN' ? c.status : v.status,
            valor: c.valor != null ? c.valor : v.valor,
            pagoEm: c.pagoEm || v.pagoEm, criadoEm: v.criadoEm || c.criadoEm,
            titulo: v.titulo || c.titulo, texto: v.texto || c.texto,
          });
        }
        guardarVenda(v, 'webhook');
      }
      return enviar(res, 200, { ok: true });
    }

    if (u.pathname === '/' || u.pathname === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(fs.readFileSync(PAGINA));
    }

    if (u.pathname === '/api/eu') return enviar(res, 200, { logado: logado(req), precisaCriar: !cfg.senha });

    if (u.pathname === '/api/criar-senha' && req.method === 'POST') {
      if (cfg.senha) return enviar(res, 400, { erro: 'A senha já foi criada.' });
      if (bloqueado(ip)) return enviar(res, 429, { erro: 'Muitas tentativas. Espere 10 minutos.' });
      const b = lerJSONCorpo(await lerCorpo(req));
      if (!cfg.codigoInicial || String(b.codigo || '').trim() !== String(cfg.codigoInicial)) { falhou(ip); return enviar(res, 400, { erro: 'Código de acesso errado.' }); }
      if (String(b.senha || '').length < 6) return enviar(res, 400, { erro: 'A senha precisa ter pelo menos 6 caracteres.' });
      const sal = crypto.randomBytes(16).toString('hex');
      cfg.senha = { sal, hash: hashSenha(b.senha, sal) }; delete cfg.codigoInicial; salvarCfg();
      return enviar(res, 200, { ok: true }, { 'Set-Cookie': cookieSessao(criarSessao(), 30 * 86400) });
    }

    if (u.pathname === '/api/entrar' && req.method === 'POST') {
      if (bloqueado(ip)) return enviar(res, 429, { erro: 'Muitas tentativas. Espere 10 minutos.' });
      const b = lerJSONCorpo(await lerCorpo(req));
      if (!cfg.senha) return enviar(res, 400, { erro: 'Crie a senha primeiro.' });
      const h = hashSenha(b.senha || '', cfg.senha.sal);
      if (h.length !== cfg.senha.hash.length || !crypto.timingSafeEqual(Buffer.from(h), Buffer.from(cfg.senha.hash))) { falhou(ip); return enviar(res, 401, { erro: 'Senha errada.' }); }
      tentativas.delete(ip);
      return enviar(res, 200, { ok: true }, { 'Set-Cookie': cookieSessao(criarSessao(), 30 * 86400) });
    }

    if (u.pathname === '/api/sair') return enviar(res, 200, { ok: true }, { 'Set-Cookie': cookieSessao('', 0) });

    if (u.pathname.startsWith('/api/') && !logado(req)) return enviar(res, 401, { erro: 'Entre de novo.' });

    if (u.pathname === '/api/config' && req.method === 'GET') {
      return enviar(res, 200, {
        acoes: cfg.acoes, webhook: urlWebhook(req), ultimoWebhook: cfg.ultimoWebhook || null,
        tulsa: { publica: cfg.tulsa.publica ? '••••' + cfg.tulsa.publica.slice(-4) : '', secreta: cfg.tulsa.secreta ? '••••' + cfg.tulsa.secreta.slice(-4) : '' },
        totalVendas: Object.keys(vendas).length,
      });
    }
    if (u.pathname === '/api/config' && req.method === 'PUT') {
      const b = lerJSONCorpo(await lerCorpo(req));
      if (Array.isArray(b.acoes)) {
        cfg.acoes = b.acoes.slice(0, 50).map((a) => ({
          id: String(a.id || uid()).slice(0, 20), nome: String(a.nome || '').slice(0, 40) || 'Sem nome',
          palavras: String(a.palavras || '').slice(0, 300), cor: /^#[0-9a-f]{6}$/i.test(a.cor || '') ? a.cor : '#16a34a',
        }));
      }
      if (typeof b.publica === 'string' && b.publica.trim()) cfg.tulsa.publica = b.publica.trim();
      if (typeof b.secreta === 'string' && b.secreta.trim()) cfg.tulsa.secreta = b.secreta.trim();
      if (b.apagarChaves) cfg.tulsa = { publica: '', secreta: '' };
      salvarCfg();
      return enviar(res, 200, { ok: true });
    }
    if (u.pathname === '/api/importar' && req.method === 'POST') {
      if (!temChaves()) return enviar(res, 400, { erro: 'Coloque as chaves da TulsaPay primeiro.' });
      const lista = await listarTransacoes();
      let n = 0;
      for (const t of lista) if (guardarVenda(normalizarTransacao(t), 'importacao')) n++;
      return enviar(res, 200, { ok: true, importadas: n });
    }
    if (u.pathname === '/api/vendas') {
      const lista = [], semAcao = new Map();
      for (const id of Object.keys(vendas)) {
        const v = vendas[id];
        if (v.s !== 'PAID' || !v.p) continue;
        const acao = identificar(v);
        lista.push([Date.parse(v.p), v.v || 0, acao]);
        if (!acao) { const k = v.t || v.x || '(sem título)'; semAcao.set(k, (semAcao.get(k) || 0) + 1); }
      }
      lista.sort((a, b) => a[0] - b[0]);
      const exemplos = [...semAcao.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([titulo, n]) => ({ titulo: titulo.slice(0, 120), n }));
      return enviar(res, 200, { acoes: cfg.acoes, vendas: lista, semAcao: exemplos });
    }
    if (u.pathname === '/api/registro') {
      let t = ''; try { t = fs.readFileSync(LOG_F, 'utf8'); } catch {}
      return enviar(res, 200, { linhas: t.trim().split('\n').slice(-5) });
    }
    enviar(res, 404, { erro: 'Não encontrado.' });
  } catch (e) {
    console.error(e);
    enviar(res, 500, { erro: e.message || 'Erro.' });
  }
});
servidor.listen(PORT, '127.0.0.1', () => console.log('Horários de Venda na porta ' + PORT));
process.on('SIGTERM', () => { clearTimeout(timerVendas); try { gravarJSON(VENDAS_F, vendas); } catch {} process.exit(0); });
