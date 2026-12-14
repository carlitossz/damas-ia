// RESPONSABLE: A (Reglas)
// Generacion de jugadas: pasos, saltos, cadenas de captura, captura obligatoria global.
//
// DECISION DEL EQUIPO: las piezas capturadas se retiran AL INSTANTE (en cuanto se salta sobre ellas),
// y la casilla de origen de la pieza que se mueve queda libre durante toda la cadena.

import { SIZE, inBounds, getPiece, setPiece, cloneBoard } from './board.js';

/** X avanza hacia la fila 6 (+1). O avanza hacia la fila 1 (-1). */
export function forwardDir(color) {
  return color === 'X' ? 1 : -1;
}

/** Fila donde un peon de ese color se promociona. */
export function promotionRow(color) {
  return color === 'X' ? SIZE : 1;
}

/** Direcciones [dFila, dColumna] en las que se mueve o captura una pieza. Peon: solo hacia adelante. Dama: las 4. */
export function directionsFor(piece) {
  if (piece.king) return [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const f = forwardDir(piece.color);
  return [[f, -1], [f, 1]];
}

/** Saltos posibles desde (r, c): hay una pieza rival pegada y la casilla de atras esta vacia. */
function jumpsFrom(board, piece, r, c) {
  const jumps = [];
  for (const [dr, dc] of directionsFor(piece)) {
    const overR = r + dr;
    const overC = c + dc;
    const landR = r + 2 * dr;
    const landC = c + 2 * dc;
    if (!inBounds(landR, landC)) continue;
    const over = getPiece(board, overR, overC);
    if (over && over.color !== piece.color && getPiece(board, landR, landC) === null) {
      jumps.push({ over: [overR, overC], land: [landR, landC] });
    }
  }
  return jumps;
}

/**
 * Todas las cadenas de captura COMPLETAS de la pieza que esta en `from`.
 * Una cadena sigue saltando hasta que ya no puede (no se exige la mas larga entre cadenas distintas).
 * Se trabaja sobre una copia del tablero: el original no se toca.
 */
function chainsFrom(board, piece, from) {
  const work = cloneBoard(board);
  setPiece(work, from[0], from[1], null); // la pieza "se levanta": su casilla de origen queda libre
  const chains = [];

  function walk(r, c, path, captured) {
    const jumps = jumpsFrom(work, piece, r, c);
    if (jumps.length === 0) {
      if (captured.length > 0) chains.push({ from: [...from], path: [...path], captured: [...captured] });
      return;
    }
    for (const { over, land } of jumps) {
      const removed = getPiece(work, over[0], over[1]);
      setPiece(work, over[0], over[1], null); // captura al instante
      path.push(land);
      captured.push(over);
      walk(land[0], land[1], path, captured);
      path.pop();
      captured.pop();
      setPiece(work, over[0], over[1], removed); // deshacer para probar otra rama
    }
  }

  walk(from[0], from[1], [], []);
  return chains;
}

/**
 * Todas las acciones legales del jugador al que le toca, en ORDEN DETERMINISTA:
 * piezas por filas (arriba a abajo, izquierda a derecha) y direcciones en orden fijo.
 * CAPTURA OBLIGATORIA GLOBAL: si alguna pieza puede capturar, solo se devuelven capturas.
 * @returns {Array<{from:number[], path:number[][], captured:number[][]}>}
 */
export function getLegalMoves(state) {
  const steps = [];
  const captures = [];
  for (let r = 1; r <= SIZE; r++) {
    for (let c = 1; c <= SIZE; c++) {
      const piece = getPiece(state.board, r, c);
      if (!piece || piece.color !== state.turn) continue;

      captures.push(...chainsFrom(state.board, piece, [r, c]));

      for (const [dr, dc] of directionsFor(piece)) {
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && getPiece(state.board, nr, nc) === null) {
          steps.push({ from: [r, c], path: [[nr, nc]], captured: [] });
        }
      }
    }
  }
  return captures.length > 0 ? captures : steps;
}
