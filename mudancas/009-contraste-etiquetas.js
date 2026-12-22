// Etiquetas de contagem sempre legíveis (texto branco sobre a cor do projeto), inclusive com cores escuras no modo escuro.
const fs = require('fs');
const ARQ = 'public/index.html';
let h = fs.readFileSync(ARQ, 'utf8');
if (h.includes('/* contraste-009 */')) { console.log('já existia'); process.exit(0); }
const CSS = "  /* contraste-009 */\n  .fp-n { color:#fff; background:var(--cor); border:1px solid color-mix(in srgb, var(--cor) 70%, var(--linha-forte)); }\n  .fp-cab { background:color-mix(in srgb, var(--cor) 10%, var(--painel)); }\n  .proj-tag { border:1px solid color-mix(in srgb, var(--cor) 70%, var(--linha-forte)); }\n";
if (!h.includes('</style>')) throw new Error('sem estilo');
h = h.replace('</style>', CSS + '</style>');
fs.writeFileSync(ARQ, h);
console.log('contraste ajustado');
