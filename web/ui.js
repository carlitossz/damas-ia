// RESPONSABLE: C (Web) -> Alejandro en rama feat/web
// Se mantiene "X" y "O" en el estado interno, mostrando solo colores (Blancas/Negras) y rol (Usuario/IA).

export const agents = {
  aleatorio: null,
  minimax: null,
  alfabeta: null
};

const mockState = {
  turn: "X",
  noProgress: 0,
  playerRoles: {
    X: "Blancas (Usuario)",
    O: "Negras (IA)"
  },
  board: [
    [null, { player: "X", king: false }, null, { player: "X", king: false }, null, { player: "X", king: false }],
    [{ player: "X", king: false }, null, null, null, null, null],
    [null, null, null, null, null, null],
    [null, null, null, null, null, null],
    [null, null, null, null, null, { player: "O", king: false }],
    [{ player: "O", king: false }, null, { player: "O", king: false }, null, { player: "O", king: false }, null]
  ]
};

function formatTurnLabel(state) {
  return state.playerRoles?.[state.turn] || (state.turn === "X" ? "Blancas" : "Negras");
}

export function renderMockBoard(state, containerId = "app") {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `
    <div class="hud">
      <span><strong>Turno:</strong> <span id="turn-val">${formatTurnLabel(state)}</span></span>
      <span><strong>Sin progreso:</strong> <span id="noprogress-val">${state.noProgress}</span> / 40</span>
    </div>
    <div id="board-6x6" class="board-6x6" role="grid" aria-label="Tablero 6 por 6"></div>
  `;

  const boardEl = document.getElementById("board-6x6");

  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      const row = r + 1;
      const col = c + 1;
      const isDark = (row + col) % 2 === 1;

      const cell = document.createElement("div");
      cell.className = `cell ${isDark ? "dark" : "light"}`;
      cell.dataset.row = row;
      cell.dataset.col = col;

      const coord = document.createElement("span");
      coord.className = "coord";
      coord.textContent = `${row},${col}`;
      cell.appendChild(coord);

      const piece = state.board[r][c];
      if (piece) {
        const sideLabel = state.playerRoles?.[piece.player] || (piece.player === "X" ? "Blancas" : "Negras");
        const token = document.createElement("div");
        token.className = `piece ${piece.player}${piece.king ? " king" : ""}`;
        token.title = `${sideLabel}${piece.king ? " · Dama" : ""}`;
        token.setAttribute("aria-label", `${sideLabel}${piece.king ? " Dama" : ""}`);
        token.textContent = piece.king ? "★" : "";
        cell.appendChild(token);
      }

      boardEl.appendChild(cell);
    }
  }
}

renderMockBoard(mockState);