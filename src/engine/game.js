// RESPONSABLE: A (Reglas)
// Estado inicial, aplicar jugada, terminales y utilidad.

import { emptyBoard, setPiece, getPiece, cloneBoard, inBounds, isDark, SIZE } from './board.js';
import { promotionRow, getLegalMoves } from './rules.js';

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

/** Limite de la regla de empate: plies seguidos sin captura ni promocion. */
export const DRAW_LIMIT = 40;

/**
 * La partida termina si:
 *  1. al jugador del turno no le quedan piezas o jugadas (pierde), o
 *  2. pasaron 40 plies sin captura ni promocion (empate).
 * Se revisa primero la derrota: la victoria tiene prioridad sobre el empate.
 */
export function isTerminal(state) {
  if (getLegalMoves(state).length === 0) return true;
  return state.noProgress >= DRAW_LIMIT;
}

/** Valor terminal desde la perspectiva de maxPlayer: +WIN_VALUE, -WIN_VALUE o 0 (empate). */
export function utility(state, maxPlayer) {
  if (!isTerminal(state)) throw new Error('utility solo se puede usar en estados terminales');
  if (getLegalMoves(state).length === 0) {
    const winner = state.turn === 'X' ? 'O' : 'X'; // pierde quien no puede mover
    return winner === maxPlayer ? WIN_VALUE : -WIN_VALUE;
  }
  return 0; // empate por limite de no progreso
}

/** Carga una posicion desde JSON (formato en docs/CONTRATO.md). Valida lo basico. */
export function stateFromJSON(obj) {
  if (obj.turn !== 'X' && obj.turn !== 'O') throw new Error('turn debe ser X u O');
  const board = emptyBoard();
  for (const { r, c, color, king = false } of obj.pieces ?? []) {
    if (!inBounds(r, c)) throw new Error(`casilla fuera del tablero: (${r},${c})`);
    if (!isDark(r, c)) throw new Error(`casilla no jugable: (${r},${c})`);
    if (color !== 'X' && color !== 'O') throw new Error(`color invalido en (${r},${c})`);
    if (getPiece(board, r, c) !== null) throw new Error(`casilla repetida: (${r},${c})`);
    setPiece(board, r, c, { color, king: Boolean(king) });
  }
  return { board, turn: obj.turn, noProgress: obj.noProgress ?? 0 };
}

/** Guarda el estado en formato JSON (piezas ordenadas por filas). */
export function stateToJSON(state) {
  const pieces = [];
  for (let r = 1; r <= SIZE; r++) {
    for (let c = 1; c <= SIZE; c++) {
      const p = getPiece(state.board, r, c);
      if (p) pieces.push({ r, c, color: p.color, king: p.king });
    }
  }
  return { turn: state.turn, noProgress: state.noProgress, pieces };
}
