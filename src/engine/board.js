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

/** @returns {Array} tablero vacio 6x6 (matriz de filas; por dentro usa indices 0, por fuera 1..6) */
export function emptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
}

/** @returns {null|{color:'X'|'O', king:boolean}} */
export function getPiece(board, r, c) {
  return board[r - 1][c - 1];
}

/** Modifica el tablero que recibe (usar solo sobre copias). */
export function setPiece(board, r, c, piece) {
  board[r - 1][c - 1] = piece;
}

/** Copia profunda del tablero (para no modificar el estado padre). */
export function cloneBoard(board) {
  return board.map((fila) => fila.map((p) => (p ? { ...p } : null)));
}

/** Dibuja el tablero en texto (x/o minuscula = peon, X/O mayuscula = dama, . = vacia jugable, espacio = no jugable). */
export function boardToString(board) {
  let out = '   1 2 3 4 5 6\n';
  for (let r = 1; r <= SIZE; r++) {
    let linea = `${r}  `;
    for (let c = 1; c <= SIZE; c++) {
      const p = getPiece(board, r, c);
      if (p) linea += (p.king ? p.color : p.color.toLowerCase()) + ' ';
      else linea += isDark(r, c) ? '. ' : '  ';
    }
    out += linea.trimEnd() + '\n';
  }
  return out;
}
