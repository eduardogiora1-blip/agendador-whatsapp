// Diagnóstico (só leitura): como está a sincronização dos sites no Horários de Venda. Não mostra usuário nem senha.
const fs = require('fs');
const D = '/opt/horarios/dados';
const ler = (f, p) => { try { return JSON.parse(fs.readFileSync(D + '/' + f, 'utf8')); } catch { return p; } };
const cfg = ler('config.json', {});
const vendas = ler('vendas.json', {});
const linhas = [];
for (const a of cfg.acoes || []) {
  const s = a.site || {};
  let host = ''; try { host = s.url ? new URL(s.url).host + new URL(s.url).pathname : ''; } catch { host = '(endereço inválido)'; }
  const minhas = Object.values(vendas).filter((v) => v.a === a.id);
  const ult = minhas.reduce((m, v) => (v.p > m ? v.p : m), '');
  const camp = {}; for (const v of minhas) camp[v.t] = (camp[v.t] || 0) + 1;
  linhas.push(a.nome + ': site=' + (host || 'nenhum') + ' usuario=' + (s.usuario ? 'sim' : 'nao') + ' senha=' + (s.senha ? 'sim' : 'nao') + ' login=' + (s.login || '-') + ' ultimo=' + (s.ultimo || '-') + ' status=' + JSON.stringify(s.status || null) + ' pedidos=' + minhas.length + ' maisRecente=' + ult + ' campanhas=' + JSON.stringify(camp).slice(0, 200));
}
console.log(linhas.join(' || '));
