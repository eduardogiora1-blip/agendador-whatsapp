// Visual novo (minimalista, com cores e ícones) + aba "Programação" para as tarefas manuais.
const fs = require('fs');
const ARQ = 'public/index.html';
let h = fs.readFileSync(ARQ, 'utf8');
if (h.includes('id="vistaProg"')) { console.log('já existia'); process.exit(0); }

const CSS = String.raw`
  :root {
    --fundo:#f3f4f6; --painel:#ffffff; --painel2:#f8fafb; --linha:#e6e8ec; --linha-forte:#d3d7dd;
    --tinta:#111827; --suave:#4b5563; --mudo:#8b93a1;
    --verde:#0f9d6e; --verde-esc:#0b7a55; --verde-claro:#e3f6ee;
    --azul:#2563eb; --azul-claro:#e8efff; --ambar:#b45309; --ambar-claro:#fdf1dc; --verm:#dc2626; --verm-claro:#fde8e8;
    --roxo:#7c3aed; --raio:18px; --raio-p:12px;
    --sombra:0 1px 2px rgba(16,24,40,.04), 0 8px 24px -12px rgba(16,24,40,.12);
    color-scheme: light;
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-tema="claro"]) {
      --fundo:#0c0f13; --painel:#14181e; --painel2:#1a1f26; --linha:#252b33; --linha-forte:#333b45;
      --tinta:#eef1f5; --suave:#aab2bd; --mudo:#7a8390;
      --verde:#34d399; --verde-esc:#34d399; --verde-claro:#123227;
      --azul:#7aa2ff; --azul-claro:#17233f; --ambar:#f5b74e; --ambar-claro:#33270f; --verm:#f87171; --verm-claro:#3a1717;
      --sombra:0 1px 2px rgba(0,0,0,.3), 0 10px 30px -14px rgba(0,0,0,.6);
      color-scheme: dark;
    }
  }
  * { box-sizing:border-box; }
  html, body { margin:0; }
  body { background:var(--fundo); color:var(--tinta); font:15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif; -webkit-font-smoothing:antialiased; }
  button, input, select, textarea { font:inherit; color:inherit; }
  :focus-visible { outline:2px solid var(--verde); outline-offset:2px; }
  [hidden] { display:none !important; }
  .ic { width:18px; height:18px; flex:none; fill:none; stroke:currentColor; stroke-width:1.9; stroke-linecap:round; stroke-linejoin:round; }

  /* topo */
  .topo { position:sticky; top:0; z-index:20; background:color-mix(in srgb, var(--painel) 86%, transparent); backdrop-filter:saturate(1.4) blur(14px); -webkit-backdrop-filter:saturate(1.4) blur(14px); border-bottom:1px solid var(--linha); }
  .topo-in { max-width:1240px; margin:0 auto; padding:10px 24px; display:flex; align-items:center; gap:18px; }
  .marca { display:flex; align-items:center; gap:10px; font-weight:750; font-size:16px; letter-spacing:-.01em; white-space:nowrap; }
  .marca .logo { width:32px; height:32px; border-radius:10px; display:grid; place-items:center; color:#fff; background:linear-gradient(135deg,#22c55e,#0f9d6e 55%,#0b7a55); box-shadow:0 6px 16px -6px rgba(15,157,110,.7); }
  .marca .logo .ic { width:18px; height:18px; stroke-width:2.2; }
  .nav { display:flex; gap:4px; padding:4px; background:var(--painel2); border:1px solid var(--linha); border-radius:14px; }
  .nav-b { display:flex; align-items:center; gap:8px; border:0; background:none; padding:7px 14px; border-radius:10px; font-weight:600; font-size:14px; color:var(--suave); cursor:pointer; position:relative; }
  .nav-b:hover { color:var(--tinta); }
  .nav-b[aria-current="page"] { background:var(--painel); color:var(--tinta); box-shadow:0 1px 2px rgba(0,0,0,.06), 0 0 0 1px var(--linha); }
  .nav-b[aria-current="page"] .ic { color:var(--verde); }
  .nav-n { font-style:normal; min-width:20px; height:20px; padding:0 6px; border-radius:99px; background:var(--verm); color:#fff; font-size:11.5px; font-weight:700; display:inline-grid; place-items:center; }
  .topo-dir { margin-left:auto; display:flex; align-items:center; gap:10px; }
  .estado { display:flex; align-items:center; gap:8px; padding:6px 12px; border-radius:99px; font-size:13px; font-weight:600; background:var(--painel2); border:1px solid var(--linha); color:var(--suave); white-space:nowrap; }
  .estado i { width:8px; height:8px; border-radius:50%; background:var(--mudo); }
  .estado.ok { background:var(--verde-claro); border-color:transparent; color:var(--verde-esc); }
  .estado.ok i { background:var(--verde); animation:pulso 2.4s ease-out infinite; }
  .estado.ruim { background:var(--verm-claro); border-color:transparent; color:var(--verm); }
  .estado.ruim i { background:var(--verm); }
  .estado.espera { background:var(--ambar-claro); border-color:transparent; color:var(--ambar); }
  .estado.espera i { background:var(--ambar); }
  @keyframes pulso { 0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--verde) 55%,transparent)} 70%,100%{box-shadow:0 0 0 7px transparent} }
  .conta-btn { display:flex; align-items:center; gap:8px; border:1px solid var(--linha); background:var(--painel); border-radius:99px; padding:4px 12px 4px 4px; font-weight:600; font-size:13.5px; cursor:pointer; max-width:200px; }
  .conta-btn:hover { border-color:var(--linha-forte); }
  .conta-btn .av { width:28px; height:28px; border-radius:50%; background:linear-gradient(135deg,#34d399,#0f9d6e); color:#fff; display:grid; place-items:center; font-size:12.5px; font-weight:700; flex:none; text-transform:uppercase; }
  .conta-btn span:last-child { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }

  /* páginas */
  main { max-width:1240px; margin:0 auto; padding:26px 24px 60px; }
  .hero { display:flex; align-items:flex-end; justify-content:space-between; gap:16px; flex-wrap:wrap; margin-bottom:18px; }
  .hero h1 { margin:0; font-size:26px; letter-spacing:-.02em; line-height:1.2; }
  .hero p { margin:4px 0 0; color:var(--suave); }
  .hero p strong { color:var(--tinta); }
  .hero-acoes { display:flex; gap:10px; align-items:center; flex-wrap:wrap; }
  .grade { display:grid; grid-template-columns:minmax(0,430px) minmax(0,1fr); gap:20px; align-items:start; }
  @media (max-width:980px) { .grade { grid-template-columns:minmax(0,1fr); } }
  .caixa { background:var(--painel); border:1px solid var(--linha); border-radius:var(--raio); box-shadow:var(--sombra); overflow:hidden; }
  .caixa > header { display:flex; align-items:center; gap:10px; padding:18px 20px 6px; }
  .caixa > header h2 { margin:0; font-size:16px; letter-spacing:-.01em; }
  .h-ic { width:32px; height:32px; border-radius:10px; display:grid; place-items:center; flex:none; }
  .h-ic.verde { background:var(--verde-claro); color:var(--verde-esc); }
  .h-ic.azul { background:var(--azul-claro); color:var(--azul); }
  .corpo { padding:12px 20px 20px; }
  .campo { margin-bottom:16px; }
  .campo > label, .rotulo { display:flex; align-items:center; gap:6px; font-weight:600; font-size:13px; margin-bottom:6px; color:var(--tinta); }
  .dica { color:var(--mudo); font-weight:500; }
  .contador { margin-left:auto; color:var(--mudo); font-weight:500; font-variant-numeric:tabular-nums; }
  input[type=text], input[type=password], input[type=time], input[type=datetime-local], select, textarea {
    width:100%; padding:10px 12px; border:1px solid var(--linha-forte); border-radius:var(--raio-p); background:var(--painel); font-size:15px; transition:border-color .15s, box-shadow .15s; }
  input:focus, select:focus, textarea:focus { outline:none; border-color:var(--verde); box-shadow:0 0 0 4px color-mix(in srgb, var(--verde) 16%, transparent); }
  textarea { min-height:120px; resize:vertical; }
  .grupo-busca { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:8px; }
  #chatsMsg { font-size:12.5px; color:var(--mudo); margin-top:6px; }
  .btn { display:inline-flex; align-items:center; justify-content:center; gap:7px; border:1px solid var(--linha-forte); background:var(--painel); border-radius:var(--raio-p); padding:9px 14px; font-weight:600; font-size:14px; cursor:pointer; text-decoration:none; color:var(--tinta); transition:background .15s, border-color .15s, transform .05s; white-space:nowrap; }
  .btn:hover { background:var(--painel2); border-color:var(--mudo); }
  .btn:active { transform:translateY(1px); }
  .btn:disabled { opacity:.55; cursor:default; }
  .btn.principal { background:var(--verde); border-color:var(--verde); color:#fff; padding:11px 18px; box-shadow:0 8px 18px -10px color-mix(in srgb, var(--verde) 80%, transparent); }
  .btn.principal:hover { background:var(--verde-esc); border-color:var(--verde-esc); }
  @media (prefers-color-scheme: dark) { :root:not([data-tema="claro"]) .btn.principal { color:#052e1f; } }
  .btn.pequeno { padding:6px 10px; font-size:13px; border-radius:10px; }
  .btn.pequeno .ic { width:15px; height:15px; }
  .btn.perigo { color:var(--verm); }
  .btn.perigo:hover { background:var(--verm-claro); border-color:transparent; }
  .btn.fantasma { border-color:transparent; background:none; }
  .btn.fantasma:hover { background:var(--painel2); }
  .atalhos { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }
  .chip { border:1px solid var(--linha); background:var(--painel2); border-radius:99px; padding:5px 11px; font-size:12.5px; font-weight:600; color:var(--suave); cursor:pointer; }
  .chip:hover { border-color:var(--verde); color:var(--verde-esc); background:var(--verde-claro); }
  .arquivo { display:flex; align-items:center; gap:10px; padding:14px; border:1.5px dashed var(--linha-forte); border-radius:var(--raio-p); cursor:pointer; color:var(--suave); font-weight:600; font-size:14px; background:var(--painel2); position:relative; }
  .arquivo:hover { border-color:var(--verde); color:var(--verde-esc); }
  .arquivo svg { width:20px; height:20px; flex:none; }
  .arquivo input { position:absolute; inset:0; opacity:0; cursor:pointer; }
  .arquivo.cheio { border-style:solid; border-color:var(--verde); background:var(--verde-claro); color:var(--verde-esc); }
  .resumo-envio { margin-top:8px; font-size:13px; color:var(--suave); }
  .previa { margin:6px 0 18px; padding:14px; border-radius:var(--raio-p); background:#e9e3d9 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ccircle cx='4' cy='4' r='1.2' fill='%23d6cdbf'/%3E%3C/svg%3E"); }
  @media (prefers-color-scheme: dark) { :root:not([data-tema="claro"]) .previa { background:#0b141a; } }
  .previa-rot { font-size:11.5px; font-weight:700; letter-spacing:.04em; text-transform:uppercase; color:#7b7366; margin-bottom:8px; }
  .balao { margin-left:auto; max-width:88%; width:fit-content; min-width:120px; background:#d9fdd3; color:#111b21; border-radius:10px 2px 10px 10px; padding:7px 10px 18px; white-space:pre-wrap; word-break:break-word; position:relative; font-size:14.5px; box-shadow:0 1px 1px rgba(0,0,0,.08); }
  @media (prefers-color-scheme: dark) { :root:not([data-tema="claro"]) .balao { background:#005c4b; color:#e9edef; } }
  .balao .vazio { color:#667781; font-style:italic; }
  .balao .hora { position:absolute; right:8px; bottom:3px; font-size:11px; color:#667781; }
  .balao .mini { display:block; max-width:100%; border-radius:6px; margin-bottom:6px; }
  .balao .anexo { font-weight:600; margin-bottom:4px; }
  .rodape-form { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
  .rodape-form .btn.principal { flex:1; }
  #retorno { font-size:13.5px; flex-basis:100%; }
  #retorno.ok { color:var(--verde-esc); font-weight:600; }
  #retorno.erro { color:var(--verm); font-weight:600; }
  .aviso { margin-top:14px; font-size:12.5px; color:var(--mudo); padding:10px 12px; border-radius:var(--raio-p); background:var(--painel2); }

  /* fila */
  .abas { display:flex; gap:2px; padding:10px 14px 0; border-bottom:1px solid var(--linha); overflow-x:auto; }
  .aba { border:0; background:none; padding:9px 12px 11px; cursor:pointer; color:var(--suave); font-weight:600; font-size:14px; border-bottom:2px solid transparent; margin-bottom:-1px; white-space:nowrap; display:flex; align-items:center; gap:6px; }
  .aba:hover { color:var(--tinta); }
  .aba[aria-selected=true] { color:var(--tinta); border-bottom-color:var(--verde); }
  .aba b { min-width:22px; padding:1px 7px; border-radius:99px; background:var(--painel2); border:1px solid var(--linha); font-size:12px; font-weight:650; text-align:center; color:var(--suave); }
  .aba[aria-selected=true] b { background:var(--verde-claro); border-color:transparent; color:var(--verde-esc); }
  .aba.alerta b { background:var(--verm-claro); color:var(--verm); border-color:transparent; }
  .projetos { display:flex; gap:6px; flex-wrap:wrap; align-items:center; padding:12px 20px; border-bottom:1px solid var(--linha); }
  .projetos:empty { display:none; }
  .projetos .rotulo { font-size:11.5px; font-weight:700; color:var(--mudo); text-transform:uppercase; letter-spacing:.06em; margin:0 4px 0 0; }
  .proj { border:1px solid var(--linha); background:var(--painel); color:var(--suave); border-radius:99px; padding:5px 12px; font-size:13px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:6px; }
  .proj:hover { border-color:var(--linha-forte); color:var(--tinta); }
  .proj i { width:8px; height:8px; border-radius:50%; display:inline-block; }
  .proj b { font-size:12px; font-weight:600; color:var(--mudo); }
  .proj[aria-pressed=true] { background:var(--tinta); border-color:var(--tinta); color:var(--painel); }
  .proj[aria-pressed=true] b { color:var(--painel); opacity:.75; }
  .subgrupos { display:flex; gap:6px; flex-wrap:wrap; flex-basis:100%; padding-top:4px; }
  .subgrupos .proj { font-size:12px; padding:3px 10px; }
  .proj-tag { font-size:11px; font-weight:700; padding:2px 8px; border-radius:6px; color:#fff; letter-spacing:.01em; }
  .dia { padding:16px 20px 6px; font-weight:700; font-size:13px; display:flex; gap:8px; align-items:baseline; text-transform:uppercase; letter-spacing:.05em; color:var(--suave); }
  .dia span { color:var(--mudo); font-weight:500; text-transform:none; letter-spacing:0; }
  .item { display:grid; grid-template-columns:64px minmax(0,1fr); gap:4px 14px; padding:14px 20px; border-top:1px solid var(--linha); transition:background .15s; }
  .item:hover { background:var(--painel2); }
  .dia + .item { border-top:0; }
  .hora-col { font-weight:750; font-variant-numeric:tabular-nums; font-size:16px; letter-spacing:-.01em; }
  .corpo-item { min-width:0; }
  .dest { font-weight:600; display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
  .tag { font-size:11.5px; font-weight:650; padding:2px 9px; border-radius:99px; }
  .tag.agendada { background:var(--azul-claro); color:var(--azul); }
  .tag.enviando { background:var(--ambar-claro); color:var(--ambar); }
  .tag.enviada { background:var(--verde-claro); color:var(--verde-esc); }
  .tag.erro, .tag.perdida { background:var(--verm-claro); color:var(--verm); }
  .texto-item { color:var(--suave); margin-top:4px; white-space:pre-wrap; word-break:break-word; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; font-size:14px; }
  .texto-item.aberto { -webkit-line-clamp:unset; display:block; color:var(--tinta); }
  .mais { background:none; border:0; padding:0; color:var(--verde-esc); font-size:13px; font-weight:600; cursor:pointer; margin-top:2px; }
  .nota { font-size:12.5px; margin-top:4px; color:var(--mudo); }
  .nota.erro { color:var(--verm); }
  .anexo-item { font-size:13px; color:var(--suave); margin-top:4px; }
  .acoes { display:flex; gap:6px; margin-top:10px; }
  .vazio-fila { padding:48px 24px; text-align:center; color:var(--suave); }
  .vazio-fila strong { display:block; color:var(--tinta); font-size:16px; margin-bottom:4px; }
  .vazio-fila .vz-ic { width:52px; height:52px; border-radius:16px; margin:0 auto 12px; display:grid; place-items:center; background:var(--painel2); color:var(--mudo); }
  .vazio-fila .vz-ic .ic { width:24px; height:24px; }
  .aviso-fila { margin:14px 20px 0; }

  /* conexão */
  .conexao { max-width:1240px; margin:20px auto 0; padding:0 24px; }
  .conexao-in { display:flex; gap:24px; align-items:center; justify-content:space-between; flex-wrap:wrap; padding:22px 24px; background:var(--painel); border:1px solid var(--linha); border-radius:var(--raio); box-shadow:var(--sombra); border-left:4px solid var(--ambar); }
  .conexao-in h2 { margin:0 0 4px; font-size:18px; }
  .conexao-in p { margin:0; color:var(--suave); max-width:560px; }
  #qr img { display:block; border-radius:12px; background:#fff; padding:8px; }

  /* programação */
  .dia-nav { display:flex; align-items:center; gap:2px; padding:4px; background:var(--painel); border:1px solid var(--linha); border-radius:12px; box-shadow:var(--sombra); }
  .dia-nav button { border:0; background:none; border-radius:8px; padding:6px 8px; cursor:pointer; color:var(--suave); display:grid; place-items:center; }
  .dia-nav button:hover { background:var(--painel2); color:var(--tinta); }
  .dia-nav #diaTxt { min-width:150px; text-align:center; font-weight:650; font-size:14px; padding:6px 10px; }
  .prog-topo { padding:16px 20px; display:grid; gap:12px; margin-bottom:18px; }
  .prog-topo .projetos { padding:0; border:0; }
  .progresso { display:flex; align-items:center; gap:14px; }
  .prog-barra { flex:1; height:10px; border-radius:99px; background:var(--painel2); border:1px solid var(--linha); overflow:hidden; }
  .prog-barra i { display:block; height:100%; width:0; border-radius:99px; background:linear-gradient(90deg,#34d399,#0f9d6e); transition:width .4s; }
  #progTxt { font-weight:650; font-size:14px; white-space:nowrap; }
  .chk { display:inline-flex; align-items:center; gap:8px; font-size:13px; color:var(--suave); font-weight:600; cursor:pointer; }
  .chk input { width:16px; height:16px; accent-color:var(--verde); }
  .bloco { display:grid; grid-template-columns:88px minmax(0,1fr); gap:16px; margin-bottom:22px; }
  @media (max-width:640px) { .bloco { grid-template-columns:minmax(0,1fr); gap:8px; } }
  .bloco-hora { position:sticky; top:72px; align-self:start; }
  .bloco-hora b { display:block; font-size:22px; font-weight:750; letter-spacing:-.02em; font-variant-numeric:tabular-nums; }
  .bloco-hora span { font-size:12.5px; color:var(--mudo); font-weight:600; }
  .bloco-hora.agora b { color:var(--verde-esc); }
  .bloco-itens { display:grid; gap:10px; }
  .tarefa { display:flex; gap:14px; align-items:flex-start; padding:14px 16px; background:var(--painel); border:1px solid var(--linha); border-radius:16px; box-shadow:var(--sombra); border-left:4px solid var(--cor, var(--verde)); transition:opacity .2s, background .2s; }
  .tarefa.feita { opacity:.62; background:var(--painel2); box-shadow:none; }
  .tarefa.feita .t-titulo { text-decoration:line-through; text-decoration-color:var(--mudo); }
  .tarefa.auto { border-left-color:var(--linha-forte); background:var(--painel2); box-shadow:none; }
  .check { width:30px; height:30px; border-radius:50%; border:2px solid var(--linha-forte); background:var(--painel); display:grid; place-items:center; cursor:pointer; flex:none; color:transparent; margin-top:2px; transition:all .15s; }
  .check:hover { border-color:var(--verde); color:var(--verde); }
  .check[aria-pressed=true] { background:var(--verde); border-color:var(--verde); color:#fff; }
  .check .ic { width:16px; height:16px; stroke-width:2.6; }
  .t-ic { width:38px; height:38px; border-radius:12px; display:grid; place-items:center; flex:none; }
  .t-ic .ic { width:20px; height:20px; }
  .t-corpo { min-width:0; flex:1; }
  .t-top { display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:3px; }
  .t-tipo { font-size:11.5px; font-weight:700; text-transform:uppercase; letter-spacing:.05em; color:var(--mudo); }
  .t-grupo { font-size:12.5px; color:var(--suave); font-weight:600; }
  .t-titulo { font-weight:650; font-size:15.5px; }
  .t-instr { margin-top:6px; padding:10px 12px; border-radius:10px; background:var(--painel2); border:1px solid var(--linha); color:var(--suave); font-size:14px; white-space:pre-wrap; word-break:break-word; }
  .tarefa.auto .t-instr { background:var(--painel); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
  .t-acoes { display:flex; gap:6px; flex-wrap:wrap; margin-top:10px; }
  .t-feito { margin-top:8px; font-size:12.5px; color:var(--verde-esc); font-weight:600; display:flex; align-items:center; gap:5px; }
  .t-feito .ic { width:14px; height:14px; }

  /* janelas */
  dialog.painel-conta { border:1px solid var(--linha); border-radius:20px; padding:0; width:min(580px, calc(100vw - 24px)); max-height:calc(100vh - 40px); background:var(--painel); color:var(--tinta); box-shadow:0 30px 80px -20px rgba(0,0,0,.45); }
  dialog.painel-conta::backdrop { background:rgba(10,14,20,.5); backdrop-filter:blur(3px); }
  .pc-topo { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:18px 22px; border-bottom:1px solid var(--linha); position:sticky; top:0; background:var(--painel); z-index:1; }
  .pc-topo h2 { margin:0; font-size:18px; letter-spacing:-.01em; }
  .pc-sec { padding:18px 22px; border-bottom:1px solid var(--linha); }
  .pc-sec:last-child { border-bottom:0; }
  .pc-sec h3 { margin:0 0 4px; font-size:15px; }
  .pc-sec p.sub { margin:0 0 12px; color:var(--suave); font-size:13.5px; }
  .pc-grade { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:12px; }
  @media (max-width:520px) { .pc-grade { grid-template-columns:minmax(0,1fr); } }
  .pc-sec label, .pc-grade label { display:block; font-weight:600; font-size:13px; margin-bottom:5px; }
  .pc-acoes { display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-top:12px; }
  .pc-msg { font-size:13.5px; color:var(--suave); }
  .pc-msg.ok { color:var(--verde-esc); font-weight:600; }
  .pc-msg.erro { color:var(--verm); font-weight:600; }
  .usuarios { list-style:none; margin:0 0 14px; padding:0; border:1px solid var(--linha); border-radius:var(--raio-p); }
  .usuarios li { display:flex; gap:10px; align-items:center; justify-content:space-between; padding:10px 12px; border-top:1px solid var(--linha); flex-wrap:wrap; }
  .usuarios li:first-child { border-top:0; }
  .usuarios .u-nome { font-weight:600; }
  .usuarios .u-info { color:var(--suave); font-size:12.5px; }
  .usuarios .u-acoes { display:flex; gap:4px; }
  .tipos { display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:6px; }
  .tipos label { margin:0; }
  .tipos input { position:absolute; opacity:0; pointer-events:none; }
  .tipos span { display:flex; align-items:center; gap:7px; padding:9px 10px; border:1px solid var(--linha-forte); border-radius:10px; font-size:13px; font-weight:600; cursor:pointer; color:var(--suave); }
  .tipos input:checked + span { border-color:var(--verde); background:var(--verde-claro); color:var(--verde-esc); }
  .dias-sel { display:flex; gap:6px; flex-wrap:wrap; }
  .dias-sel label { margin:0; }
  .dias-sel input { position:absolute; opacity:0; pointer-events:none; }
  .dias-sel span { width:40px; height:36px; display:grid; place-items:center; border:1px solid var(--linha-forte); border-radius:10px; font-size:13px; font-weight:650; cursor:pointer; color:var(--suave); }
  .dias-sel input:checked + span { background:var(--tinta); border-color:var(--tinta); color:var(--painel); }

  @media (max-width:760px) {
    .topo-in { padding:10px 14px; gap:10px; flex-wrap:wrap; }
    .nav { order:3; flex-basis:100%; }
    .nav-b { flex:1; justify-content:center; }
    .estado span { display:none; }
    main { padding:18px 14px 50px; }
    .hero h1 { font-size:22px; }
    .item { grid-template-columns:52px minmax(0,1fr); padding:12px 14px; }
    .dia, .abas, .projetos, .caixa > header, .corpo { padding-left:14px; padding-right:14px; }
    .conexao { padding:0 14px; }
  }
`;

const MARKUP = String.raw`<header class="topo"><div class="topo-in">
  <div class="marca"><span class="logo"><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg></span>Agendador</div>
  <nav class="nav" id="nav" aria-label="Páginas">
    <button type="button" class="nav-b" data-vista="agendar" aria-current="page"><svg class="ic" viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2-7z"/></svg>Agendar</button>
    <button type="button" class="nav-b" data-vista="prog"><svg class="ic" viewBox="0 0 24 24"><path d="M10 6h10M10 12h10M10 18h10"/><path d="M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17"/></svg>Programação<i class="nav-n" id="navProgN" hidden></i></button>
  </nav>
  <div class="topo-dir">
    <div class="estado" id="estado" role="status"><i></i><span id="estadoTxt">Verificando…</span></div>
    <button type="button" class="conta-btn" id="abrirConta" aria-haspopup="dialog"><span class="av" id="contaAv">·</span><span id="contaNome">Minha conta</span></button>
  </div>
</div></header>

<dialog class="painel-conta" id="dlgConta" aria-labelledby="pcTitulo">
  <div class="pc-topo"><h2 id="pcTitulo">Minha conta</h2><button type="button" class="btn pequeno" id="fecharConta">Fechar</button></div>
  <section class="pc-sec">
    <h3>WhatsApp desta conta</h3>
    <p class="sub" id="pcWhats">Verificando…</p>
    <div class="pc-acoes"><button type="button" class="btn pequeno" id="trocarNumero">Desconectar e conectar outro número</button><span class="pc-msg" id="msgWhats" role="status"></span></div>
  </section>
  <section class="pc-sec">
    <h3>Trocar minha senha</h3>
    <p class="sub">Ao trocar, os outros aparelhos onde você estiver logado vão pedir a senha nova.</p>
    <form id="formSenha" class="pc-grade">
      <div><label for="senhaAtual">Senha atual</label><input type="password" id="senhaAtual" autocomplete="current-password" required></div>
      <div><label for="senhaNova">Senha nova (mín. 6)</label><input type="password" id="senhaNova" autocomplete="new-password" minlength="6" required></div>
      <div class="pc-acoes" style="grid-column:1/-1;margin-top:0"><button type="submit" class="btn pequeno">Salvar senha</button><span class="pc-msg" id="msgSenha" role="status"></span></div>
    </form>
  </section>
  <section class="pc-sec" id="secUsuarios" hidden>
    <h3>Logins</h3>
    <p class="sub">Cada login tem o seu próprio WhatsApp, fila e mídias. A Programação é vista por todos os logins; só o administrador edita.</p>
    <ul class="usuarios" id="listaUsuarios"><li class="u-info">Carregando…</li></ul>
    <form id="formUsuario" class="pc-grade">
      <div><label for="novoUsuario">Usuário</label><input type="text" id="novoUsuario" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="ex.: ana" required></div>
      <div><label for="novoNome">Nome (aparece no topo)</label><input type="text" id="novoNome" autocomplete="off" placeholder="ex.: Ana"></div>
      <div style="grid-column:1/-1"><label for="novaSenhaUsuario">Senha (mín. 6)</label><input type="password" id="novaSenhaUsuario" autocomplete="new-password" minlength="6" required></div>
      <div class="pc-acoes" style="grid-column:1/-1;margin-top:0"><button type="submit" class="btn pequeno">Criar login</button><span class="pc-msg" id="msgUsuario" role="status"></span></div>
    </form>
  </section>
  <section class="pc-sec"><button type="button" class="btn pequeno perigo" id="sair">Sair desta conta</button></section>
</dialog>

<dialog class="painel-conta" id="dlgTarefa" aria-labelledby="tfCab">
  <form id="formTarefa" method="dialog">
    <div class="pc-topo"><h2 id="tfCab">Nova tarefa</h2><button type="button" class="btn pequeno" id="fecharTarefa">Cancelar</button></div>
    <section class="pc-sec">
      <div class="pc-grade">
        <div><label for="tfProjeto">Projeto</label><input type="text" id="tfProjeto" list="listaProjetos" placeholder="ex.: Goiano" required autocomplete="off"><datalist id="listaProjetos"></datalist></div>
        <div><label for="tfHora">Horário</label><input type="time" id="tfHora" value="08:00" required></div>
        <div style="grid-column:1/-1"><label for="tfGrupo">Grupo <span class="dica">(opcional)</span></label><input type="text" id="tfGrupo" list="listaGrupos" placeholder="ex.: GOIANO PREMIAÇÕES #1" autocomplete="off"><datalist id="listaGrupos"></datalist></div>
        <div style="grid-column:1/-1"><label>Tipo</label><div class="tipos" id="tfTipos"></div></div>
        <div style="grid-column:1/-1"><label for="tfTitulo">O que fazer</label><input type="text" id="tfTitulo" placeholder="ex.: Mandar os comprovantes dos ganhadores" required maxlength="140"></div>
        <div style="grid-column:1/-1"><label for="tfInstr">Instruções ou texto para copiar <span class="dica">(opcional)</span></label><textarea id="tfInstr" placeholder="Detalhes para quem vai enviar. Se tiver um texto pronto, cole aqui: vai ter um botão para copiar."></textarea></div>
        <div style="grid-column:1/-1"><label>Arquivo <span class="dica">(opcional: áudio, imagem, vídeo, PDF)</span></label>
          <label class="arquivo" id="tfArqBox"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.5l-8.6 8.6a5.5 5.5 0 01-7.8-7.8l9-9a3.7 3.7 0 015.2 5.2l-9 9a1.8 1.8 0 01-2.6-2.6l8.3-8.3"/></svg><span id="tfArqNome">Clique para escolher</span><input type="file" id="tfArq"></label>
          <button type="button" class="btn pequeno perigo" id="tfTirarArq" hidden style="margin-top:6px">Remover arquivo</button></div>
        <div style="grid-column:1/-1"><label>Repetir nos dias</label><div class="dias-sel" id="tfDias"></div></div>
      </div>
      <div class="pc-acoes"><button type="submit" class="btn principal" id="tfSalvar">Salvar tarefa</button><span class="pc-msg" id="tfMsg" role="status"></span></div>
    </section>
  </form>
</dialog>

<div class="conexao" id="blocoConexao" hidden>
  <div class="conexao-in">
    <div><h2 id="conexaoTitulo">Conectar o WhatsApp</h2><p id="status">Verificando…</p></div>
    <div id="qr"></div>
  </div>
</div>

<main>
<section id="vistaAgendar">
  <div class="hero"><div><h1>Agendar mensagens</h1><p id="proximo">Carregando a fila…</p></div></div>
  <div class="grade">
  <section class="caixa" aria-labelledby="tNova">
    <header><span class="h-ic verde"><svg class="ic" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span><h2 id="tNova">Nova mensagem</h2></header>
    <div class="corpo">
      <form id="form">
        <div class="campo">
          <label for="busca">Para quem enviar</label>
          <input type="text" id="busca" placeholder="Buscar grupo, comunidade ou contato" autocomplete="off" style="margin-bottom:8px">
          <div class="grupo-busca">
            <select id="destino" aria-label="Destino"><option value="">Escolha…</option><option value="EU">📌 Meu próprio número (para teste)</option></select>
            <button type="button" class="btn" id="recarregar" title="Atualizar lista"><svg class="ic" viewBox="0 0 24 24"><path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/></svg></button>
          </div>
          <div id="chatsMsg"></div>
        </div>
        <div class="campo">
          <label for="texto">Mensagem <span class="dica">(vira a legenda se tiver mídia)</span><span class="contador" id="contador">0</span></label>
          <textarea id="texto" placeholder="Escreva aqui. As quebras de linha são mantidas."></textarea>
        </div>
        <div class="campo">
          <span class="rotulo">Foto, vídeo ou PDF <span class="dica">(opcional)</span></span>
          <label class="arquivo" id="arquivoBox"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.5l-8.6 8.6a5.5 5.5 0 01-7.8-7.8l9-9a3.7 3.7 0 015.2 5.2l-9 9a1.8 1.8 0 01-2.6-2.6l8.3-8.3"/></svg><span id="arquivoNome">Clique para escolher um arquivo</span><input type="file" id="media"></label>
          <button type="button" class="btn pequeno perigo" id="tirarArquivo" hidden style="margin-top:6px">Remover arquivo</button>
        </div>
        <div class="campo">
          <label for="quando">Quando enviar</label>
          <input type="datetime-local" id="quando" step="1">
          <div class="atalhos" id="atalhos">
            <button type="button" class="chip" data-add="1">Daqui 1 min</button>
            <button type="button" class="chip" data-add="60">Daqui 1 hora</button>
            <button type="button" class="chip" data-hoje="18:00">Hoje 18:00</button>
            <button type="button" class="chip" data-dia="1" data-hm="08:00">Amanhã 08:00</button>
            <button type="button" class="chip" data-dia="1" data-hm="10:00">Amanhã 10:00</button>
            <button type="button" class="chip" data-dia="1" data-hm="12:00">Amanhã 12:00</button>
          </div>
          <div class="resumo-envio" id="resumo"></div>
        </div>
        <div class="previa" aria-live="polite"><div class="previa-rot">Prévia no WhatsApp</div><div class="balao" id="balao"><span class="vazio">Sua mensagem aparece aqui.</span></div></div>
        <div class="rodape-form"><button type="submit" class="btn principal" id="agendar"><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>Agendar mensagem</button><span id="retorno" role="status"></span></div>
      </form>
      <div class="aviso">Os envios são feitos pelo servidor: pode fechar esta página que as mensagens saem no horário.</div>
    </div>
  </section>
  <section class="caixa" aria-labelledby="tFila">
    <header><span class="h-ic azul"><svg class="ic" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg></span><h2 id="tFila">Fila de mensagens</h2></header>
    <div class="abas" role="tablist" id="abas">
      <button class="aba" role="tab" data-f="proximas" aria-selected="true">Próximas <b id="nProximas">0</b></button>
      <button class="aba" role="tab" data-f="enviadas" aria-selected="false">Enviadas <b id="nEnviadas">0</b></button>
      <button class="aba" role="tab" data-f="problemas" aria-selected="false">Com problema <b id="nProblemas">0</b></button>
      <button class="aba" role="tab" data-f="todas" aria-selected="false">Todas <b id="nTodas">0</b></button>
    </div>
    <div class="projetos" id="projetos" aria-label="Filtrar por grupo"></div>
    <div id="lista"><div class="vazio-fila">Carregando…</div></div>
  </section>
  </div>
</section>

<section id="vistaProg" hidden>
  <div class="hero">
    <div><h1>Programação</h1><p id="progSub">O que precisa ser enviado à mão em cada horário.</p></div>
    <div class="hero-acoes">
      <div class="dia-nav"><button type="button" id="diaAnt" title="Dia anterior"><svg class="ic" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><span id="diaTxt">Hoje</span><button type="button" id="diaProx" title="Próximo dia"><svg class="ic" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div>
      <button type="button" class="btn principal" id="novaTarefa" hidden><svg class="ic" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Nova tarefa</button>
    </div>
  </div>
  <div class="caixa prog-topo">
    <div class="progresso"><div class="prog-barra"><i id="progBarra"></i></div><span id="progTxt">—</span></div>
    <div class="projetos" id="progProjetos"></div>
    <label class="chk"><input type="checkbox" id="mostrarAuto" checked> Mostrar também as mensagens automáticas do dia</label>
  </div>
  <div id="progLista"><div class="vazio-fila">Carregando…</div></div>
</section>
</main>
`;

const JS = String.raw`
/* ---------- ícones ---------- */
const ICONES = {
  audio:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  comprovante:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  imagem:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  video:'<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10l5-3v10l-5-3z"/>',
  texto:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  outro:'<circle cx="12" cy="12" r="8.5"/><path d="M12 8v4.5M12 16h.01"/>',
  auto:'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9.5 13h.01M14.5 13h.01"/>',
  enviar:'<path d="M4 12l16-8-6 16-2-7z"/>',
  apagar:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  editar:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  copiar:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0014.5 4h-9A1.5 1.5 0 004 5.5v9A1.5 1.5 0 005.5 16H8"/>',
  baixar:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  calendario:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  fila:'<path d="M4 6h16M4 12h16M4 18h10"/>'
};
const IC = (n) => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONES[n] || ICONES.outro) + '</svg>';
const TIPOS = {
  audio: { nome:'Áudio', cor:'#7c3aed' },
  comprovante: { nome:'Comprovantes', cor:'#c2410c' },
  imagem: { nome:'Imagem', cor:'#2563eb' },
  video: { nome:'Vídeo', cor:'#be185d' },
  texto: { nome:'Texto', cor:'#0f9d6e' },
  outro: { nome:'Outro', cor:'#475569' }
};

/* ---------- navegação entre as páginas ---------- */
let vista = (() => { try { return localStorage.getItem('agendador_vista') || 'agendar'; } catch { return 'agendar'; } })();
function mostrarVista(v) {
  vista = v === 'prog' ? 'prog' : 'agendar';
  $('vistaAgendar').hidden = vista !== 'agendar';
  $('vistaProg').hidden = vista !== 'prog';
  document.querySelectorAll('.nav-b').forEach(b => { if (b.dataset.vista === vista) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  document.body.classList.toggle('em-prog', vista === 'prog');
  try { localStorage.setItem('agendador_vista', vista); } catch {}
  if (vista === 'prog') carregarProg();
}
$('nav').onclick = (e) => { const b = e.target.closest('.nav-b'); if (b) mostrarVista(b.dataset.vista); };

/* ---------- programação ---------- */
let prog = { itens: [], feitos: {}, automaticas: [], podeEditar: false };
let progProjeto = 'todos';
let dataSel = new Date(); dataSel.setHours(0, 0, 0, 0);
let editando = null;
const diaChave = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const ehHoje = () => diaChave(dataSel) === diaChave(new Date());
const hmDe = (ms) => { const d = new Date(ms); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };

async function carregarProg() {
  const ini = new Date(dataSel), fim = new Date(dataSel); fim.setDate(fim.getDate() + 1);
  try { prog = await json('/api/programacao?de=' + ini.getTime() + '&ate=' + fim.getTime()); }
  catch (e) { if (vista === 'prog') $('progLista').innerHTML = '<div class="vazio-fila"><strong>Não consegui carregar a programação</strong>' + esc(e.message) + '</div>'; return; }
  desenharProg();
}

function tarefasDoDia() {
  const dow = dataSel.getDay();
  return (prog.itens || []).filter(i => (i.dias || [0, 1, 2, 3, 4, 5, 6]).includes(dow));
}

function desenharProg() {
  const dk = diaChave(dataSel), feitosDia = (prog.feitos || {})[dk] || {};
  const [dTit, dSub] = nomeDoDia(dataSel.getTime());
  $('diaTxt').textContent = dSub ? dTit + ', ' + dataSel.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }) : dTit;
  $('novaTarefa').hidden = !prog.podeEditar;
  const tarefas = tarefasDoDia();
  if (ehHoje()) {
    const pend = tarefas.filter(t => !feitosDia[t.id]).length;
    $('navProgN').textContent = pend; $('navProgN').hidden = !pend;
  }
  if (vista !== 'prog') return;

  const mostrarAuto = $('mostrarAuto').checked;
  const autos = mostrarAuto ? (prog.automaticas || []) : [];
  const kT = (t) => chaveProjeto(t.projeto), kA = (a) => chaveProjeto(a.destinoNome);
  const nomesP = new Map();
  tarefas.forEach(t => nomesP.set(kT(t), nomeProjeto(t.projeto)));
  autos.forEach(a => { if (!nomesP.has(kA(a))) nomesP.set(kA(a), nomeProjeto(a.destinoNome)); });
  if (progProjeto !== 'todos' && !nomesP.has(progProjeto)) progProjeto = 'todos';
  const projs = [...nomesP.entries()].sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'));
  let chips = '';
  if (projs.length > 1) {
    chips = '<span class="rotulo">Projeto</span><button class="proj" data-pp="todos" aria-pressed="' + (progProjeto === 'todos') + '">Todos</button>';
    for (const [k, n] of projs) {
      const tot = tarefas.filter(t => kT(t) === k), feitas = tot.filter(t => feitosDia[t.id]).length;
      chips += '<button class="proj" data-pp="' + esc(k) + '" aria-pressed="' + (progProjeto === k) + '"><i style="background:' + corProjeto(k) + '"></i>' + esc(n) + (tot.length ? ' <b>' + feitas + '/' + tot.length + '</b>' : '') + '</button>';
    }
  }
  $('progProjetos').innerHTML = chips;

  const tF = tarefas.filter(t => progProjeto === 'todos' || kT(t) === progProjeto);
  const aF = autos.filter(a => progProjeto === 'todos' || kA(a) === progProjeto);
  const feitas = tF.filter(t => feitosDia[t.id]).length;
  $('progBarra').style.width = tF.length ? Math.round(feitas / tF.length * 100) + '%' : '0%';
  $('progTxt').textContent = tF.length ? feitas + ' de ' + tF.length + ' tarefa' + (tF.length === 1 ? '' : 's') + ' feita' + (feitas === 1 ? '' : 's') : 'Nenhuma tarefa manual';

  const blocos = new Map();
  const add = (hora, el) => { if (!blocos.has(hora)) blocos.set(hora, []); blocos.get(hora).push(el); };
  tF.forEach(t => add(t.horario, { t }));
  aF.forEach(a => add(hmDe(a.horario), { a }));
  if (!blocos.size) {
    $('progLista').innerHTML = '<div class="caixa vazio-fila"><div class="vz-ic">' + IC('calendario') + '</div><strong>Nada programado para este dia</strong>' +
      (prog.podeEditar ? 'Clique em "Nova tarefa" para dizer o que deve ser enviado à mão, em qual projeto e em qual horário.' : 'Quando houver tarefas, elas aparecem aqui separadas por horário.') + '</div>';
    return;
  }
  const agoraHM = hmDe(Date.now());
  const horas = [...blocos.keys()].sort();
  const proxima = ehHoje() ? horas.find(hh => hh >= agoraHM.slice(0, 2) + ':00') : null;
  let html = '';
  for (const hora of horas) {
    const els = blocos.get(hora).sort((x, y) => (x.a ? 1 : 0) - (y.a ? 1 : 0));
    const nT = els.filter(e => e.t).length, nFeitas = els.filter(e => e.t && feitosDia[e.t.id]).length;
    html += '<div class="bloco"><div class="bloco-hora' + (hora === proxima ? ' agora' : '') + '"><b>' + esc(hora) + '</b><span>' +
      (nT ? nFeitas + '/' + nT + ' feita' + (nFeitas === 1 ? '' : 's') : 'automático') + '</span></div><div class="bloco-itens">';
    for (const e of els) html += e.t ? cartaoTarefa(e.t, feitosDia[e.t.id]) : cartaoAuto(e.a);
    html += '</div></div>';
  }
  $('progLista').innerHTML = html;
}

function cartaoTarefa(t, feito) {
  const tipo = TIPOS[t.tipo] || TIPOS.outro, k = chaveProjeto(t.projeto), cor = corProjeto(k);
  return '<article class="tarefa' + (feito ? ' feita' : '') + '" style="--cor:' + cor + '">' +
    '<button type="button" class="check" data-feito="' + esc(t.id) + '" aria-pressed="' + !!feito + '" title="' + (feito ? 'Desmarcar' : 'Marcar como feita') + '">' + IC('check') + '</button>' +
    '<div class="t-ic" style="background:' + tipo.cor + '1f;color:' + tipo.cor + '">' + IC(t.tipo) + '</div>' +
    '<div class="t-corpo"><div class="t-top"><span class="proj-tag" style="background:' + cor + '">' + esc(nomeProjeto(t.projeto)) + '</span>' +
    (t.grupo ? '<span class="t-grupo">' + esc(t.grupo) + '</span>' : '') + '<span class="t-tipo">· ' + esc(tipo.nome) + '</span></div>' +
    '<div class="t-titulo">' + esc(t.titulo) + '</div>' +
    (t.instrucoes ? '<div class="t-instr">' + esc(t.instrucoes) + '</div>' : '') +
    '<div class="t-acoes">' +
    (t.instrucoes ? '<button type="button" class="btn pequeno" data-copiar="' + esc(t.id) + '">' + IC('copiar') + 'Copiar texto</button>' : '') +
    (t.arquivo ? '<a class="btn pequeno" href="/api/programacao/arquivo/' + encodeURIComponent(t.id) + '">' + IC('baixar') + esc(t.arquivoNome || 'Baixar arquivo') + '</a>' : '') +
    (prog.podeEditar ? '<button type="button" class="btn pequeno fantasma" data-editar="' + esc(t.id) + '">' + IC('editar') + 'Editar</button><button type="button" class="btn pequeno fantasma perigo" data-apagart="' + esc(t.id) + '">' + IC('apagar') + '</button>' : '') +
    '</div>' +
    (feito ? '<div class="t-feito">' + IC('check') + 'Feito por ' + esc(feito.por) + ' às ' + hmDe(feito.em) + '</div>' : '') +
    '</div></article>';
}

function cartaoAuto(a) {
  const k = chaveProjeto(a.destinoNome);
  return '<article class="tarefa auto"><div class="t-ic" style="background:var(--painel);color:var(--mudo)">' + IC('auto') + '</div>' +
    '<div class="t-corpo"><div class="t-top"><span class="proj-tag" style="background:' + corProjeto(k) + '">' + esc(nomeProjeto(a.destinoNome)) + '</span>' +
    '<span class="t-tipo">· Automático · ' + esc(nomes[a.status] || a.status) + '</span></div>' +
    '<div class="t-titulo">' + esc(a.destinoNome) + '</div>' +
    (a.texto ? '<div class="t-instr">' + esc(a.texto) + '</div>' : '') +
    (a.arquivoNome ? '<div class="anexo-item">📎 ' + esc(a.arquivoNome) + '</div>' : '') + '</div></article>';
}

$('progProjetos').onclick = (e) => { const b = e.target.closest('.proj'); if (!b) return; progProjeto = b.dataset.pp; desenharProg(); };
$('mostrarAuto').onchange = desenharProg;
$('diaAnt').onclick = () => { dataSel.setDate(dataSel.getDate() - 1); carregarProg(); };
$('diaProx').onclick = () => { dataSel.setDate(dataSel.getDate() + 1); carregarProg(); };
$('diaTxt').onclick = () => { dataSel = new Date(); dataSel.setHours(0, 0, 0, 0); carregarProg(); };

$('progLista').onclick = async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const achar = (id) => (prog.itens || []).find(x => x.id === id);
  try {
    if (b.dataset.feito) {
      const feito = b.getAttribute('aria-pressed') !== 'true';
      const r = await enviarJSON('/api/programacao/' + encodeURIComponent(b.dataset.feito) + '/feito', 'POST', { dia: diaChave(dataSel), feito });
      prog.feitos = prog.feitos || {}; prog.feitos[diaChave(dataSel)] = r.feitos;
      desenharProg();
    } else if (b.dataset.copiar) {
      const t = achar(b.dataset.copiar);
      await navigator.clipboard.writeText(t ? t.instrucoes : '');
      const antes = b.innerHTML; b.innerHTML = IC('check') + 'Copiado!'; setTimeout(() => { b.innerHTML = antes; }, 1600);
    } else if (b.dataset.editar) {
      abrirTarefa(achar(b.dataset.editar));
    } else if (b.dataset.apagart) {
      const t = achar(b.dataset.apagart);
      if (!t || !confirm('Apagar a tarefa "' + t.titulo + '"? Ela some de todos os dias.')) return;
      await json('/api/programacao/' + encodeURIComponent(t.id), { method: 'DELETE' });
      carregarProg();
    }
  } catch (err) { alert(err.message); }
};

/* janela de tarefa */
const NOMES_DIAS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const DIAS_LONGOS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
$('tfTipos').innerHTML = Object.entries(TIPOS).map(([k, t]) => '<label><input type="radio" name="tfTipo" value="' + k + '"><span style="--c:' + t.cor + '">' + IC(k) + esc(t.nome) + '</span></label>').join('');
$('tfDias').innerHTML = NOMES_DIAS.map((n, i) => '<label title="' + DIAS_LONGOS[i] + '"><input type="checkbox" value="' + i + '" checked><span>' + n + '</span></label>').join('');
function preencherSugestoes() {
  const projs = new Set((prog.itens || []).map(i => nomeProjeto(i.projeto)));
  (conversas || []).filter(c => c.grupo).forEach(c => projs.add(nomeProjeto(c.nome)));
  (mensagens || []).forEach(m => projs.add(nomeProjeto(m.destinoNome)));
  $('listaProjetos').innerHTML = [...projs].sort().map(p => '<option value="' + esc(p) + '">').join('');
  $('listaGrupos').innerHTML = (conversas || []).filter(c => c.grupo && c.tipo !== 'pai').map(c => '<option value="' + esc(c.nome) + '">').join('');
}
function abrirTarefa(t) {
  editando = t || null;
  preencherSugestoes();
  $('tfCab').textContent = t ? 'Editar tarefa' : 'Nova tarefa';
  $('tfProjeto').value = t ? nomeProjeto(t.projeto) : (progProjeto !== 'todos' ? (([...document.querySelectorAll('#progProjetos .proj')].find(b => b.dataset.pp === progProjeto) || {}).textContent || '').replace(/\s*\d+\/\d+$/, '') : '');
  $('tfHora').value = t ? t.horario : '08:00';
  $('tfGrupo').value = t ? (t.grupo || '') : '';
  $('tfTitulo').value = t ? t.titulo : '';
  $('tfInstr').value = t ? (t.instrucoes || '') : '';
  const tipo = t ? t.tipo : 'comprovante';
  document.querySelectorAll('input[name=tfTipo]').forEach(r => { r.checked = r.value === tipo; });
  const dias = t ? (t.dias || [0, 1, 2, 3, 4, 5, 6]) : [0, 1, 2, 3, 4, 5, 6];
  document.querySelectorAll('#tfDias input').forEach(c => { c.checked = dias.includes(Number(c.value)); });
  $('tfArq').value = ''; tirarArqTarefa = false;
  $('tfArqNome').textContent = t && t.arquivoNome ? t.arquivoNome : 'Clique para escolher';
  $('tfArqBox').classList.toggle('cheio', !!(t && t.arquivoNome));
  $('tfTirarArq').hidden = !(t && t.arquivoNome);
  pcMsg('tfMsg', '');
  $('dlgTarefa').showModal();
  setTimeout(() => (t ? $('tfTitulo') : $('tfProjeto')).focus(), 50);
}
let tirarArqTarefa = false;
$('tfArq').onchange = () => { const a = $('tfArq').files[0]; $('tfArqNome').textContent = a ? a.name : 'Clique para escolher'; $('tfArqBox').classList.toggle('cheio', !!a); $('tfTirarArq').hidden = !a && !(editando && editando.arquivoNome); tirarArqTarefa = false; };
$('tfTirarArq').onclick = () => { $('tfArq').value = ''; tirarArqTarefa = true; $('tfArqNome').textContent = 'Clique para escolher'; $('tfArqBox').classList.remove('cheio'); $('tfTirarArq').hidden = true; };
$('novaTarefa').onclick = () => abrirTarefa(null);
$('fecharTarefa').onclick = () => $('dlgTarefa').close();
$('dlgTarefa').addEventListener('click', (e) => { if (e.target === $('dlgTarefa')) $('dlgTarefa').close(); });
$('formTarefa').onsubmit = async (e) => {
  e.preventDefault();
  const fd = new FormData();
  fd.append('projeto', $('tfProjeto').value.trim());
  fd.append('grupo', $('tfGrupo').value.trim());
  fd.append('horario', $('tfHora').value);
  fd.append('tipo', (document.querySelector('input[name=tfTipo]:checked') || {}).value || 'outro');
  fd.append('titulo', $('tfTitulo').value.trim());
  fd.append('instrucoes', $('tfInstr').value);
  fd.append('dias', JSON.stringify([...document.querySelectorAll('#tfDias input:checked')].map(c => Number(c.value))));
  if ($('tfArq').files[0]) fd.append('arquivo', $('tfArq').files[0]);
  if (tirarArqTarefa) fd.append('tirarArquivo', '1');
  $('tfSalvar').disabled = true;
  try {
    await json(editando ? '/api/programacao/' + encodeURIComponent(editando.id) : '/api/programacao', { method: editando ? 'PUT' : 'POST', body: fd });
    $('dlgTarefa').close();
    carregarProg();
  } catch (err) { pcMsg('tfMsg', err.message, 'erro'); }
  finally { $('tfSalvar').disabled = false; }
};

setInterval(() => { if (!$('dlgTarefa').open) carregarProg(); }, 20000);
mostrarVista(vista);
if (vista !== 'prog') carregarProg();
`;

// 1) estilo novo
h = h.replace(/<style>[\s\S]*?<\/style>/, () => '<style>' + CSS + '</style>');
// 2) estrutura nova da página (mantém os mesmos ids usados pelo programa)
const ini = h.indexOf('<body>') + '<body>'.length;
const fim = h.indexOf('<script>', ini);
if (ini < 6 || fim < 0) throw new Error('estrutura da página não encontrada');
h = h.slice(0, ini) + '\n' + MARKUP + '\n' + h.slice(fim);
// 3) ícones nos botões da fila + vazio com ícone
const trocas = [
  ['">Enviar agora</button>', '">$' + '{IC("enviar")}Enviar agora</button>'],
  ['" data-apagar="$' + '{esc(m.id)}">Apagar</button>', '" data-apagar="$' + '{esc(m.id)}">$' + '{IC("apagar")}Apagar</button>'],
  ["'<div class=\"vazio-fila\"><strong>'", "'<div class=\"vazio-fila\"><div class=\"vz-ic\">' + IC('fila') + '</div><strong>'"],
];
for (const [a, b] of trocas) { if (!h.includes(a)) throw new Error('não achei: ' + a); h = h.split(a).join(b); }
// 4) esconder o aviso de conexão na página de Programação
h = h.replace("bloco.hidden = r.estado === 'pronto';", "bloco.hidden = r.estado === 'pronto' || vista === 'prog';");
// 5) código da Programação antes da inicialização
const marcaIni = 'mudou();\ncarregarEu();';
if (!h.includes(marcaIni)) throw new Error('não achei a inicialização');
h = h.replace(marcaIni, JS + '\n' + marcaIni);
fs.writeFileSync(ARQ, h);
console.log('visual novo aplicado (' + h.length + ' caracteres)');
