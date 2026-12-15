// RESPONSABLE: D
// Pruebas de las utilidades y de una partida de los experimentos (sin escribir archivos en results/).
import test from 'node:test';
import assert from 'node:assert/strict';

import { median, toCsv, moveToString } from '../experiments/lib.js';
import { playGame } from '../experiments/tournament.js';
import { SEARCH_AGENTS } from '../experiments/lib.js';

test('median: cantidad impar y par', () => {
  assert.equal(median([5, 1, 3]), 3);
  assert.equal(median([4, 1, 3, 2]), 2.5);
});

test('toCsv: encabezado, filas y comillas para valores con coma', () => {
  const csv = toCsv(['a', 'b'], [[1, 'x,y'], [2, 'ok']]);
  assert.equal(csv, 'a,b\n1,"x,y"\n2,ok\n');
});

test('moveToString: formato fila,col>fila,col', () => {
  assert.equal(moveToString({ from: [1, 2], path: [[3, 4], [5, 6]], captured: [] }), '1,2>3,4>5,6');
  assert.equal(moveToString(null), '');
});

test('una partida contra el aleatorio termina y es reproducible con la misma semilla', () => {
  const a = playGame(SEARCH_AGENTS.alfabeta, 'X', 1, 2);
  const b = playGame(SEARCH_AGENTS.alfabeta, 'X', 1, 2);
  assert.ok(['victoria', 'derrota', 'empate'].includes(a.result));
  assert.equal(a.result, b.result);
  assert.equal(a.plies, b.plies);
  assert.equal(a.nodes, b.nodes);
});

test('alfa-beta usa igual o menos nodos que minimax en una partida completa', () => {
  const mm = playGame(SEARCH_AGENTS.minimax, 'O', 2, 3);
  const ab = playGame(SEARCH_AGENTS.alfabeta, 'O', 2, 3);
  assert.equal(ab.result, mm.result);
  assert.ok(ab.nodes <= mm.nodes);
});

test('metrica de cadenas: cuenta saltos y cadenas de 2+ por jugador', () => {
  const g = playGame(SEARCH_AGENTS.alfabeta, 'X', 1, 3);
  for (const who of ['search', 'random']) {
    const c = g.chains[who];
    assert.ok(c.chains2plus <= c.captureMoves, 'una cadena es una jugada de captura');
    assert.ok(c.jumps >= c.captureMoves, 'cada captura salta al menos una pieza');
    assert.ok(c.maxChain >= (c.captureMoves ? 1 : 0));
    if (c.chains2plus > 0) assert.ok(c.maxChain >= 2);
  }
});

test('evaluacion antes/despues: la tactica gana material al capturar y no toca los archivos de results', async () => {
  const { game } = await import('../src/engine/index.js');
  const { evaluate } = await import('../src/agents/evaluate.js');
  const { stateFrom } = await import('./fixtures/helpers.js');
  const s = stateFrom([[1, 2, 'X'], [2, 1, 'X'], [2, 3, 'O'], [3, 2, 'O'], [4, 5, 'O']], 'X');
  const move = SEARCH_AGENTS.minimax.chooseMove(game, s, { depth: 2 }).move;
  assert.equal(move.captured.length, 2);
  assert.ok(evaluate(game, game.applyMove(s, move), 'X') > evaluate(game, s, 'X'));
});
