// RESPONSABLE: A (Reglas)
// Generacion de jugadas: pasos, saltos, cadenas de captura, captura obligatoria global.
// PASO 2: solo pasos simples. Las capturas llegan en el paso 3.

import { SIZE, inBounds, getPiece } from './board.js';

/** X avanza hacia la fila 6 (+1). O avanza hacia la fila 1 (-1). */
export function forwardDir(color) {
  return color === 'X' ? 1 : -1;
}

/** Fila donde un peon de ese color se promociona. */
export function promotionRow(color) {
  return color === 'X' ? SIZE : 1;
}

/** Direcciones [dFila, dColumna] en las que se puede mover una pieza. Peon: solo hacia adelante. Dama: las 4. */
export function directionsFor(piece) {
  if (piece.king) return [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const f = forwardDir(piece.color);
  return [[f, -1], [f, 1]];
}

/**
 * Todas las acciones legales del jugador al que le toca, en ORDEN DETERMINISTA:
 * se recorren las piezas por filas (de arriba abajo, izquierda a derecha) y para cada una
 * las direcciones en orden fijo. Asi el orden queda igual en todas las ejecuciones.
 * @returns {Array<{from:number[], path:number[][], captured:number[][]}>}
 */
export function getLegalMoves(state) {
  const moves = [];
  for (let r = 1; r <= SIZE; r++) {
    for (let c = 1; c <= SIZE; c++) {
      const piece = getPiece(state.board, r, c);
      if (!piece || piece.color !== state.turn) continue;
      for (const [dr, dc] of directionsFor(piece)) {
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && getPiece(state.board, nr, nc) === null) {
          moves.push({ from: [r, c], path: [[nr, nc]], captured: [] });
        }
      }
    }
  }
  // TODO(A) paso 3: si existe alguna captura, devolver SOLO las capturas (captura obligatoria global).
  return moves;
}
