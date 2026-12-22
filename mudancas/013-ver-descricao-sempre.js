// Mostra "Ver descrição" em todos os blocos do quadro, mesmo sem descrição.
const fs = require('fs');
const ARQ = 'public/index.html';
let h = fs.readFileSync(ARQ, 'utf8');
const de = "((i.descricao || '').trim() ? '<span class=\"qb-mais\">' + IC('qolho') + 'Ver descrição</span>' : '')";
const para = "'<span class=\"qb-mais\">' + IC('qolho') + 'Ver descrição</span>'";
if (!h.includes(de)) { console.log(h.includes(para) ? 'já estava' : 'trecho não encontrado'); process.exit(h.includes(para) ? 0 : 1); }
h = h.replace(de, para);
fs.writeFileSync(ARQ, h);
console.log('ver descrição em todos os blocos');
