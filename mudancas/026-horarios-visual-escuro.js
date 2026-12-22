// Horários de Venda: visual novo (escuro, moderno e minimalista). Só muda a página.
const fs = require('fs');
const crypto = require('crypto');
const ARQ = '/opt/horarios/index.html';
const ANTES = '1ce2e7464b815092b4fef7c5216c069bc573546fe8ec125047901fe24ce07fed';
const DEPOIS = '8df6eda7c975661b4b92401b1790016427d4fee7b4217db44b650d88c8ee1572';
const CSS = String.raw`<style>
  :root {
    --fundo:#07080c; --painel:#0e1016; --painel2:#141720; --painel3:#1a1e29; --linha:rgba(255,255,255,.07); --linha2:rgba(255,255,255,.05);
    --tinta:#eef0f6; --suave:#a8afc0; --mudo:#6f778b; --marca:#8b7bff; --marca2:#4fa3ff;
    --grad:linear-gradient(135deg, #8b7bff 0%, #5b8cff 55%, #3fc6ff 100%);
    --sombra:0 1px 0 rgba(255,255,255,.04) inset, 0 20px 40px -24px rgba(0,0,0,.8); --raio:22px;
    color-scheme:dark;
  }
  * { box-sizing:border-box; }
  html { background:var(--fundo); }
  body { margin:0; min-height:100vh; font:14.5px/1.5 "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color:var(--tinta); -webkit-font-smoothing:antialiased;
    background:
      radial-gradient(900px 500px at 12% -10%, rgba(139,123,255,.16), transparent 60%),
      radial-gradient(800px 500px at 100% 0%, rgba(63,198,255,.09), transparent 60%),
      var(--fundo); background-attachment:fixed; }
  button, input, select { font:inherit; color:inherit; }
  [hidden] { display:none !important; }
  ::selection { background:rgba(139,123,255,.35); }
  .ic { width:18px; height:18px; fill:none; stroke:currentColor; stroke-width:1.9; stroke-linecap:round; stroke-linejoin:round; flex:none; }
  .num { font-variant-numeric:tabular-nums; letter-spacing:-.02em; }

  .btn { display:inline-flex; align-items:center; gap:8px; padding:9px 15px; border-radius:12px; border:1px solid var(--linha); background:var(--painel2); cursor:pointer; font-weight:600; font-size:13.5px; transition:background .15s, border-color .15s, transform .1s; }
  .btn:hover { background:var(--painel3); border-color:rgba(255,255,255,.12); }
  .btn:active { transform:translateY(1px); }
  .btn.principal { background:var(--grad); border-color:transparent; color:#fff; box-shadow:0 8px 24px -10px rgba(110,120,255,.8); }
  .btn.principal:hover { filter:brightness(1.1); }
  .btn:disabled { opacity:.5; cursor:default; }
  input[type=text], input[type=password] { width:100%; padding:11px 13px; border-radius:12px; border:1px solid var(--linha); background:#0a0c11; transition:border-color .15s, box-shadow .15s; }
  input::placeholder { color:var(--mudo); }
  input:focus { outline:none; border-color:rgba(139,123,255,.6); box-shadow:0 0 0 3px rgba(139,123,255,.18); }

  /* marca */
  .marca { display:flex; align-items:center; gap:11px; font-weight:700; font-size:15.5px; letter-spacing:-.01em; }
  .marca-ic { width:34px; height:34px; border-radius:11px; background:var(--grad); display:grid; place-items:center; color:#fff; box-shadow:0 8px 22px -8px rgba(110,120,255,.9); }
  .marca small { display:block; font-weight:500; font-size:11.5px; color:var(--mudo); letter-spacing:0; }

  /* login */
  .entrada { min-height:100vh; display:grid; place-items:center; padding:24px; }
  .entrada form { width:min(390px, 100%); background:rgba(14,16,22,.8); backdrop-filter:blur(16px); border:1px solid var(--linha); border-radius:26px; padding:30px; box-shadow:var(--sombra); display:grid; gap:14px; }
  .entrada h1 { margin:8px 0 0; font-size:24px; letter-spacing:-.02em; }
  .entrada p { margin:0; color:var(--suave); font-size:14px; }
  .entrada .btn.principal { justify-content:center; padding:12px; }
  .msg-erro { color:#ff7a8a; font-size:13.5px; min-height:20px; }

  /* topo */
  .topo { position:sticky; top:0; z-index:5; padding:14px 24px 0; }
  .topo-in { max-width:1240px; margin:0 auto; padding:10px 12px 10px 16px; display:flex; align-items:center; gap:18px; background:rgba(14,16,22,.72); backdrop-filter:blur(18px) saturate(1.4); border:1px solid var(--linha); border-radius:18px; box-shadow:0 14px 40px -24px rgba(0,0,0,.9); }
  .nav { display:flex; gap:2px; margin-left:8px; }
  .nav button { border:0; background:none; padding:8px 14px; border-radius:11px; cursor:pointer; font-weight:600; font-size:13.5px; color:var(--mudo); display:flex; gap:8px; align-items:center; transition:color .15s, background .15s; }
  .nav button:hover { color:var(--tinta); }
  .nav button[aria-pressed=true] { background:var(--painel3); color:var(--tinta); }
  .topo .sair { margin-left:auto; background:none; }
  .ao-vivo { display:inline-flex; align-items:center; gap:7px; font-size:12px; font-weight:600; color:var(--suave); padding:6px 11px; border-radius:99px; background:rgba(52,211,153,.08); border:1px solid rgba(52,211,153,.18); margin-left:auto; }
  .ao-vivo i { width:7px; height:7px; border-radius:50%; background:#34d399; box-shadow:0 0 0 0 rgba(52,211,153,.6); animation:pulso 2s infinite; }
  .ao-vivo + .sair { margin-left:0; }
  @keyframes pulso { 0% { box-shadow:0 0 0 0 rgba(52,211,153,.55); } 70% { box-shadow:0 0 0 7px rgba(52,211,153,0); } 100% { box-shadow:0 0 0 0 rgba(52,211,153,0); } }

  main { max-width:1240px; margin:0 auto; padding:30px 24px 70px; }
  .hero { display:flex; align-items:flex-end; justify-content:space-between; gap:18px; flex-wrap:wrap; margin-bottom:22px; }
  .hero .eyebrow { font-size:12px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; background:var(--grad); -webkit-background-clip:text; background-clip:text; color:transparent; }
  .hero h1 { margin:6px 0 0; font-size:32px; line-height:1.1; letter-spacing:-.035em; font-weight:750; }
  .hero p { margin:6px 0 0; color:var(--mudo); font-size:14px; }

  /* filtros */
  .filtros { display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
  .seg { display:flex; gap:2px; background:var(--painel); border:1px solid var(--linha); border-radius:13px; padding:4px; }
  .seg button { border:0; background:none; padding:7px 13px; border-radius:9px; cursor:pointer; font-weight:600; font-size:13px; color:var(--mudo); transition:color .15s, background .15s; }
  .seg button:hover { color:var(--tinta); }
  .seg button[aria-pressed=true] { background:var(--painel3); color:var(--tinta); box-shadow:0 1px 0 rgba(255,255,255,.06) inset; }

  /* cartões */
  .caixa { position:relative; background:linear-gradient(180deg, rgba(255,255,255,.025), rgba(255,255,255,0) 40%), var(--painel); border:1px solid var(--linha); border-radius:var(--raio); box-shadow:var(--sombra); padding:22px; margin-bottom:18px; }
  .caixa-cab { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; margin-bottom:20px; flex-wrap:wrap; }
  .caixa h2 { margin:0; font-size:15.5px; font-weight:650; letter-spacing:-.01em; }
  .caixa .sub { margin:4px 0 0; color:var(--mudo); font-size:13px; }
  .grid2 { display:grid; grid-template-columns:1fr 1fr; gap:18px; }
  .grid2 > .caixa { margin-bottom:0; }
  .grid2 + .caixa, .grid2 + .grid2 { margin-top:18px; }

  .kpis { display:grid; grid-template-columns:1.3fr 1fr 1fr 1fr; gap:14px; margin-bottom:18px; }
  .kpi { position:relative; overflow:hidden; background:var(--painel); border:1px solid var(--linha); border-radius:20px; padding:18px 18px 16px; box-shadow:var(--sombra); }
  .kpi small { display:flex; align-items:center; gap:7px; color:var(--mudo); font-weight:600; font-size:12px; }
  .kpi small .ic { width:15px; height:15px; color:var(--suave); }
  .kpi strong { display:block; font-size:28px; font-weight:700; margin-top:10px; font-variant-numeric:tabular-nums; letter-spacing:-.03em; line-height:1.1; }
  .kpi span { display:block; color:var(--mudo); font-size:12.5px; margin-top:6px; }
  .kpi.destaque { background:radial-gradient(120% 140% at 0% 0%, rgba(139,123,255,.22), transparent 55%), var(--painel); border-color:rgba(139,123,255,.22); }
  .kpi .spark { position:absolute; right:14px; bottom:14px; display:flex; align-items:flex-end; gap:2px; height:38px; opacity:.9; }
  .kpi .spark b { width:4px; border-radius:2px; background:linear-gradient(180deg, #8b7bff, rgba(91,140,255,.35)); }

  /* avatar */
  .av { width:var(--t, 40px); height:var(--t, 40px); border-radius:calc(var(--t, 40px) * .3); flex:none; display:grid; place-items:center; color:#fff; font-weight:800; font-size:calc(var(--t, 40px) * .42); background:var(--cor); overflow:hidden; box-shadow:0 0 0 1px rgba(255,255,255,.1); }
  .av img { width:100%; height:100%; object-fit:cover; display:block; background:#fff; }

  /* ações em cards */
  .acoes-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(270px, 1fr)); gap:14px; }
  .rk { position:relative; overflow:hidden; display:flex; flex-direction:column; gap:14px; padding:18px; border-radius:20px; border:1px solid var(--linha); background:radial-gradient(130% 120% at 100% 0%, color-mix(in srgb, var(--cor) 22%, transparent), transparent 55%), var(--painel2); cursor:pointer; text-align:left; width:100%; transition:transform .18s, border-color .18s, box-shadow .18s; }
  .rk:hover { transform:translateY(-3px); border-color:color-mix(in srgb, var(--cor) 55%, transparent); box-shadow:0 24px 40px -26px color-mix(in srgb, var(--cor) 80%, black); }
  .rk-topo { display:flex; align-items:center; gap:12px; }
  .rk-nome { flex:1; min-width:0; }
  .rk-nome strong { display:block; font-size:15.5px; font-weight:650; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .rk-nome small { display:block; color:var(--mudo); font-size:12.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .rk-pos { font-size:12px; font-weight:700; color:var(--mudo); padding:3px 9px; border-radius:99px; border:1px solid var(--linha); }
  .rk:first-child .rk-pos { color:#fbbf24; border-color:rgba(251,191,36,.35); background:rgba(251,191,36,.08); }
  .rk-meio { display:flex; align-items:flex-end; justify-content:space-between; gap:10px; }
  .rk-val strong { display:block; font-size:24px; font-weight:700; font-variant-numeric:tabular-nums; letter-spacing:-.03em; line-height:1.1; }
  .rk-val span { color:var(--mudo); font-size:12.5px; }
  .rk-spark { display:flex; align-items:flex-end; gap:2px; height:42px; }
  .rk-spark b { width:5px; border-radius:2px; background:var(--cor); opacity:.35; }
  .rk-spark b.pico { opacity:1; }
  .rk-pe { display:flex; align-items:center; justify-content:space-between; gap:8px; padding-top:12px; border-top:1px solid var(--linha2); }
  .chip { display:inline-flex; align-items:center; gap:6px; font-size:12px; font-weight:650; color:color-mix(in srgb, var(--cor) 55%, white); background:color-mix(in srgb, var(--cor) 16%, transparent); border:1px solid color-mix(in srgb, var(--cor) 30%, transparent); padding:3px 10px; border-radius:99px; }
  .rk-pe .part { font-size:12px; color:var(--mudo); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:0; }
  .chip { white-space:nowrap; flex:none; }
  .rolagem { overflow-x:auto; -webkit-overflow-scrolling:touch; }
  .grid2 > *, .caixa, .gr, .gr-area, .acoes-grid > * { min-width:0; }
  body { overflow-x:hidden; }
  .grid2 { align-items:start; }
  .rk-share { height:4px; border-radius:99px; background:var(--linha); overflow:hidden; }
  .rk-share b { display:block; height:100%; border-radius:99px; background:var(--cor); }

  /* gráfico de barras */
  .gr { display:grid; grid-template-columns:auto minmax(0, 1fr); grid-template-rows:1fr auto; column-gap:12px; height:var(--h, 260px); }
  .gr-y { display:flex; flex-direction:column; justify-content:space-between; align-items:flex-end; font-size:11px; color:var(--mudo); font-variant-numeric:tabular-nums; transform:translateY(-7px); min-width:30px; }
  .gr-area { position:relative; }
  .gr-linhas { position:absolute; inset:0; display:flex; flex-direction:column; justify-content:space-between; pointer-events:none; }
  .gr-linhas i { border-top:1px dashed rgba(255,255,255,.06); }
  .gr-linhas i:last-child { border-top:1px solid rgba(255,255,255,.1); }
  .gr-barras { position:absolute; inset:0; display:grid; grid-template-columns:repeat(24, minmax(0, 1fr)); gap:var(--gap, 6px); align-items:end; padding:0 2px; }
  .gr-col { height:100%; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; position:relative; border-radius:9px 9px 0 0; transition:background .15s; }
  .gr-col:hover { background:rgba(255,255,255,.035); }
  .gr-col b { width:100%; display:block; background:linear-gradient(180deg, var(--cor), color-mix(in srgb, var(--cor) 55%, transparent)); min-height:2px; transition:height .6s cubic-bezier(.2,.8,.2,1); }
  .gr-col b:first-of-type { border-radius:7px 7px 0 0; }
  .gr-col.fraca b { opacity:.35; }
  .gr-col em { position:absolute; font-style:normal; font-size:11px; font-weight:700; color:var(--tinta); white-space:nowrap; background:var(--painel3); border:1px solid var(--linha); padding:1px 6px; border-radius:6px; }
  .gr-x { grid-column:2; display:grid; grid-template-columns:repeat(24, minmax(0, 1fr)); gap:var(--gap, 6px); padding:8px 2px 0; font-size:11px; color:var(--mudo); text-align:center; font-variant-numeric:tabular-nums; }
  .legenda-acoes { display:flex; gap:14px; flex-wrap:wrap; }
  .legenda-acoes span { display:inline-flex; align-items:center; gap:7px; font-size:12.5px; font-weight:600; color:var(--suave); }
  .legenda-acoes span i { width:9px; height:9px; border-radius:3px; background:var(--cor); box-shadow:0 0 10px var(--cor); }

  /* mapa de calor */
  .mapa { display:grid; grid-template-columns:38px repeat(24, 1fr); gap:3px; align-items:center; }
  .mapa .dia { font-size:11.5px; color:var(--mudo); font-weight:600; }
  .mapa b { aspect-ratio:1.3; border-radius:5px; min-height:14px; transition:transform .1s; }
  .mapa b:hover { outline:1.5px solid rgba(255,255,255,.7); outline-offset:1px; }
  .mapa .hh { font-size:10.5px; color:var(--mudo); text-align:center; }
  .legenda { display:flex; align-items:center; gap:8px; justify-content:flex-end; margin-top:14px; font-size:11.5px; color:var(--mudo); }
  .legenda .grad { width:120px; height:8px; border-radius:6px; background:linear-gradient(90deg, var(--painel3), var(--cor)); }

  /* períodos */
  .periodos { display:grid; gap:14px; }
  .pr { display:grid; grid-template-columns:110px 1fr 50px; gap:12px; align-items:center; font-size:13.5px; }
  .pr span small { display:block; color:var(--mudo); font-size:11.5px; }
  .rk-trilho { height:8px; border-radius:99px; background:rgba(255,255,255,.05); overflow:hidden; }
  .rk-trilho b { display:block; height:100%; border-radius:99px; background:linear-gradient(90deg, color-mix(in srgb, var(--cor) 50%, transparent), var(--cor)); transition:width .6s cubic-bezier(.2,.8,.2,1); }
  .pr strong { text-align:right; font-variant-numeric:tabular-nums; }
  table { width:100%; border-collapse:collapse; font-size:13.5px; }
  th { text-align:left; font-size:11px; text-transform:uppercase; letter-spacing:.08em; color:var(--mudo); font-weight:600; padding:0 10px 10px; border-bottom:1px solid var(--linha); }
  th small { display:block; text-transform:none; letter-spacing:0; font-weight:500; }
  td { padding:12px 10px; border-bottom:1px solid var(--linha2); }
  tr:last-child td { border-bottom:0; }
  td .barra-p { height:4px; border-radius:4px; background:var(--cor); margin-top:6px; opacity:.85; }
  td.forte { font-weight:700; color:#fff; }
  td.forte .barra-p { opacity:1; box-shadow:0 0 10px var(--cor); }
  td .nm { display:flex; align-items:center; gap:10px; font-weight:600; }

  .aviso { display:flex; gap:12px; align-items:flex-start; background:rgba(251,146,60,.07); color:#fdba74; border:1px solid rgba(251,146,60,.2); border-radius:16px; padding:12px 16px; font-size:13.5px; margin-bottom:18px; }
  .aviso ul { margin:6px 0 0; padding-left:18px; }
  .vazio { text-align:center; padding:56px 20px; color:var(--mudo); }
  .vazio strong { display:block; font-size:17px; color:var(--tinta); margin:12px 0 6px; }

  /* detalhe da ação */
  .det { padding:0; border:1px solid var(--linha); border-radius:28px; width:min(1060px, calc(100vw - 24px)); max-height:calc(100vh - 24px); background:var(--fundo); color:var(--tinta); box-shadow:0 50px 120px -30px rgba(0,0,0,.9); overflow:auto; }
  .det::backdrop { background:rgba(3,4,8,.72); backdrop-filter:blur(6px); }
  .det-cab { position:relative; padding:30px 30px 78px; background:radial-gradient(90% 160% at 0% 0%, color-mix(in srgb, var(--cor) 55%, transparent), transparent 60%), radial-gradient(60% 120% at 100% 0%, color-mix(in srgb, var(--cor) 25%, transparent), transparent 70%), var(--painel); border-bottom:1px solid var(--linha); }
  .det-cab .linha1 { display:flex; align-items:center; gap:18px; }
  .det-cab .av { --t:68px; box-shadow:0 0 0 1px rgba(255,255,255,.18), 0 16px 40px -12px color-mix(in srgb, var(--cor) 80%, black); }
  .det-cab .eyebrow { font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:color-mix(in srgb, var(--cor) 50%, white); }
  .det-cab h2 { margin:2px 0 0; font-size:30px; letter-spacing:-.03em; font-weight:750; }
  .det-cab p { margin:4px 0 0; color:var(--suave); }
  .det-x { position:absolute; top:20px; right:20px; width:40px; height:40px; border-radius:12px; border:1px solid var(--linha); background:rgba(0,0,0,.25); color:var(--tinta); cursor:pointer; display:grid; place-items:center; }
  .det-x:hover { background:rgba(255,255,255,.08); }
  .det-corpo { padding:0 24px 24px; margin-top:-50px; position:relative; }
  .det-kpis { display:grid; grid-template-columns:repeat(4, 1fr); gap:12px; margin-bottom:18px; }
  .det .kpi strong { font-size:23px; }
  .top5 { display:grid; gap:12px; }
  .t5 { display:grid; grid-template-columns:28px 70px 1fr auto; gap:12px; align-items:center; font-size:13.5px; }
  .t5 .pos { width:26px; height:26px; border-radius:8px; display:grid; place-items:center; font-weight:700; font-size:12px; background:color-mix(in srgb, var(--cor) 14%, transparent); color:color-mix(in srgb, var(--cor) 55%, white); }
  .t5:first-child .pos { background:var(--cor); color:#fff; box-shadow:0 6px 16px -6px var(--cor); }
  .t5 .hr { font-weight:700; font-variant-numeric:tabular-nums; }
  .t5 strong { font-variant-numeric:tabular-nums; font-weight:600; }

  /* dica flutuante */
  #dica { position:fixed; z-index:100; pointer-events:none; background:rgba(20,23,32,.96); border:1px solid rgba(255,255,255,.1); color:var(--tinta); padding:8px 11px; border-radius:11px; font-size:12px; font-weight:600; white-space:pre; box-shadow:0 14px 30px -10px rgba(0,0,0,.8); transform:translate(-50%, calc(-100% - 14px)); backdrop-filter:blur(8px); }

  /* ajustes */
  .campo { display:grid; gap:6px; margin-bottom:14px; }
  .campo label { font-weight:600; font-size:13px; color:var(--suave); }
  .campo small { color:var(--mudo); font-size:12px; }
  .copiar { display:flex; gap:8px; }
  .copiar input { font-family:ui-monospace, SFMono-Regular, Menlo, monospace; font-size:12.5px; }
  .acoes-ed, .sites-ed { display:grid; gap:10px; }
  .ac { display:grid; grid-template-columns:52px 44px 1fr 2fr 42px; gap:10px; align-items:center; padding:9px; border:1px solid var(--linha); border-radius:16px; background:var(--painel2); }
  .ac-logo { position:relative; width:52px; height:52px; border:0; padding:0; background:none; cursor:pointer; border-radius:15px; }
  .ac-logo .av { --t:52px; }
  .ac-logo::after { content:'Trocar'; position:absolute; inset:0; border-radius:15px; background:rgba(0,0,0,.6); color:#fff; font-size:11px; font-weight:700; display:grid; place-items:center; opacity:0; transition:opacity .15s; }
  .ac-logo:hover::after { opacity:1; }
  .ac-tirar { position:absolute; top:-6px; right:-6px; width:20px; height:20px; border-radius:50%; border:2px solid var(--painel2); background:#ef4444; color:#fff; font-size:12px; line-height:1; display:grid; place-items:center; cursor:pointer; z-index:2; }
  .ac input[type=color] { width:44px; height:44px; border:1px solid var(--linha); border-radius:12px; padding:4px; background:#0a0c11; cursor:pointer; }
  .ib { width:42px; height:42px; border-radius:12px; border:1px solid var(--linha); background:#0a0c11; display:grid; place-items:center; cursor:pointer; color:var(--mudo); }
  .ib:hover { color:#ff7a8a; border-color:rgba(255,122,138,.4); }
  .linha-acoes { display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-top:16px; }
  .ok { color:#34d399; font-weight:600; font-size:13.5px; }
  .st { display:grid; grid-template-columns:190px 2fr 1fr 1fr; gap:10px; align-items:center; padding:10px; border:1px solid var(--linha); border-radius:16px; background:var(--painel2); }
  .st-nome { display:flex; align-items:center; gap:10px; font-weight:650; }
  .st-nome small { display:block; font-weight:500; font-size:11.5px; color:var(--mudo); }
  .st-nome small.erro { color:#ff7a8a; }
  .st-nome small.bom { color:#34d399; }
  details.avancado { margin-top:8px; }
  details.avancado > summary { list-style:none; cursor:pointer; display:inline-flex; align-items:center; gap:8px; color:var(--mudo); font-weight:600; font-size:13px; padding:10px 0 16px; }
  details.avancado > summary::-webkit-details-marker { display:none; }
  details.avancado > summary::before { content:'›'; display:inline-block; transition:transform .15s; font-size:16px; }
  details.avancado[open] > summary::before { transform:rotate(90deg); }

  @media (max-width:980px) {
    .kpis, .det-kpis { grid-template-columns:1fr 1fr; }
    .grid2 { grid-template-columns:1fr; }
    .grid2 > .caixa + .caixa { margin-top:18px; }
    .mapa { grid-template-columns:30px repeat(24, 1fr); gap:2px; }
    .mapa .hh:nth-child(odd) { visibility:hidden; }
    .gr { --gap:2px; }
    .gr-x span:nth-child(odd) { visibility:hidden; }
    .gr-col em { display:none; }
    main { padding-left:14px; padding-right:14px; }
    .topo { padding:10px 10px 0; }
    .topo-in .marca small, .ao-vivo { display:none; }
    .hero h1 { font-size:26px; }
    .ac { grid-template-columns:52px 44px 1fr 42px; }
    .ac .pal { grid-column:1 / -1; }
    .st { grid-template-columns:1fr; }
    .det-corpo { padding:0 14px 14px; }
    .det-cab { padding:24px 18px 72px; }
    .det-cab h2 { font-size:24px; }
    .kpi .spark { display:none; }
    .kpi strong { font-size:22px; }
    .kpi { padding:15px; }
    .mapa { min-width:560px; }
    .rolagem table { min-width:520px; }
    .topo-in { gap:8px; padding:8px 8px 8px 12px; }
    .topo-in .marca { font-size:14px; }
    .nav { margin-left:0; }
    .nav button { padding:8px 10px; }
    .nav button .ic { display:none; }
    .rk-val strong { font-size:21px; }
  }
</style>`;
const TROCAS = [
  [String.raw`  <header class="topo"><div class="topo-in">
    <div class="marca"><span class="marca-ic"><svg class="ic" viewBox="0 0 24 24"><path d="M6 17V12M10 17V8M14 17v-6M18 17V6"/></svg></span>Horários de Venda</div>
    <nav class="nav">
`, String.raw`  <header class="topo"><div class="topo-in">
    <div class="marca"><span class="marca-ic"><svg class="ic" viewBox="0 0 24 24"><path d="M6 17V12M10 17V8M14 17v-6M18 17V6"/></svg></span><div>Horários de Venda<small>Picos de venda por ação</small></div></div>
    <nav class="nav">
`],
  [String.raw`    </nav>
    <button type="button" class="btn sair" id="btnSair">Sair</button>
`, String.raw`    </nav>
    <span class="ao-vivo" title="Atualiza sozinho"><i></i>Ao vivo</span>
    <button type="button" class="btn sair" id="btnSair">Sair</button>
`],
  [String.raw`      <div class="hero">
        <div><h1>Quando suas ações vendem</h1><p>Vendas pagas por horário (horário de Brasília). Clique numa ação para ver o gráfico dela.</p></div>
        <div class="filtros">
`, String.raw`      <div class="hero">
        <div><span class="eyebrow">Visão geral</span><h1>Quando suas ações vendem</h1><p>Vendas pagas por Pix, no horário de Brasília. Clique numa ação para abrir os detalhes.</p></div>
        <div class="filtros">
`],
  [String.raw`    <section id="vistaAjustes" hidden>
      <div class="hero"><div><h1>Ajustes</h1><p>Logos, cores, palavras de cada ação e ligação com a TulsaPay.</p></div></div>
      <div class="caixa">
`, String.raw`    <section id="vistaAjustes" hidden>
      <div class="hero"><div><span class="eyebrow">Configuração</span><h1>Ajustes</h1><p>Logos, cores e os sites de onde vêm as vendas de cada ação.</p></div></div>
      <div class="caixa">
`],
  [String.raw`      </div>
      <div class="grid2">
`, String.raw`      </div>
      <details class="avancado"><summary>Avançado: ligação direta com a TulsaPay</summary>
      <div class="grid2">
`],
  [String.raw`      </div>
    </section>
`, String.raw`      </div>
      </details>
    </section>
`],
  [String.raw`  lixo: '<svg class="ic" viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
};
`, String.raw`  lixo: '<svg class="ic" viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
  sacola: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  moeda: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2"/></svg>',
  sol: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  hora: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
};
`],
  [String.raw`  return j;
}
`, String.raw`  return j;
}
function visivel(hex) { // clareia cores muito escuras (ex.: preto) para aparecerem no fundo escuro
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex;
  const n = parseInt(m[1], 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (l >= 0.28) return hex;
  const k = ((0.28 - l) / 0.28) * 0.75 + 0.25;
  return 'rgb(' + Math.round(r + (235 - r) * k) + ',' + Math.round(g + (238 - g) * k) + ',' + Math.round(b + (246 - b) * k) + ')';
}
`],
  [String.raw`async function carregarPainel() {
  try { dados = await api('/api/vendas'); desenhar(); }
  catch (e) { $('conteudo').innerHTML = '<div class="caixa vazio"><strong>Não consegui carregar</strong>' + esc(e.message) + '</div>'; }
`, String.raw`async function carregarPainel() {
  try { dados = await api('/api/vendas'); dados.acoes.forEach((a) => { a.cv = visivel(a.cor); }); desenhar(); }
  catch (e) { $('conteudo').innerHTML = '<div class="caixa vazio"><strong>Não consegui carregar</strong>' + esc(e.message) + '</div>'; }
`],
  [String.raw`  const max = Math.max.apply(null, m.flat()) || 1;
  return '<div class="mapa"><span></span>' + Array.from({ length: 24 }, (_, i) => '<span class="hh">' + i + '</span>').join('') +
    [1, 2, 3, 4, 5, 6, 0].map((d) => '<span class="dia">' + DIAS[d] + '</span>' + m[d].map((x, i) => '<b style="background:' + tom(cor, x / max) + '" data-dica="' + esc(DIAS_LONGO[d] + ', ' + hh(i) + '\n' + fmt(x)) + '"></b>').join('')).join('') +
`, String.raw`  const max = Math.max.apply(null, m.flat()) || 1;
  return '<div class="rolagem"><div class="mapa"><span></span>' + Array.from({ length: 24 }, (_, i) => '<span class="hh">' + i + '</span>').join('') +
    [1, 2, 3, 4, 5, 6, 0].map((d) => '<span class="dia">' + DIAS[d] + '</span>' + m[d].map((x, i) => '<b style="background:' + tom(cor, x / max) + '" data-dica="' + esc(DIAS_LONGO[d] + ', ' + hh(i) + '\n' + fmt(x)) + '"></b>').join('')).join('') +
`],
  [String.raw`    [1, 2, 3, 4, 5, 6, 0].map((d) => '<span class="dia">' + DIAS[d] + '</span>' + m[d].map((x, i) => '<b style="background:' + tom(cor, x / max) + '" data-dica="' + esc(DIAS_LONGO[d] + ', ' + hh(i) + '\n' + fmt(x)) + '"></b>').join('')).join('') +
    '</div><div class="legenda" style="--cor:' + cor + '">menos <span class="grad"></span> mais</div>';
}
`, String.raw`    [1, 2, 3, 4, 5, 6, 0].map((d) => '<span class="dia">' + DIAS[d] + '</span>' + m[d].map((x, i) => '<b style="background:' + tom(cor, x / max) + '" data-dica="' + esc(DIAS_LONGO[d] + ', ' + hh(i) + '\n' + fmt(x)) + '"></b>').join('')).join('') +
    '</div></div><div class="legenda" style="--cor:' + cor + '">menos <span class="grad"></span> mais</div>';
}
`],
  [String.raw`  const totalN = todas.length, totalV = todas.reduce((a, v) => a + v[1], 0);
  let html = '<div class="kpis">' +
`, String.raw`  const totalN = todas.length, totalV = todas.reduce((a, v) => a + v[1], 0);
  const maxSp = Math.max.apply(null, h) || 1;
  let html = '<div class="kpis">' +
`],
  [String.raw`  let html = '<div class="kpis">' +
    '<div class="kpi"><small>Vendas pagas</small><strong>' + num(totalN) + '</strong><span>' + (periodo ? 'no período' : 'desde ' + new Date(dados.vendas[0][0]).toLocaleDateString('pt-BR')) + '</span></div>' +
    '<div class="kpi"><small>Faturamento</small><strong>' + real(totalV) + '</strong><span>ticket médio ' + real(totalN ? totalV / totalN : 0) + '</span></div>' +
    '<div class="kpi"><small>Horário mais forte</small><strong>' + hh(jan.ini) + ' – ' + hh(jan.fim) + '</strong><span>' + fmt(jan.valor) + ' nessas 2 horas</span></div>' +
    '<div class="kpi"><small>Período mais forte</small><strong>' + per.nome + '</strong><span>melhor dia: ' + DIAS_LONGO[melhorDia] + '</span></div></div>';

`, String.raw`  let html = '<div class="kpis">' +
    '<div class="kpi destaque"><small>' + ICO.sacola + 'Vendas pagas</small><strong>' + num(totalN) + '</strong><span>' + (periodo ? 'no período escolhido' : 'desde ' + new Date(dados.vendas[0][0]).toLocaleDateString('pt-BR')) + '</span>' +
      '<div class="spark">' + h.map((x) => '<b style="height:' + Math.max(6, (x / maxSp) * 100) + '%"></b>').join('') + '</div></div>' +
    '<div class="kpi"><small>' + ICO.moeda + 'Faturamento</small><strong>' + real(totalV) + '</strong><span>ticket médio ' + real(totalN ? totalV / totalN : 0) + '</span></div>' +
    '<div class="kpi"><small>' + ICO.hora + 'Horário mais forte</small><strong>' + hh(jan.ini) + ' – ' + hh(jan.fim) + '</strong><span>' + fmt(jan.valor) + ' nessas 2 horas</span></div>' +
    '<div class="kpi"><small>' + ICO.sol + 'Parte do dia mais forte</small><strong>' + per.nome + '</strong><span>melhor dia: ' + DIAS_LONGO[melhorDia] + '</span></div></div>';

`],
  [String.raw`
  // ranking
  const linhas = acoes.map((a) => {
`, String.raw`
  // ações em cards
  const linhas = acoes.map((a) => {
`],
  [String.raw`  const linhas = acoes.map((a) => {
    const la = todas.filter((v) => v[2] === a.id);
    const ha = porHora(la);
    return { a, la, val: la.reduce((s, v) => s + peso(v), 0), fat: la.reduce((s, v) => s + v[1], 0), jan: melhorJanela(ha) };
  }).filter((l) => l.la.length).sort((x, y) => y.val - x.val);
`, String.raw`  const linhas = acoes.map((a) => {
    const la = todas.filter((v) => v[2] === a.id), ha = porHora(la);
    return { a, la, ha, val: la.reduce((s, v) => s + peso(v), 0), fat: la.reduce((s, v) => s + v[1], 0), jan: melhorJanela(ha), per: porPeriodo(ha) };
  }).filter((l) => l.la.length).sort((x, y) => y.val - x.val);
`],
  [String.raw`  }).filter((l) => l.la.length).sort((x, y) => y.val - x.val);
  const maxR = linhas.length ? linhas[0].val : 1;
  html += '<div class="caixa"><div class="caixa-cab"><div><h2>Qual ação vende mais</h2><p class="sub">Clique numa ação para abrir o gráfico completo de horários dela.</p></div></div><div class="ranking">' +
    (linhas.length ? linhas.map((l, i) => '<button type="button" class="rk" data-acao="' + esc(l.a.id) + '" style="--cor:' + l.a.cor + '">' +
      '<span class="rk-pos">' + (i + 1) + '</span>' + av(l.a, 44) +
      '<span class="rk-nome"><strong>' + esc(l.a.nome) + '</strong><small>' + num(l.la.length) + ' vendas · ' + real(l.fat) + '</small></span>' +
      '<span class="rk-trilho"><b style="width:' + Math.max(2, (l.val / maxR) * 100) + '%"></b></span>' +
      '<span class="rk-val"><strong>' + fmt(l.val) + '</strong><small>' + ICO.relogio + 'pico ' + hh(l.jan.ini) + '–' + hh(l.jan.fim) + '</small></span>' + ICO.seta + '</button>').join('')
      : '<div class="vazio" style="padding:20px">Nenhuma venda reconhecida neste período.</div>') + '</div></div>';

`, String.raw`  }).filter((l) => l.la.length).sort((x, y) => y.val - x.val);
  const somaVal = linhas.reduce((s, l) => s + l.val, 0) || 1;
  html += '<div class="caixa"><div class="caixa-cab"><div><h2>Ações</h2><p class="sub">Da que mais vende para a que menos vende. Clique numa ação para ver os horários em detalhe.</p></div></div><div class="acoes-grid">' +
    (linhas.length ? linhas.map((l, i) => {
      const mx = Math.max.apply(null, l.ha) || 1, pico = [l.jan.ini, (l.jan.ini + 1) % 24], parte = Math.round((l.val / somaVal) * 100);
      return '<button type="button" class="rk" data-acao="' + esc(l.a.id) + '" style="--cor:' + l.a.cv + '">' +
        '<div class="rk-topo">' + av(l.a, 42) + '<div class="rk-nome"><strong>' + esc(l.a.nome) + '</strong><small>' + num(l.la.length) + (l.la.length === 1 ? ' venda' : ' vendas') + ' · ' + parte + '% do total</small></div><span class="rk-pos">#' + (i + 1) + '</span></div>' +
        '<div class="rk-meio"><div class="rk-val"><strong>' + real(l.fat) + '</strong><span>ticket ' + real(l.fat / l.la.length) + '</span></div>' +
        '<div class="rk-spark" title="Vendas por hora">' + l.ha.map((x, hr) => '<b class="' + (pico.includes(hr) ? 'pico' : '') + '" style="height:' + Math.max(5, (x / mx) * 100) + '%"></b>').join('') + '</div></div>' +
        '<div class="rk-share"><b style="width:' + Math.max(2, parte) + '%"></b></div>' +
        '<div class="rk-pe"><span class="chip">' + ICO.relogio + 'pico ' + hh(l.jan.ini) + '–' + hh(l.jan.fim) + '</span><span class="part">mais forte de ' + l.per.nome.toLowerCase() + '</span></div></button>';
    }).join('') : '<div class="vazio" style="padding:20px">Nenhuma venda reconhecida neste período.</div>') + '</div></div>';

`],
  [String.raw`  // todas por hora (empilhado)
  const series = linhas.map((l) => ({ cor: l.a.cor, nome: l.a.nome, vals: porHora(l.la) }));
  const sem = todas.filter((v) => !v[2]);
`, String.raw`  // todas por hora (empilhado)
  const series = linhas.map((l) => ({ cor: l.a.cv, nome: l.a.nome, vals: porHora(l.la) }));
  const sem = todas.filter((v) => !v[2]);
`],
  [String.raw`  html += '<div class="grid2"><div class="caixa"><div class="caixa-cab"><div><h2>Dia da semana × hora</h2><p class="sub">Onde as vendas se concentram.</p></div></div>' + mapaCalor(todas, 'var(--marca)') + '</div>';
  html += '<div class="caixa"><div class="caixa-cab"><div><h2>Parte do dia mais forte</h2><p class="sub">Porcentagem das vendas de cada ação.</p></div></div><table><thead><tr><th>Ação</th>' +
    PERIODOS.map((p) => '<th>' + p[0] + '<small>' + p[1] + '</small></th>').join('') + '</tr></thead><tbody>' +
`, String.raw`  html += '<div class="grid2"><div class="caixa"><div class="caixa-cab"><div><h2>Dia da semana × hora</h2><p class="sub">Onde as vendas se concentram.</p></div></div>' + mapaCalor(todas, 'var(--marca)') + '</div>';
  html += '<div class="caixa"><div class="caixa-cab"><div><h2>Parte do dia mais forte</h2><p class="sub">Porcentagem das vendas de cada ação.</p></div></div><div class="rolagem"><table><thead><tr><th>Ação</th>' +
    PERIODOS.map((p) => '<th>' + p[0] + '<small>' + p[1] + '</small></th>').join('') + '</tr></thead><tbody>' +
`],
  [String.raw`      const pa = porPeriodo(porHora(l.la)), t = pa.tot.reduce((x, y) => x + y, 0) || 1;
      return '<tr style="--cor:' + l.a.cor + '"><td><span class="nm">' + av(l.a, 26) + esc(l.a.nome) + '</span></td>' + pa.tot.map((x, i) => '<td class="' + (i === pa.i ? 'forte' : '') + '">' + Math.round((x / t) * 100) + '%<div class="barra-p" style="width:' + Math.round((x / t) * 100) + '%"></div></td>').join('') + '</tr>';
    }).join('') + '</tbody></table></div></div>';

`, String.raw`      const pa = porPeriodo(porHora(l.la)), t = pa.tot.reduce((x, y) => x + y, 0) || 1;
      return '<tr style="--cor:' + l.a.cv + '"><td><span class="nm">' + av(l.a, 26) + esc(l.a.nome) + '</span></td>' + pa.tot.map((x, i) => '<td class="' + (i === pa.i ? 'forte' : '') + '">' + Math.round((x / t) * 100) + '%<div class="barra-p" style="width:' + Math.round((x / t) * 100) + '%"></div></td>').join('') + '</tr>';
    }).join('') + '</tbody></table></div></div></div>';

`],
  [String.raw`  const nomePeriodo = { 1: 'hoje', 7: 'últimos 7 dias', 30: 'últimos 30 dias', 90: 'últimos 90 dias', 0: 'todo o período' }[periodo];
  $('det').style.setProperty('--cor', a.cor);
  $('detIn').innerHTML =
`, String.raw`  const nomePeriodo = { 1: 'hoje', 7: 'últimos 7 dias', 30: 'últimos 30 dias', 90: 'últimos 90 dias', 0: 'todo o período' }[periodo];
  $('det').style.setProperty('--cor', a.cv);
  $('detIn').innerHTML =
`],
  [String.raw`    '<div class="det-cab"><button type="button" class="det-x" id="detX" aria-label="Fechar">' + ICO.x + '</button>' +
      '<div class="linha1">' + av(a, 72) + '<div><h2>' + esc(a.nome) + '</h2><p>' + num(n) + ' vendas · ' + real(fat) + ' · ' + nomePeriodo + '</p></div></div></div>' +
    '<div class="det-corpo">' +
`, String.raw`    '<div class="det-cab"><button type="button" class="det-x" id="detX" aria-label="Fechar">' + ICO.x + '</button>' +
      '<div class="linha1">' + av(a, 68) + '<div><span class="eyebrow">Detalhes da ação</span><h2>' + esc(a.nome) + '</h2><p>' + num(n) + ' vendas · ' + real(fat) + ' · ' + nomePeriodo + '</p></div></div></div>' +
    '<div class="det-corpo">' +
`],
  [String.raw`      '</div>' +
      (n ? '<div class="caixa"><div class="caixa-cab"><div><h2>Vendas por hora</h2><p class="sub">As 3 horas mais fortes estão destacadas. Passe o mouse nas barras.</p></div></div>' + grafico([{ cor: a.cor, nome: a.nome, vals: h }], { destaque: true, altura: 300 }) + '</div>' +
      '<div class="grid2">' +
`, String.raw`      '</div>' +
      (n ? '<div class="caixa"><div class="caixa-cab"><div><h2>Vendas por hora</h2><p class="sub">As 3 horas mais fortes estão destacadas. Passe o mouse nas barras.</p></div></div>' + grafico([{ cor: a.cv, nome: a.nome, vals: h }], { destaque: true, altura: 300 }) + '</div>' +
      '<div class="grid2">' +
`],
  [String.raw`      '</div>' +
      '<div class="caixa"><div class="caixa-cab"><div><h2>Dia da semana × hora</h2><p class="sub">Em que dia e horário essa ação vende mais.</p></div></div>' + mapaCalor(la, a.cor) + '</div>'
      : '<div class="caixa vazio"><strong>Sem vendas neste período</strong>Escolha um período maior.</div>') +
`, String.raw`      '</div>' +
      '<div class="caixa"><div class="caixa-cab"><div><h2>Dia da semana × hora</h2><p class="sub">Em que dia e horário essa ação vende mais.</p></div></div>' + mapaCalor(la, a.cv) + '</div>'
      : '<div class="caixa vazio"><strong>Sem vendas neste período</strong>Escolha um período maior.</div>') +
`]
];
const hashDe = (t) => crypto.createHash('sha256').update(t).digest('hex');
let h = fs.readFileSync(ARQ, 'utf8');
if (hashDe(h) === DEPOIS) { console.log('já estava'); process.exit(0); }
if (hashDe(h) !== ANTES) { console.error('página diferente do esperado'); process.exit(1); }
const i = h.indexOf('<style>'), j = h.indexOf('</style>') + 8;
h = h.slice(0, i) + CSS + h.slice(j);
for (const [de, para] of TROCAS) { if (h.split(de).length !== 2) { console.error('trecho não encontrado: ' + de.slice(0, 60)); process.exit(1); } h = h.replace(de, para); }
if (hashDe(h) !== DEPOIS) { console.error('resultado diferente do testado'); process.exit(1); }
fs.writeFileSync(ARQ, h);
console.log('Horários: visual novo no ar');
