// RESPONSABLE: C (Web)
// La web solo importa del motor y de los agentes. No reimplementa reglas.
import { game } from '../src/engine/index.js';
import * as minimax from '../src/agents/minimax.js';
import * as alphabeta from '../src/agents/alphabeta.js';
import * as random from '../src/agents/random.js';

export const agents = { aleatorio: random, minimax, alfabeta: alphabeta };

console.log('UI lista (esqueleto). Motor:', Object.keys(game));
