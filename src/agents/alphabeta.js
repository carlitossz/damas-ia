
import { evaluate } from './evaluate.js';

// Busqueda Minimax optimizada con poda alfa-beta.
function alphabeta(
    game,
    state,
    depth,
    alpha,
    beta,
    maxPlayer,
    stats,
    evalFn
) {

    stats.nodes++;

    // Comprobar terminal antes del limite.
    if (game.isTerminal(state)) {
        return game.utility(state, maxPlayer);
    }

    // Evaluar si alcanzamos la profundidad maxima.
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

            const value = alphabeta(
                game,
                nextState,
                depth - 1,
                alpha,
                beta,
                maxPlayer,
                stats,
                evalFn
            );

            bestValue = Math.max(bestValue, value);

            alpha = Math.max(alpha, bestValue);

            // Corte alfa-beta.
            if (beta <= alpha) {
                stats.prunes++;
                break;
            }
        }

        return bestValue;
    }

    // Turno de MIN.
    let bestValue = Infinity;

    for (const move of moves) {

        const nextState = game.applyMove(state, move);

        const value = alphabeta(
            game,
            nextState,
            depth - 1,
            alpha,
            beta,
            maxPlayer,
            stats,
            evalFn
        );

        bestValue = Math.min(bestValue, value);

        beta = Math.min(beta, bestValue);

        // Corte alfa-beta.
        if (beta <= alpha) {
            stats.prunes++;
            break;
        }
    }

    return bestValue;
}


// Funcion publica del agente.
export function chooseMove(game, state, options = {}) {

    const startTime = performance.now();

    const depth = options.depth ?? 3;
    const evalFn = options.evaluate ?? evaluate;
    const maxPlayer = game.getCurrentPlayer(state);

    // Validar profundidad.
    if (!Number.isInteger(depth) || depth < 0) {
        throw new Error(
            'La profundidad debe ser un entero no negativo'
        );
    }

    // Contar el nodo raiz.
    const stats = {
        nodes: 1,
        prunes: 0
    };

    let alpha = -Infinity;
    const beta = Infinity;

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

            const value = alphabeta(
                game,
                nextState,
                depth - 1,
                alpha,
                beta,
                maxPlayer,
                stats,
                evalFn
            );

            // Conservar la primera mejor jugada.
            if (value > bestValue) {
                bestValue = value;
                bestMove = move;
            }

            // Compartir alpha entre las jugadas de la raiz.
            alpha = Math.max(alpha, bestValue);
        }
    }

    return {
        move: bestMove,
        value: bestValue,
        nodes: stats.nodes,
        prunes: stats.prunes,
        timeMs: performance.now() - startTime
    };
}
