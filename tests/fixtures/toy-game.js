// Juego de juguete para probar los agentes SIN depender del motor de Damas.
// Nim simple: hay N fosforos, cada jugador quita 1, 2 o 3. Quien toma el ultimo GANA.
// Implementa la misma interfaz que el motor real (docs/CONTRATO.md).

export const toyGame = {
  initialState: (n = 10) => ({ stones: n, turn: 'X', noProgress: 0 }),
  getLegalMoves: (s) => [1, 2, 3].filter((k) => k <= s.stones).map((k) => ({ take: k })),
  applyMove: (s, m) => ({ stones: s.stones - m.take, turn: s.turn === 'X' ? 'O' : 'X', noProgress: 0 }),
  getCurrentPlayer: (s) => s.turn,
  isTerminal: (s) => s.stones === 0,
  // Si no quedan fosforos, gano quien tomo el ultimo, o sea el jugador que NO tiene el turno.
  utility: (s, maxPlayer) => (s.turn === maxPlayer ? -10000 : 10000),
};
