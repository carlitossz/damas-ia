import test from 'node:test';
import assert from 'node:assert/strict';
import { isDark, getPiece, cloneBoard, setPiece, boardToString } from '../src/engine/board.js';
import { initialState } from '../src/engine/game.js';

test('las casillas oscuras son las de fila+columna impar', () => {
  assert.equal(isDark(1, 2), true);
  assert.equal(isDark(1, 1), false);
  assert.equal(isDark(6, 5), true);
});

test('el estado inicial tiene las piezas del enunciado y empieza X', () => {
  const s = initialState();
  assert.equal(s.turn, 'X');
  assert.equal(s.noProgress, 0);
  for (const [r, c] of [[1, 2], [1, 4], [1, 6], [2, 1]]) assert.equal(getPiece(s.board, r, c)?.color, 'X');
  for (const [r, c] of [[6, 1], [6, 3], [6, 5], [5, 6]]) assert.equal(getPiece(s.board, r, c)?.color, 'O');
  assert.equal(getPiece(s.board, 3, 2), null);
});

test('todas las piezas iniciales estan en casillas oscuras y son peones', () => {
  const s = initialState();
  let total = 0;
  for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) {
    const p = getPiece(s.board, r, c);
    if (p) { total++; assert.equal(isDark(r, c), true); assert.equal(p.king, false); }
  }
  assert.equal(total, 8);
});

test('cloneBoard no comparte piezas con el original', () => {
  const s = initialState();
  const copia = cloneBoard(s.board);
  setPiece(copia, 1, 2, null);
  copia[0][3].king = true;
  assert.notEqual(getPiece(s.board, 1, 2), null);
  assert.equal(getPiece(s.board, 1, 4).king, false);
});

test('boardToString dibuja el tablero', () => {
  console.log(boardToString(initialState().board));
});
