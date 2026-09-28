import { readFile } from 'node:fs/promises';

const categories = ['constitucional', 'civil', 'penal', 'administrativo', 'diversos'];
const ids = new Set();
const texts = new Map();
const errors = [];
let total = 0;
let active = 0;
let checked = 0;
for (const category of categories) {
  const questions = JSON.parse(await readFile(new URL(`../src/data/questions/${category}.json`, import.meta.url), 'utf8'));
  let categoryActive = 0;
  for (const q of questions) {
    total++;
    const fail = message => errors.push(`${q.id ?? category}: ${message}`);
    if (!q.id || ids.has(q.id)) fail('ID ausente ou duplicado');
    ids.add(q.id);
    if (q.category !== category) fail('Categoria não corresponde ao arquivo');
    if (!q.question?.trim()) fail('Enunciado vazio');
    const normalized = q.question.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();
    if (texts.has(normalized)) fail(`Enunciado duplicado de ${texts.get(normalized)}`);
    texts.set(normalized, q.id);
    if (![1, 2, 3].includes(q.difficulty)) fail('Dificuldade inválida');
    if (!Array.isArray(q.options) || q.options.length !== 5 || q.options.some(o => typeof o !== 'string' || !o.trim())) fail('Esperadas cinco alternativas não vazias');
    if (new Set(q.options.map(o => o.trim().toLowerCase())).size !== q.options.length) fail('Alternativas duplicadas');
    if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= q.options.length) fail('Índice de resposta inválido');
    if (!q.source?.banca || !q.source?.prova || !Number.isInteger(q.source?.ano)) fail('Fonte incompleta');
    if (q.status && !['active', 'annulled'].includes(q.status)) fail('Status inválido');
    if (q.status === 'annulled' && (!q.reviewNote || !q.source.answerKeyUrl)) fail('Anulação sem justificativa e fonte');
    if (q.source.answerKeyCheckedAt) {
      checked++;
      if (!Number.isInteger(q.source.questionNumber) || !q.source.booklet || !q.source.url || !q.source.answerKeyUrl) fail('Conferência sem rastreabilidade');
    }
    if (q.status !== 'annulled') { active++; categoryActive++; }
  }
  if (!categoryActive) errors.push(`${category}: sem questões ativas`);
  console.log(`${category}: ${categoryActive} ativas / ${questions.length} cadastradas`);
}
console.log(`Total: ${total}; ativas: ${active}; gabaritos conferidos: ${checked}`);
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log('Integridade estrutural: OK. Este teste não substitui revisão jurídica.');
