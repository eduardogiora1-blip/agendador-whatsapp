// Só leitura: procura nos arquivos públicos do painel do site como é feito o login (para o Horários puxar os pedidos).
(async () => {
  const BASE = 'https://goianopremiacoes.online';
  const html = await (await fetch(BASE + '/Mk9painel-4k')).text();
  const js = [...new Set([...html.matchAll(/\/_next\/static\/chunks\/[^"'\s]+?\.js/g)].map((m) => m[0]))];
  const apis = new Set(), trechos = [];
  for (const u of js) {
    let t = ''; try { t = await (await fetch(BASE + u)).text(); } catch { continue; }
    for (const m of t.matchAll(/["'`](\/api\/[A-Za-z0-9_\/-]{2,60})/g)) apis.add(m[1]);
    const i = t.search(/Recuperar senha|Informe o usu/);
    if (i >= 0) {
      const j = t.lastIndexOf('fetch(', i);
      if (j >= 0) trechos.push(t.slice(j, j + 500).replace(/\s+/g, ' '));
    }
  }
  console.log('arquivos: ' + js.length + ' | apis: ' + [...apis].join(', ') + ' || login: ' + trechos.join(' ## ').slice(0, 1500));
})().catch((e) => { console.error('ERRO: ' + e.message); process.exit(1); });
