// RESPONSABLE: D
// Ejecuta TODOS los experimentos de una vez y deja los CSV en experiments/results/.
//   decisiones.csv        Minimax vs alfa-beta en las 4 posiciones (profundidades 1..maxdepth)
//   partidas.csv          10 partidas por agente contra el aleatorio (5 como X, 5 como O)
//   partidas_detalle.csv  plies, nodos y tiempo (mediana de 3) de cada partida
//   cadenas.csv           metrica de cadenas de captura por jugador y partida
//   evaluacion.csv        evaluacion antes/despues de la jugada elegida (profundidades 4 y 6)
//
// Uso:  node experiments/run_experiments.js [--depth 3] [--maxdepth 8]
import { runCompare } from './compare.js';
import { runTournament } from './tournament.js';
import { runMetrics } from './metrics.js';
import { argValue } from './lib.js';

const depth = argValue('depth', 3);
const maxDepth = argValue('maxdepth', 8);

console.log('=== 1/3  Minimax vs alfa-beta (posiciones de prueba) ===');
runCompare({ maxDepth });
console.log('\n=== 2/3  Torneo contra el aleatorio ===');
runTournament({ depth });
console.log('\n=== 3/3  Evaluacion antes/despues y cadenas en las posiciones ===');
runMetrics();
console.log('\nListo. Revisa experiments/results/');
