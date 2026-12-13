// RESPONSABLE: A (Reglas)
// Estado inicial, aplicar jugada, terminales y utilidad.

import { emptyBoard, setPiece } from './board.js';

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
  // TODO(A): mover, retirar capturadas, promover al FINAL, actualizar noProgress, cambiar turno.
  throw new Error('TODO(A): applyMove');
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
