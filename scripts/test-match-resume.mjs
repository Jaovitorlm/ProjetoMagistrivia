import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

let now = 1_000_000;
let drawn = 0;
const question = category => ({ id: `q-${++drawn}`, category, question: 'Questão', options: ['A', 'B'], correctIndex: 0 });
const categories = ['constitucional', 'civil', 'penal', 'administrativo', 'diversos'];
const dependencies = {
  react: {},
  '../data/categories': { CATEGORY_ORDER: categories, CATEGORIES: Object.fromEntries(categories.map(c => [c, { shortName: c }])) },
  '../data/questionBank': { drawQuestion: question },
  './matches': { rollBotCooldownMs: () => 45_000 },
};
const exports = {};
const code = ts.transpileModule(readFileSync(new URL('../src/game/useMatchEngine.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
vm.runInNewContext(code, { exports, Date: { now: () => now }, Math: { ...Math, random: () => 0.5, floor: Math.floor, min: Math.min }, require: name => dependencies[name] });
const { initialState, reducer } = exports;
const match = { status: 'ongoing', turn: 'player', player: { characters: [], crownProgress: 0 }, usedQuestionIds: [], log: [], playerFirstTurnDone: true };
const resume = state => initialState(JSON.parse(JSON.stringify(state.match)));
let state = reducer(initialState(match), { type: 'REQUEST_SPIN' });
assert.equal(resume(state).pendingSegment, state.pendingSegment);
state = reducer(resume(state), { type: 'WHEEL_LANDED' });
const id = state.currentQuestion.id;
const deadline = state.questionSession.deadline;
now += 20_000;
state = resume(state);
assert.equal(state.phase, 'question');
assert.equal(state.currentQuestion.id, id);
assert.equal(state.questionSession.deadline, deadline, 'Reload cannot reset clock');
assert.equal(reducer(state, { type: 'REQUEST_SPIN' }), state, 'Cannot spin during question');
state = reducer(state, { type: 'UPDATE_QUESTION_SESSION', session: { ...state.questionSession, hidden: [1], deadline: deadline + 30_000, limit: 150 } });
state = resume(state);
assert.equal(state.questionSession.hidden[0], 1);
assert.equal(state.questionSession.deadline, deadline + 30_000);
now = state.questionSession.deadline + 1;
state = reducer(state, { type: 'ANSWER', chosenIndex: 0 });
assert.equal(state.lastAnswer.correct, false, 'Expired answers cannot score');
assert.equal(state.lastAnswer.chosenIndex, -1);
state = resume(state);
assert.equal(state.phase, 'question-result');
state = reducer(state, { type: 'ADVANCE' });
assert.equal(state.match.turn, 'bot');
assert.equal(state.match.activeTurn, undefined, 'Clear snapshot when passing turn');
assert.equal(resume(state).phase, 'waiting');

state = { ...initialState(match), phase: 'crown-select', isCrownAttempt: true, progressWasFull: true };
state = reducer(state, { type: 'SELECT_CROWN_CATEGORY', category: 'civil' });
assert.equal(resume(state).phase, 'crown-question');
assert.equal(resume(state).progressWasFull, true);
state = reducer(resume(state), { type: 'ANSWER', chosenIndex: 0 });
assert.equal(resume(state).phase, 'crown-result');
assert.equal(resume(state).match.player.characters[0], 'civil');
state = reducer(resume(state), { type: 'ADVANCE' });
assert.equal(resume(state).phase, 'turn-idle');
assert.equal(state.match.player.crownProgress, 0);
console.log('OK: pergunta, giro, prazo, ajudas, resultado, coroa e passagem de vez preservados.');
