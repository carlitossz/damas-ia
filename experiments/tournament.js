// RESPONSABLE: D
// 10 partidas por agente de busqueda contra el aleatorio (5 por lado), semillas registradas.
// Escribe experiments/results/partidas.csv (formato del contrato), partidas_detalle.csv y cadenas.csv
// (metrica de cadenas: cuantas capturas, cuantas cadenas de 2+ saltos y la cadena mas larga por jugador).
//
// Uso:  node experiments/tournament.js [--depth 3]
//
// Reproducibilidad: el aleatorio usa la semilla `semilla + numero_de_jugada` en cada turno
// (random.js crea un generador nuevo en cada llamada, asi que hay que variarla). Cada partida
// se juega 3 veces: el resultado y los nodos deben coincidir; del tiempo se toma la mediana.
import { game, SEARCH_AGENTS, random, median, writeCsv, argValue, isMain } from './lib.js';

const GAMES_PER_SIDE = 5;
const REPETITIONS = 3;
const MAX_PLIES = 500; // red de seguridad; la regla de 40 plies sin progreso termina antes
export const HEADER = ['agente', 'lado', 'semilla', 'resultado'];
export const CHAIN_HEADER = ['agente', 'lado', 'semilla', 'jugador', 'jugadas_captura', 'cadenas_2mas', 'saltos_totales', 'cadena_maxima'];
export const DETAIL_HEADER = ['agente', 'lado', 'semilla', 'profundidad', 'resultado', 'plies', 'nodos_totales', 'nodos_por_jugada', 'tiempo_busqueda_ms'];

/** Juega UNA partida: el agente de busqueda (searchSide) contra el aleatorio. */
export function playGame(searchAgent, searchSide, seed, depth) {
  let state = game.initialState();
  let ply = 0;
  let nodes = 0;
  let searchMoves = 0;
  let searchTime = 0;
  // Metrica de cadenas por jugador: captured.length = numero de saltos de la jugada.
  const chains = {
    search: { captureMoves: 0, chains2plus: 0, jumps: 0, maxChain: 0 },
    random: { captureMoves: 0, chains2plus: 0, jumps: 0, maxChain: 0 },
  };

  while (!game.isTerminal(state) && ply < MAX_PLIES) {
    let move;
    const isSearch = game.getCurrentPlayer(state) === searchSide;
    if (isSearch) {
      const r = searchAgent.chooseMove(game, state, { depth });
      move = r.move;
      nodes += r.nodes;
      searchTime += r.timeMs;
      searchMoves++;
    } else {
      move = random.chooseMove(game, state, { seed: seed + ply }).move;
    }
    const jumps = move.captured.length;
    const c = chains[isSearch ? 'search' : 'random'];
    if (jumps > 0) c.captureMoves++;
    if (jumps >= 2) c.chains2plus++;
    c.jumps += jumps;
    c.maxChain = Math.max(c.maxChain, jumps);
    state = game.applyMove(state, move);
    ply++;
  }

  let result = 'limite';
  if (game.isTerminal(state)) {
    const u = game.utility(state, searchSide);
    result = u > 0 ? 'victoria' : u < 0 ? 'derrota' : 'empate';
  }
  return { result, plies: ply, nodes, searchMoves, searchTime, chains };
}

export function runTournament({ depth = 3, log = console.log } = {}) {
  const rows = [];
  const detail = [];
  const chainRows = [];
  const summary = {};

  for (const [agentName, agent] of Object.entries(SEARCH_AGENTS)) {
    summary[agentName] = { victoria: 0, derrota: 0, empate: 0, limite: 0 };
    for (const side of ['X', 'O']) {
      for (let seed = 1; seed <= GAMES_PER_SIDE; seed++) {
        const runs = [];
        for (let i = 0; i < REPETITIONS; i++) runs.push(playGame(agent, side, seed, depth));
        const g = runs[0];
        for (const r of runs) {
          if (r.result !== g.result || r.nodes !== g.nodes || r.plies !== g.plies) {
            throw new Error(`Partida no reproducible: ${agentName} ${side} semilla ${seed}`);
          }
        }
        const time = median(runs.map((r) => r.searchTime));
        summary[agentName][g.result]++;
        for (const who of ['search', 'random']) {
          const c = g.chains[who];
          chainRows.push([agentName, side, seed, who === 'search' ? agentName : 'aleatorio', c.captureMoves, c.chains2plus, c.jumps, c.maxChain]);
        }
        rows.push([agentName, side, seed, g.result]);
        detail.push([agentName, side, seed, depth, g.result, g.plies, g.nodes, Math.round(g.nodes / g.searchMoves), time.toFixed(3)]);
        log(`${agentName.padEnd(9)} lado=${side} semilla=${seed} -> ${g.result.padEnd(8)} plies=${String(g.plies).padStart(3)} nodos=${g.nodes}`);
      }
    }
  }
  const file = writeCsv('partidas.csv', HEADER, rows);
  const fileDetail = writeCsv('partidas_detalle.csv', DETAIL_HEADER, detail);
  const fileChains = writeCsv('cadenas.csv', CHAIN_HEADER, chainRows);
  log(`\nResumen (profundidad ${depth}):`);
  for (const [a, s] of Object.entries(summary)) log(`  ${a}: ${s.victoria} victorias, ${s.empate} empates, ${s.derrota} derrotas, ${s.limite} sin terminar`);
  log(`Escrito: ${file}\nEscrito: ${fileDetail}\nEscrito: ${fileChains}`);
  return { rows, detail, chainRows, summary, file, fileDetail, fileChains };
}

if (isMain(import.meta.url)) runTournament({ depth: argValue('depth', 3) });
