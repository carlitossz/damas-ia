import test from 'node:test';
import assert from 'node:assert/strict';

test('todos los modulos cargan sin errores de sintaxis', async () => {
  const mods = [
    '../src/engine/index.js',
    '../src/agents/random.js',
    '../src/agents/minimax.js',
    '../src/agents/alphabeta.js',
    '../src/agents/evaluate.js',
    '../src/agents/prng.js',
    '../src/search-demo/uninformed.js',
  ];
  for (const m of mods) await import(m);
});

test('el contrato del motor expone todas las funciones', async () => {
  const { game } = await import('../src/engine/index.js');
  for (const f of ['initialState', 'getLegalMoves', 'applyMove', 'getCurrentPlayer', 'isTerminal', 'utility', 'stateFromJSON', 'stateToJSON']) {
    assert.equal(typeof game[f], 'function', f);
  }
});

test('el juego de juguete cumple la interfaz', async () => {
  const { toyGame } = await import('./fixtures/toy-game.js');
  const s = toyGame.initialState(3);
  assert.equal(toyGame.getLegalMoves(s).length, 3);
  assert.equal(toyGame.isTerminal(toyGame.applyMove(s, { take: 3 })), true);
});

test('el generador con semilla es reproducible', async () => {
  const { makeRng } = await import('../src/agents/prng.js');
  const a = makeRng(42), b = makeRng(42);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});
