// RESPONSABLES: A (escribe el motor) y D (escribe los tests). Probar con posiciones armadas a mano.
// Las reglas de captura estan en captures.test.js, moves.test.js y terminal.test.js; aqui van
// las pruebas de la interaccion entre jugada, turno, contador de no progreso y estados.
import test from 'node:test';
import assert from 'node:assert/strict';

import { game } from '../src/engine/index.js';
import { getPiece } from '../src/engine/board.js';
import { stateFrom } from './fixtures/helpers.js';

test('captura obligatoria global: si hay captura, no se ofrecen pasos simples', () => {
  const s = stateFrom([[3, 2, 'X'], [1, 2, 'X'], [4, 3, 'O']]);
  assert.ok(game.getLegalMoves(s).every((m) => m.captured.length > 0));
});

test('cadena de captura hasta agotar: no se ofrece el salto parcial', () => {
  const s = stateFrom([[1, 2, 'X'], [2, 3, 'O'], [4, 5, 'O']]);
  const moves = game.getLegalMoves(s);
  assert.equal(moves.length, 1);
  assert.equal(moves[0].captured.length, 2);
});

test('no se cambia de turno a mitad de cadena: una cadena de 2 saltos cambia el turno UNA vez', () => {
  const s = stateFrom([[1, 2, 'X'], [2, 3, 'O'], [4, 5, 'O'], [6, 1, 'O']]);
  const [m] = game.getLegalMoves(s);
  assert.equal(m.path.length, 2);
  assert.equal(game.applyMove(s, m).turn, 'O');
});

test('promocion al terminar el turno (peon que llega a la ultima fila queda dama)', () => {
  const s = stateFrom([[5, 4, 'X'], [1, 2, 'O']]);
  const m = game.getLegalMoves(s).find((x) => x.path[0][0] === 6);
  assert.equal(getPiece(game.applyMove(s, m).board, m.path[0][0], m.path[0][1]).king, true);
});

test('ausencia de acciones: pierde quien no puede mover', () => {
  const s = stateFrom([[6, 1, 'X'], [3, 4, 'O']], 'X');
  assert.deepEqual(game.getLegalMoves(s), []);
  assert.equal(game.isTerminal(s), true);
});

test('contador de no progreso: suma 1 con un paso simple', () => {
  const s = stateFrom([[1, 2, 'X'], [6, 5, 'O']], 'X', 5);
  assert.equal(game.applyMove(s, game.getLegalMoves(s)[0]).noProgress, 6);
});

test('contador de no progreso: se reinicia con una captura', () => {
  const s = stateFrom([[3, 2, 'X'], [4, 3, 'O'], [6, 1, 'O']], 'X', 25);
  assert.equal(game.applyMove(s, game.getLegalMoves(s)[0]).noProgress, 0);
});

test('contador de no progreso: se reinicia con una promocion sin captura', () => {
  const s = stateFrom([[5, 2, 'X'], [1, 4, 'O']], 'X', 25);
  const m = game.getLegalMoves(s).find((x) => x.path[0][0] === 6);
  assert.equal(game.applyMove(s, m).noProgress, 0);
});

test('empate a los 40 plies; la victoria tiene prioridad', () => {
  const empate = stateFrom([[1, 2, 'X'], [6, 5, 'O']], 'X', 40);
  assert.equal(game.utility(empate, 'X'), 0);
  const victoria = stateFrom([[6, 1, 'X'], [3, 4, 'O']], 'X', 40);
  assert.equal(game.utility(victoria, 'O'), 10000);
});

test('applyMove no modifica el estado original', () => {
  const s = stateFrom([[1, 2, 'X'], [2, 3, 'O'], [4, 5, 'O']]);
  const antes = JSON.stringify(s);
  game.applyMove(s, game.getLegalMoves(s)[0]);
  assert.equal(JSON.stringify(s), antes);
});

test('getLegalMoves es determinista: dos llamadas dan la misma lista en el mismo orden', () => {
  const s = game.initialState();
  assert.deepEqual(game.getLegalMoves(s), game.getLegalMoves(s));
});
