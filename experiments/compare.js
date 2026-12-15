// RESPONSABLE: D
// Minimax vs alfa-beta en las posiciones de tests/positions, mismas condiciones.
// Escribe experiments/results/decisiones.csv. Tiempo = mediana de 3 ejecuciones.
//
// Uso:  node experiments/compare.js [--maxdepth 8]
import { game, SEARCH_AGENTS, loadPositions, median, moveToString, writeCsv, argValue, isMain } from './lib.js';

const REPETITIONS = 3;
export const HEADER = ['posicion', 'profundidad', 'agente', 'jugada', 'valor', 'nodos', 'podas', 'tiempo_ms'];

/** Ejecuta el agente 3 veces con el mismo estado. Nodos/valor/jugada son deterministas; el tiempo no. */
function measure(agent, state, depth) {
  const runs = [];
  for (let i = 0; i < REPETITIONS; i++) runs.push(agent.chooseMove(game, state, { depth }));
  const first = runs[0];
  for (const r of runs) {
    if (r.nodes !== first.nodes || r.value !== first.value || moveToString(r.move) !== moveToString(first.move)) {
      throw new Error('El agente no es determinista: nodos/valor/jugada cambian entre ejecuciones');
    }
  }
  return { ...first, timeMs: median(runs.map((r) => r.timeMs)) };
}

export function runCompare({ maxDepth = 8, log = console.log } = {}) {
  const rows = [];
  const mismatches = [];
  for (const { name, state } of loadPositions()) {
    for (let depth = 1; depth <= maxDepth; depth++) {
      const out = {};
      for (const [agentName, agent] of Object.entries(SEARCH_AGENTS)) {
        out[agentName] = measure(agent, state, depth);
        const r = out[agentName];
        rows.push([name, depth, agentName, moveToString(r.move), r.value, r.nodes, r.prunes, r.timeMs.toFixed(3)]);
      }
      // Control de correccion: alfa-beta NO debe cambiar el resultado, solo ahorrar nodos.
      const same = out.minimax.value === out.alfabeta.value && moveToString(out.minimax.move) === moveToString(out.alfabeta.move);
      if (!same) mismatches.push(`${name} depth=${depth}`);
      log(
        `${name.padEnd(16)} d=${depth}  minimax=${String(out.minimax.nodes).padStart(6)} nodos  ` +
          `alfa-beta=${String(out.alfabeta.nodes).padStart(6)} nodos (${out.alfabeta.prunes} podas)  ${same ? 'OK' : 'DIFERENTE!'}`,
      );
    }
  }
  const file = writeCsv('decisiones.csv', HEADER, rows);
  log(`\nEscrito: ${file}`);
  if (mismatches.length) log(`ATENCION: alfa-beta difiere de minimax en: ${mismatches.join(', ')}`);
  return { rows, mismatches, file };
}

if (isMain(import.meta.url)) runCompare({ maxDepth: argValue('maxdepth', 8) });
