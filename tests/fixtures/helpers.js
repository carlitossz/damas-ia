// Ayudas para armar posiciones a mano en los tests.
import { emptyBoard, setPiece } from '../../src/engine/board.js';

/**
 * stateFrom([ [fila, col, 'X'], [fila, col, 'O', true] ], 'X')
 * El cuarto valor (true) indica dama.
 */
export function stateFrom(piezas, turn = 'X', noProgress = 0) {
  const board = emptyBoard();
  for (const [r, c, color, king = false] of piezas) setPiece(board, r, c, { color, king });
  return { board, turn, noProgress };
}
