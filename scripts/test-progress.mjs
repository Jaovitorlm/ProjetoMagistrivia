import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

// Executa o módulo real com relógio e armazenamento isolados, sem tocar no navegador.
const storage = new Map();
let today = new Date(2026, 8, 28, 12);
class Clock extends Date {
  constructor(...args) { super(...(args.length ? args : [today.getTime()])); }
}
const localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
};
function moduleFrom(file, dependencies = {}) {
  const exports = {};
  const js = ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(js, { exports, require: name => {
    if (!(name in dependencies)) throw Error(`Unexpected import ${name}`);
    return dependencies[name];
  }, localStorage, Date: Clock, Math }, { filename: file });
  return exports;
}
const categories = moduleFrom('../src/data/categories.ts');
const p = moduleFrom('../src/game/progress.ts', { react: {}, '../data/categories': categories });
assert.equal(p.claimChest(), null);
p.track('spin');
assert.equal(p.getProgress().streak.count, 0);
for (const mission of p.missionsForDay(p.dayKey())) p.track(mission.event, mission.target);
assert.equal(p.claimChest(), null, 'Missions alone cannot unlock chest');
for (let i = 0; i < 9; i++) p.recordInfiniteAnswer('civil', true);
assert.equal(p.dailyKeyCount(p.getProgress()), 0);
p.recordInfiniteAnswer('civil', false);
assert.equal(p.getProgress().daily.infiniteStreaks.civil, 0);
for (let i = 0; i < 10; i++) p.recordInfiniteAnswer('civil', true);
assert.equal(p.dailyKeyCount(p.getProgress()), 1);
p.recordInfiniteAnswer('civil', false);
assert.equal(p.dailyKeyCount(p.getProgress()), 1, 'Error preserves earned key');
for (const category of categories.CATEGORY_ORDER.filter(c => c !== 'civil')) {
  for (let i = 0; i < 10; i++) p.recordInfiniteAnswer(category, true);
}
assert.equal(p.dailyKeyCount(p.getProgress()), 5);
const before = p.getProgress();
assert.equal(p.claimChest(), p.DAILY_CHEST_REWARD.coins);
assert.equal(p.getProgress().xp, before.xp + p.DAILY_CHEST_REWARD.xp);
assert.equal(p.getProgress().collectibles.length, 1);
assert.equal(p.claimChest(), null, 'No double claim');
p.reloadProgress();
assert.equal(p.dailyKeyCount(p.getProgress()), 5, 'Keys survive reload');
assert.equal(p.getProgress().collectibles.length, 1);
today = new Date(2026, 8, 29, 0, 1);
p.refreshProgressDay();
assert.equal(p.dailyKeyCount(p.getProgress()), 0);
assert.equal(Object.keys(p.getProgress().daily.infiniteStreaks).length, 0);
assert.equal(p.getProgress().daily.chestClaimed, false);
assert.equal(p.getProgress().collectibles.length, 1, 'Collection survives midnight');
assert.equal(p.getProgress().infinite.bestByCategory.civil, 10);
// Coleção completa força repetida, sem depender do sorteio.
const full = { ...p.getProgress(), collectibles: p.COLLECTIBLES.map(item => item.id) };
storage.set(p.PROGRESS_STORAGE_KEY, JSON.stringify(full));
p.reloadProgress();
for (const category of categories.CATEGORY_ORDER) {
  for (let i = 0; i < 10; i++) p.recordInfiniteAnswer(category, true);
}
assert.equal(p.claimChest(), p.DAILY_CHEST_REWARD.coins + p.DAILY_CHEST_REWARD.duplicateCoins);
assert.equal(p.getProgress().collectibles.length, 8);
const coins = p.getProgress().coins;
assert.equal(p.spend(-10), false);
assert.equal(p.getProgress().coins, coins);
assert.equal(p.leiSecaReward(0, 0, 0).xp, 0);
for (let level = 1; level <= 100; level++) {
  assert.equal(p.levelFor(p.xpForLevel(level)), level);
  if (level > 1) assert.equal(p.levelFor(p.xpForLevel(level) - 1), level - 1);
}
// Compatibilidade com progresso anterior à introdução de chaves e acervo.
storage.set(p.PROGRESS_STORAGE_KEY, JSON.stringify({ xp: 200, coins: 70, daily: { day: p.dayKey(), missions: {}, claimed: [], chestClaimed: false } }));
p.reloadProgress();
assert.equal(p.getProgress().coins, 70);
assert.equal(p.dailyKeyCount(p.getProgress()), 0);
assert.equal(p.getProgress().collectibles.length, 0);
console.log('OK: chaves, erro, persistência, virada do dia, baú, repetidas, migração e níveis.');
