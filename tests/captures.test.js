import test from 'node:test';
import assert from 'node:assert/strict';
import { getPiece } from '../src/engine/board.js';
import { getLegalMoves } from '../src/engine/rules.js';
import { applyMove } from '../src/engine/game.js';
import { stateFrom } from './fixtures/helpers.js';

test('captura obligatoria global: si alguien puede capturar, solo hay capturas', () => {
  // X(3,2) puede saltar a O(4,3). X(1,2) tendria pasos simples, pero no son legales.
  const s = stateFrom([[3, 2, 'X'], [1, 2, 'X'], [4, 3, 'O']]);
  const moves = getLegalMoves(s);
  assert.equal(moves.length, 1);
  assert.deepEqual(moves[0], { from: [3, 2], path: [[5, 4]], captured: [[4, 3]] });
});

test('cadena de captura: sigue saltando hasta agotar (no ofrece el salto parcial)', () => {
  const s = stateFrom([[1, 2, 'X'], [2, 3, 'O'], [4, 5, 'O']]);
  const moves = getLegalMoves(s);
  assert.equal(moves.length, 1);
  assert.deepEqual(moves[0].path, [[3, 4], [5, 6]]);
  assert.deepEqual(moves[0].captured, [[2, 3], [4, 5]]);
});

test('no se exige la cadena mas larga: se puede elegir cualquier cadena completa', () => {
  // Cadena de 2 saltos con X(1,2) y salto simple con X(2,1).
  const s = stateFrom([[1, 2, 'X'], [2, 3, 'O'], [4, 5, 'O'], [2, 1, 'X'], [3, 2, 'O']]);
  const longitudes = getLegalMoves(s).map((m) => m.captured.length).sort();
  assert.deepEqual(longitudes, [1, 2]);
});

test('una cadena puede bifurcarse: cada rama completa es una jugada distinta', () => {
  // Desde (3,4) se puede seguir sobre (4,3) o sobre (4,5).
  const s = stateFrom([[1, 2, 'X'], [2, 3, 'O'], [4, 3, 'O'], [4, 5, 'O']]);
  const caminos = getLegalMoves(s).map((m) => JSON.stringify(m.path));
  assert.equal(caminos.length, 2);
  assert.ok(caminos.includes('[[3,4],[5,2]]'));
  assert.ok(caminos.includes('[[3,4],[5,6]]'));
});

test('un peon NO captura hacia atras', () => {
  const s = stateFrom([[4, 3, 'X'], [3, 2, 'O']]);
  assert.ok(getLegalMoves(s).every((m) => m.captured.length === 0));
});

test('una dama SI captura hacia atras', () => {
  const s = stateFrom([[4, 3, 'X', true], [3, 2, 'O']]);
  const moves = getLegalMoves(s);
  assert.equal(moves.length, 1);
  assert.deepEqual(moves[0].captured, [[3, 2]]);
});

test('no se puede saltar si la casilla de atras esta ocupada', () => {
  const s = stateFrom([[3, 2, 'X'], [4, 3, 'O'], [5, 4, 'O']]);
  assert.ok(getLegalMoves(s).every((m) => m.captured.length === 0));
});

test('no se capturan piezas propias', () => {
  const s = stateFrom([[3, 2, 'X'], [4, 3, 'X']]);
  assert.ok(getLegalMoves(s).every((m) => m.captured.length === 0));
});

test('una cadena completa es UN solo turno: el turno cambia una vez y las capturadas desaparecen', () => {
  const s = stateFrom([[1, 2, 'X'], [2, 3, 'O'], [4, 5, 'O'], [6, 5, 'O']]);
  const [m] = getLegalMoves(s);
  const s1 = applyMove(s, m);
  assert.equal(s1.turn, 'O');
  assert.equal(getPiece(s1.board, 2, 3), null);
  assert.equal(getPiece(s1.board, 4, 5), null);
  assert.equal(getPiece(s1.board, 5, 6).color, 'X');
  assert.equal(s1.noProgress, 0);
});

test('un peon que termina su captura en la ultima fila se promociona al final', () => {
  const s = stateFrom([[4, 3, 'X'], [5, 4, 'O']]);
  const [m] = getLegalMoves(s);
  assert.deepEqual(m.path, [[6, 5]]);
  const s1 = applyMove(s, m);
  assert.equal(getPiece(s1.board, 6, 5).king, true);
});

test('O tambien promociona al capturar en la fila 1', () => {
  const s = stateFrom([[3, 4, 'O'], [2, 3, 'X']], 'O');
  const s1 = applyMove(s, getLegalMoves(s)[0]);
  assert.equal(getPiece(s1.board, 1, 2).king, true);
});

test('la casilla de origen queda libre durante la cadena: una dama puede dar la vuelta y volver a ella', () => {
  // Dama X en (3,2) captura 4 piezas en rombo y termina en la casilla donde empezo.
  // Hay dos cadenas completas: una por cada sentido de giro.
  const s = stateFrom([[3, 2, 'X', true], [4, 3, 'O'], [4, 5, 'O'], [2, 5, 'O'], [2, 3, 'O']]);
  const vueltas = getLegalMoves(s).filter((m) => m.captured.length === 4);
  assert.equal(vueltas.length, 2);
  for (const m of vueltas) assert.deepEqual(m.path[m.path.length - 1], [3, 2]);
});

test('getLegalMoves no modifica el estado', () => {
  const s = stateFrom([[1, 2, 'X'], [2, 3, 'O'], [4, 5, 'O']]);
  const antes = JSON.stringify(s);
  getLegalMoves(s);
  assert.equal(JSON.stringify(s), antes);
});
