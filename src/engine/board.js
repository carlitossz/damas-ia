// RESPONSABLE: A (Reglas)
// Utilidades del tablero. Coordenadas publicas: [fila, columna] de 1 a 6 (ver docs/CONTRATO.md).

export const SIZE = 6;

/** Casilla jugable (oscura) si fila + columna es impar. */
export function isDark(r, c) {
  return (r + c) % 2 === 1;
}

export function inBounds(r, c) {
  return r >= 1 && r <= SIZE && c >= 1 && c <= SIZE;
}

/** @returns {Array} tablero vacio 6x6 */
export function emptyBoard() {
  // TODO(A)
  throw new Error('TODO(A): emptyBoard');
}

/** @returns {null|{color:'X'|'O', king:boolean}} */
export function getPiece(board, r, c) {
  // TODO(A)
  throw new Error('TODO(A): getPiece');
}

/** Modifica el tablero que recibe (usar solo sobre copias). */
export function setPiece(board, r, c, piece) {
  // TODO(A)
  throw new Error('TODO(A): setPiece');
}

/** Copia profunda del tablero (para no modificar el estado padre). */
export function cloneBoard(board) {
  // TODO(A)
  throw new Error('TODO(A): cloneBoard');
}
