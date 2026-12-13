// Punto de entrada del motor. Lo demas del proyecto solo importa de aqui.
import { getLegalMoves } from './rules.js';
import {
  initialState, applyMove, getCurrentPlayer, isTerminal, utility, stateFromJSON, stateToJSON,
} from './game.js';

export const game = {
  initialState,
  getLegalMoves,
  applyMove,
  getCurrentPlayer,
  isTerminal,
  utility,
  stateFromJSON,
  stateToJSON,
};

export default game;
