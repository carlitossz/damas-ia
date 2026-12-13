// RESPONSABLE: A (Reglas)
// Estado inicial, aplicar jugada, terminales y utilidad.

import { emptyBoard, setPiece, getPiece, cloneBoard, SIZE } from './board.js';
import { promotionRow } from './rules.js';

export const WIN_VALUE = 10000;

export function initialState() {
  const board = emptyBoard();
  for (const [r, c] of [[1, 2], [1, 4], [1, 6], [2, 1]]) setPiece(board, r, c, { color: 'X', king: false });
  for (const [r, c] of [[6, 1], [6, 3], [6, 5], [5, 6]]) setPiece(board, r, c, { color: 'O', king: false });
  return { board, turn: 'X', noProgress: 0 };
}

export function getCurrentPlayer(state) {
  return state.turn;
}

/** Devuelve un estado NUEVO. Nunca modifica `state`. */
export function applyMove(state, move) {
  const board = cloneBoard(state.board);
  const [fromR, fromC] = move.from;
  const [toR, toC] = move.path[move.path.length - 1];

  // 1. Levantar la pieza y quitar las capturadas.
  const piece = getPiece(board, fromR, fromC);
  setPiece(board, fromR, fromC, null);
  for (const [r, c] of move.captured) setPiece(board, r, c, null);

  // 2. Promocion: solo AL FINAL de la jugada completa.
  const promoted = !piece.king && toR === promotionRow(piece.color);
  setPiece(board, toR, toC, { color: piece.color, king: piece.king || promoted });

  // 3. Contador de no progreso: se reinicia con captura o promocion, si no suma 1.
  const progress = move.captured.length > 0 || promoted;
  return {
    board,
    turn: state.turn === 'X' ? 'O' : 'X',
    noProgress: progress ? 0 : state.noProgress + 1,
  };
}

export function isTerminal(state) {
  // TODO(A): sin piezas, sin jugadas, o noProgress >= 40 (la victoria tiene prioridad).
  throw new Error('TODO(A): isTerminal');
}

/** Valor terminal desde la perspectiva de maxPlayer: +WIN_VALUE, -WIN_VALUE o 0. */
export function utility(state, maxPlayer) {
  // TODO(A)
  throw new Error('TODO(A): utility');
}

export function stateFromJSON(obj) {
  // TODO(A): ver formato en docs/CONTRATO.md
  throw new Error('TODO(A): stateFromJSON');
}

export function stateToJSON(state) {
  // TODO(A)
  throw new Error('TODO(A): stateToJSON');
}
