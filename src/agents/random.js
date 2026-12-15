
import { makeRng } from './prng.js';

// Agente aleatorio con semilla reproducible.
export function chooseMove(game, state, options = {}) {

    const startTime = performance.now();

    const seed = options.seed ?? 42;
    const maxPlayer = game.getCurrentPlayer(state);

    // Comprobar si la partida ha terminado.
    if (game.isTerminal(state)) {
        return {
            move: null,
            value: game.utility(state, maxPlayer),
            nodes: 1,
            prunes: 0,
            timeMs: performance.now() - startTime
        };
    }

    // Obtener todas las jugadas legales.
    const moves = game.getLegalMoves(state);

    // Crear el generador pseudoaleatorio.
    const rng = makeRng(seed);

    // Seleccionar una jugada uniformemente.
    const index = Math.floor(rng() * moves.length);
    const move = moves[index];

    // Devolver la jugada y sus metricas.
    return {
        move: move,
        value: null,
        nodes: 1,
        prunes: 0,
        timeMs: performance.now() - startTime
    };
}
