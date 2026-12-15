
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

    // Obtener las piezas mediante la interfaz publica.
    const { pieces } = game.stateToJSON(state);

    for (const piece of pieces) {

        const material = piece.king ? 3 : 1;

        let advance = 0;

        if (!piece.king) {
            advance = piece.color === 'X'
                ? piece.r - 1
                : 6 - piece.r;
        }

        if (piece.color === maxPlayer) {
            maxMaterial += material;
            maxAdvance += advance;
        } else {
            minMaterial += material;
            minAdvance += advance;
        }
    }

    const maxMobility = game.getLegalMoves({
        ...state,
        turn: maxPlayer
    }).length;

    const minMobility = game.getLegalMoves({
        ...state,
        turn: minPlayer
    }).length;

    const material = maxMaterial - minMaterial;
    const mobility = maxMobility - minMobility;
    const advance = maxAdvance - minAdvance;

    return (
        WEIGHTS.material * material +
        WEIGHTS.mobility * mobility +
        WEIGHTS.advance * advance
    );
}
