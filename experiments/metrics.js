// RESPONSABLE: D
// Metricas por posicion: evaluacion ANTES y DESPUES de la jugada elegida y longitud de cadena.
// Escribe experiments/results/evaluacion.csv.
//
// Uso:  node experiments/metrics.js [--d1 4] [--d2 6]
//
// Columnas:
//  eval_antes        evaluate() del estado de la raiz, desde la perspectiva de quien mueve (MAX)
//  eval_despues      evaluate() del estado tras aplicar la jugada elegida (misma perspectiva)
//  delta             eval_despues - eval_antes (cuanto cambia la evaluacion estatica con esa jugada)
//  valor_busqueda    valor que devolvio la busqueda a esa profundidad (mira mas plies que eval_despues)
//  saltos            piezas capturadas por la jugada elegida (0 = paso simple; 2+ = cadena)
//  cadena_max_legal  cadena mas larga entre TODAS las jugadas legales de la posicion
import { game, SEARCH_AGENTS, evaluate, loadPositions, moveToString, writeCsv, argValue, isMain } from './lib.js';

export const HEADER = ['posicion', 'profundidad', 'agente', 'jugada', 'saltos', 'cadena_max_legal', 'eval_antes', 'eval_despues', 'delta', 'valor_busqueda'];

export function runMetrics({ depths = [argValue('d1', 4), argValue('d2', 6)], log = console.log } = {}) {
  const rows = [];
  for (const { name, state } of loadPositions()) {
    if (game.isTerminal(state)) continue; // en un terminal no hay jugada que evaluar
    const mover = game.getCurrentPlayer(state);
    const before = evaluate(game, state, mover);
    const maxChain = Math.max(...game.getLegalMoves(state).map((m) => m.captured.length));
    for (const depth of depths) {
      for (const [agentName, agent] of Object.entries(SEARCH_AGENTS)) {
        const r = agent.chooseMove(game, state, { depth });
        const after = evaluate(game, game.applyMove(state, r.move), mover);
        rows.push([name, depth, agentName, moveToString(r.move), r.move.captured.length, maxChain, before, after, after - before, r.value]);
        log(`${name.padEnd(14)} d=${depth} ${agentName.padEnd(8)} jugada=${moveToString(r.move).padEnd(12)} saltos=${r.move.captured.length} eval ${before} -> ${after}  (busqueda=${r.value})`);
      }
    }
  }
  const file = writeCsv('evaluacion.csv', HEADER, rows);
  log(`Escrito: ${file}`);
  return { rows, file };
}

if (isMain(import.meta.url)) runMetrics();
