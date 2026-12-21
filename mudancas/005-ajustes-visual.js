// Ajustes: cores dos projetos mais distintas e cartões automáticos mais compactos.
const fs = require('fs');
const ARQ = 'public/index.html';
let h = fs.readFileSync(ARQ, 'utf8');
if (h.includes('/* ajustes-005 */')) { console.log('já existia'); process.exit(0); }
const trocas = [
  ["const CORES = ['#0d7a5f', '#2563eb', '#c2410c', '#7c3aed', '#b91c1c', '#0e7490', '#a16207', '#be185d', '#4d7c0f', '#475569'];",
   "const CORES = ['#0f9d6e', '#2563eb', '#ea580c', '#7c3aed', '#dc2626', '#0891b2', '#ca8a04', '#db2777', '#65a30d', '#059669', '#4f46e5', '#0d9488'];"],
  ["let h = 0; for (const c of chave) h = (h * 31 + c.charCodeAt(0)) >>> 0;",
   "let h = 2166136261; for (const c of chave) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;"],
  ["</style>", "  /* ajustes-005 */\n  .tarefa.auto { padding:10px 14px; gap:12px; align-items:center; }\n  .tarefa.auto .t-ic { width:32px; height:32px; }\n  .tarefa.auto .t-titulo { font-size:14px; }\n  .tarefa.auto .t-instr { background:none; border:0; padding:0; margin-top:1px; font-size:13px; -webkit-line-clamp:1; color:var(--mudo); }\n</style>"],
];
for (const [a, b] of trocas) { if (!h.includes(a)) throw new Error('não achei: ' + a.slice(0, 60)); h = h.replace(a, b); }
fs.writeFileSync(ARQ, h);
console.log('ajustes aplicados');
