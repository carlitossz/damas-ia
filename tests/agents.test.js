// RESPONSABLE: B y D
import test from 'node:test';
import assert from 'node:assert/strict';

import { game } from '../src/engine/index.js';
import * as minimax from '../src/agents/minimax.js';
import * as alphabeta from '../src/agents/alphabeta.js';
import * as random from '../src/agents/random.js';
import { evaluate } from '../src/agents/evaluate.js';
import { toyGame } from './fixtures/toy-game.js';
import { stateFrom } from './fixtures/helpers.js';

// El juego de juguete no tiene stateToJSON: se le pasa una evaluacion propia (nunca se usa
// si la profundidad alcanza para llegar a los terminales).
const toyOptions = (depth) => ({ depth, evaluate: () => 0 });

test('minimax elige jugada ganadora en el juego de juguete', () => {
  // Nim con 10 fosforos: quien deja un multiplo de 4 gana. Hay que tomar 2 (queda 8).
  const r = minimax.chooseMove(toyGame, toyGame.initialState(10), toyOptions(10));
  assert.deepEqual(r.move, { take: 2 });
  assert.equal(r.value, 10000);
});

test('minimax reconoce una posicion perdida (multiplo de 4): valor -10000', () => {
  const r = minimax.chooseMove(toyGame, toyGame.initialState(8), toyOptions(8));
  assert.equal(r.value, -10000);
});

test('alfa-beta da el mismo valor y la misma jugada que minimax', () => {
  for (let n = 1; n <= 12; n++) {
    const s = toyGame.initialState(n);
    const a = minimax.chooseMove(toyGame, s, toyOptions(n));
    const b = alphabeta.chooseMove(toyGame, s, toyOptions(n));
    assert.equal(b.value, a.value, `n=${n}`);
    assert.deepEqual(b.move, a.move, `n=${n}`);
  }
});

test('alfa-beta visita igual o menos nodos que minimax y poda algo en un arbol grande', () => {
  const s = toyGame.initialState(12);
  const a = minimax.chooseMove(toyGame, s, toyOptions(12));
  const b = alphabeta.chooseMove(toyGame, s, toyOptions(12));
  assert.ok(b.nodes <= a.nodes);
  assert.ok(b.nodes < a.nodes, 'deberia ahorrar nodos');
  assert.ok(b.prunes > 0);
  assert.equal(a.prunes, 0);
});

test('minimax: profundidad 0 evalua la raiz (1 nodo) y no devuelve jugada', () => {
  const r = minimax.chooseMove(game, game.initialState(), { depth: 0 });
  assert.equal(r.nodes, 1);
  assert.equal(r.move, null);
});

test('profundidad invalida lanza error', () => {
  for (const agent of [minimax, alphabeta]) {
    assert.throws(() => agent.chooseMove(game, game.initialState(), { depth: -1 }));
    assert.throws(() => agent.chooseMove(game, game.initialState(), { depth: 1.5 }));
  }
});

test('los agentes no modifican el estado recibido', () => {
  const s = game.initialState();
  const antes = JSON.stringify(s);
  minimax.chooseMove(game, s, { depth: 3 });
  alphabeta.chooseMove(game, s, { depth: 3 });
  random.chooseMove(game, s, { seed: 3 });
  assert.equal(JSON.stringify(s), antes);
});

test('el aleatorio es reproducible con la misma semilla', () => {
  const s = game.initialState();
  for (const seed of [1, 42, 999]) {
    assert.deepEqual(random.chooseMove(game, s, { seed }).move, random.chooseMove(game, s, { seed }).move);
  }
});

test('el aleatorio con semillas distintas elige jugadas distintas y siempre legales', () => {
  const s = game.initialState();
  const legal = game.getLegalMoves(s).map((m) => JSON.stringify(m));
  const elegidas = new Set();
  for (let seed = 1; seed <= 30; seed++) {
    const { move } = random.chooseMove(game, s, { seed });
    assert.ok(legal.includes(JSON.stringify(move)));
    elegidas.add(JSON.stringify(move));
  }
  assert.ok(elegidas.size > 1);
});

test('la evaluacion es simetrica: valor para X = -valor para O (mismo estado)', () => {
  const s = stateFrom([[1, 2, 'X'], [2, 1, 'X'], [4, 5, 'O'], [6, 3, 'O', true]], 'X');
  assert.equal(evaluate(game, s, 'X'), -evaluate(game, s, 'O'));
});

test('la evaluacion premia tener mas material', () => {
  const masX = stateFrom([[1, 2, 'X'], [2, 1, 'X'], [6, 5, 'O']], 'X');
  assert.ok(evaluate(game, masX, 'X') > 0);
  assert.ok(evaluate(game, masX, 'O') < 0);
});
