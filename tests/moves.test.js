import test from 'node:test';
import assert from 'node:assert/strict';
import { getPiece } from '../src/engine/board.js';
import { getLegalMoves } from '../src/engine/rules.js';
import { initialState, applyMove } from '../src/engine/game.js';
import { stateFrom } from './fixtures/helpers.js';

const destinos = (moves) => moves.map((m) => `${m.from}->${m.path[0]}`);

test('X tiene 5 jugadas al inicio, en orden determinista', () => {
  const moves = getLegalMoves(initialState());
  assert.deepEqual(destinos(moves), ['1,2->2,3', '1,4->2,3', '1,4->2,5', '1,6->2,5', '2,1->3,2']);
});

test('O tambien tiene 5 jugadas y avanza hacia la fila 1', () => {
  const s = { ...initialState(), turn: 'O' };
  const moves = getLegalMoves(s);
  assert.equal(moves.length, 5);
  for (const m of moves) assert.ok(m.path[0][0] < m.from[0], 'O debe subir de fila');
});

test('un peon no se sale del tablero ni pisa piezas', () => {
  // (3,2) esta ocupada, (3,0) no existe y el salto sobre (3,2) cae en (4,3), que tambien esta ocupada.
  const s = stateFrom([[2, 1, 'X'], [3, 2, 'O'], [4, 3, 'O']]);
  assert.deepEqual(destinos(getLegalMoves(s)), []);
});

test('una dama se mueve en las 4 diagonales', () => {
  const s = stateFrom([[3, 2, 'X', true]]);
  assert.equal(getLegalMoves(s).length, 4);
});

test('applyMove mueve la pieza, cambia el turno y suma al contador', () => {
  const s0 = initialState();
  const s1 = applyMove(s0, getLegalMoves(s0)[0]); // (1,2)->(2,3)
  assert.equal(getPiece(s1.board, 1, 2), null);
  assert.equal(getPiece(s1.board, 2, 3).color, 'X');
  assert.equal(s1.turn, 'O');
  assert.equal(s1.noProgress, 1);
});

test('applyMove NO modifica el estado original', () => {
  const s0 = initialState();
  applyMove(s0, getLegalMoves(s0)[0]);
  assert.notEqual(getPiece(s0.board, 1, 2), null);
  assert.equal(getPiece(s0.board, 2, 3), null);
  assert.equal(s0.turn, 'X');
  assert.equal(s0.noProgress, 0);
});

test('un peon que llega a la ultima fila se promociona y reinicia el contador', () => {
  const s = stateFrom([[5, 2, 'X']], 'X', 7);
  const s1 = applyMove(s, { from: [5, 2], path: [[6, 1]], captured: [] });
  assert.equal(getPiece(s1.board, 6, 1).king, true);
  assert.equal(s1.noProgress, 0);
});

test('O se promociona en la fila 1', () => {
  const s = stateFrom([[2, 3, 'O']], 'O');
  const s1 = applyMove(s, { from: [2, 3], path: [[1, 2]], captured: [] });
  assert.equal(getPiece(s1.board, 1, 2).king, true);
});

test('applyMove retira las piezas capturadas y reinicia el contador', () => {
  const s = stateFrom([[3, 2, 'X'], [4, 3, 'O']], 'X', 5);
  const s1 = applyMove(s, { from: [3, 2], path: [[5, 4]], captured: [[4, 3]] });
  assert.equal(getPiece(s1.board, 4, 3), null);
  assert.equal(getPiece(s1.board, 5, 4).color, 'X');
  assert.equal(s1.noProgress, 0);
});
