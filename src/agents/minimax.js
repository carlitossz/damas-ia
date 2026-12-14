
import { evaluate } from './evaluate.js';

// Busqueda recursiva Minimax.
function minimax(game, state, depth, maxPlayer, stats, evalFn) {

    stats.nodes++;

    // Primero comprobar si la partida termino.
    if (game.isTerminal(state)) {
        return game.utility(state, maxPlayer);
    }

    // Si alcanzamos el limite, evaluar la posicion.
    if (depth === 0) {
        return evalFn(game, state, maxPlayer);
    }

    const moves = game.getLegalMoves(state);

    const currentPlayer = game.getCurrentPlayer(state);

    // Turno de MAX.
    if (currentPlayer === maxPlayer) {

        let bestValue = -Infinity;

        for (const move of moves) {

            const nextState = game.applyMove(state, move);

            const value = minimax(
                game,
                nextState,
                depth - 1,
                maxPlayer,
                stats,
                evalFn
            );

            bestValue = Math.max(bestValue, value);
        }

        return bestValue;
    }

    // Turno de MIN.
    let bestValue = Infinity;

    for (const move of moves) {

        const nextState = game.applyMove(state, move);

        const value = minimax(
            game,
            nextState,
            depth - 1,
            maxPlayer,
            stats,
            evalFn
        );

        bestValue = Math.min(bestValue, value);
    }

    return bestValue;
}


// Funcion publica del agente.
export function chooseMove(game, state, options = {}) {

    const startTime = performance.now();

    const depth = options.depth ?? 3;

    const evalFn = options.evaluate ?? evaluate;

    const maxPlayer = game.getCurrentPlayer(state);

    // Validar la profundidad solicitada.
    if (!Number.isInteger(depth) || depth < 0) {
        throw new Error('La profundidad debe ser un entero no negativo');
    }

    // Contar tambien el nodo raiz.
    const stats = { nodes: 1 };

    let bestMove = null;
    let bestValue = -Infinity;

    if (game.isTerminal(state)) {

        bestValue = game.utility(state, maxPlayer);

    } else if (depth === 0) {

        bestValue = evalFn(game, state, maxPlayer);

    } else {

        const moves = game.getLegalMoves(state);

        for (const move of moves) {

            const nextState = game.applyMove(state, move);

            const value = minimax(
                game,
                nextState,
                depth - 1,
                maxPlayer,
                stats,
                evalFn
            );

            // Desempate determinista:
            // conservar la primera mejor jugada.
            if (value > bestValue) {
                bestValue = value;
                bestMove = move;
            }
        }
    }

    return {
        move: bestMove,
        value: bestValue,
        nodes: stats.nodes,
        prunes: 0,
        timeMs: performance.now() - startTime
    };
}
