
// Evaluacion heuristica desde la perspectiva fija de MAX.

export const WEIGHTS = {
    material: 10,
    mobility: 1,
    advance: 0.5
};

export function evaluate(game, state, maxPlayer) {

    const minPlayer = maxPlayer === 'X' ? 'O' : 'X';

    let maxMaterial = 0;
    let minMaterial = 0;

    let maxAdvance = 0;
    let minAdvance = 0;

    // Recorrer todas las casillas del tablero.
    for (let r = 0; r < state.board.length; r++) {

        for (let c = 0; c < state.board[r].length; c++) {

            const piece = state.board[r][c];

            if (piece === null) continue;

            // Una dama vale tres veces un peon.
            const material = piece.king ? 3 : 1;

            // Calcular el avance de los peones.
            let advance = 0;

            if (!piece.king) {
                advance = piece.color === 'X'
                    ? r
                    : state.board.length - 1 - r;
            }

            if (piece.color === maxPlayer) {
                maxMaterial += material;
                maxAdvance += advance;
            } else {
                minMaterial += material;
                minAdvance += advance;
            }
        }
    }

    // Consultar la movilidad de ambos jugadores.
    const maxMobility = game.getLegalMoves({
        ...state,
        turn: maxPlayer
    }).length;

    const minMobility = game.getLegalMoves({
        ...state,
        turn: minPlayer
    }).length;

    // Diferencias desde la perspectiva de MAX.
    const material = maxMaterial - minMaterial;
    const mobility = maxMobility - minMobility;
    const advance = maxAdvance - minAdvance;

    return (
        WEIGHTS.material * material +
        WEIGHTS.mobility * mobility +
        WEIGHTS.advance * advance
    );
}
