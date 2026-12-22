// Diagnóstico 2 (só leitura) do Horários de Venda: o que chegou da TulsaPay, sem dados de cliente.
const fs = require('fs');
const D = '/opt/horarios/dados';
const ler = (f, p) => { try { return JSON.parse(fs.readFileSync(D + '/' + f, 'utf8')); } catch { return p; } };
const cfg = ler('config.json', {});
const vendas = ler('vendas.json', {});
const semAc = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const acao = (v) => {
  const t = semAc((v.x || '') + ' | ' + (v.t || ''));
  for (const a of cfg.acoes || []) {
    const ps = String(a.palavras && a.palavras.trim() ? a.palavras : a.nome).split(',').map((p) => semAc(p.trim())).filter(Boolean);
    if (ps.some((p) => t.includes(p))) return a.nome;
  }
  return '(nenhuma)';
};
const PERM = /^(status|event|type|payment_status|paymentstatus|amount|gross_amount|net_amount|value|paid_at|paidat|created_at|updated_at|title|name|description|product_name|payment_method|method)$/i;
const NAO = /^(customer|cliente|buyer|comprador|payer|pagador|document|address|endereco|shipping|card|pix|email|phone|telefone|cpf)$/i;
function resumo(o, prof) {
  if (prof > 4 || o === null || typeof o !== 'object') return undefined;
  const r = {};
  for (const k of Object.keys(o)) {
    if (NAO.test(k)) { r[k] = '(oculto)'; continue; }
    const v = o[k];
    if (v && typeof v === 'object') r[k] = Array.isArray(v) ? v.slice(0, 3).map((x) => resumo(x, prof + 1)) : resumo(v, prof + 1);
    else r[k] = PERM.test(k) ? String(v).slice(0, 80) : typeof v;
  }
  return r;
}
const lista = Object.entries(vendas);
const porStatus = {};
for (const [, v] of lista) porStatus[v.s] = (porStatus[v.s] || 0) + 1;
const linhas = [];
linhas.push('vendas guardadas: ' + lista.length + ' ' + JSON.stringify(porStatus) + ' | ultimo aviso: ' + (cfg.ultimoWebhook ? new Date(cfg.ultimoWebhook).toISOString() : 'nunca') + ' | chaves: ' + (cfg.tulsa && cfg.tulsa.publica ? 'sim' : 'nao'));
linhas.push('acoes: ' + (cfg.acoes || []).map((a) => a.nome + '=' + a.palavras).join('; '));
const cont = {}; for (const [, v] of lista) if (v.s === 'PAID') { const n = acao(v); cont[n] = (cont[n] || 0) + 1; }
linhas.push('pagas por acao: ' + JSON.stringify(cont));
for (const [, v] of lista.slice(-4)) linhas.push('venda: status=' + v.s + ' valor=' + v.v + ' pago=' + v.p + ' titulo="' + String(v.t).slice(0, 80) + '" texto="' + String(v.x).slice(0, 120) + '" acao=' + acao(v) + ' origem=' + v.o);
let log = ''; try { log = fs.readFileSync(D + '/webhook.log', 'utf8'); } catch {}
for (const l of log.trim().split('\n').filter(Boolean).slice(-4)) {
  const i = l.indexOf(' ');
  let corpo; try { corpo = JSON.parse(l.slice(i + 1)); } catch { corpo = null; }
  linhas.push('aviso ' + l.slice(0, i) + ': ' + (corpo ? JSON.stringify(resumo(corpo, 0)) : l.slice(i + 1, i + 400)).slice(0, 900));
}
console.log(linhas.join(' || '));
