// RESPONSABLE: C (Web)
// Logica de la interfaz SIN tocar el DOM, para poder probarla en Node (tests/web.test.js).
// Solo usa el motor (src/engine) y los agentes (src/agents). No reimplementa ninguna regla.

import { game } from '../src/engine/index.js';
import * as random from '../src/agents/random.js';
import * as minimax from '../src/agents/minimax.js';
import * as alphabeta from '../src/agents/alphabeta.js';

export const AGENTS = { aleatorio: random, minimax, alfabeta: alphabeta };
export const AGENT_NAMES = { aleatorio: 'Aleatorio', minimax: 'Minimax', alfabeta: 'Alfa-beta' };

export const FULL_DEPTH = 1000;      // "busqueda completa": hasta el final de la partida
export const FALLBACK_DEPTH = 8;     // si la completa no es viable
export const FULL_SEARCH_BUDGET = 200000; // nodos maximos del arbol completo para permitirla

const other = (color) => (color === 'X' ? 'O' : 'X');
const same = (a, b) => Boolean(a && b && a[0] === b[0] && a[1] === b[1]);

export const sq = (s) => `(${s[0]},${s[1]})`;

/** "(1,2) -> (3,4) -> (5,6)  [captura 2]" */
export function describeMove(move) {
  if (!move) return '-';
  const ruta = [move.from, ...move.path].map(sq).join(' -> ');
  return move.captured.length > 0 ? `${ruta}  [captura ${move.captured.length}]` : ruta;
}

export function countPieces(state) {
  return game.stateToJSON(state).pieces.length;
}

/**
 * Cuenta los nodos del arbol COMPLETO (hasta posiciones terminales) con un tope.
 * Sirve para decidir si la busqueda completa es viable sin congelar la pagina.
 */
export function fullSearchViable(state, budget = FULL_SEARCH_BUDGET) {
  let nodes = 0;
  const LIMITE = new Error('limite');
  function visit(s) {
    nodes++;
    if (nodes > budget) throw LIMITE;
    if (game.isTerminal(s)) return;
    for (const m of game.getLegalMoves(s)) visit(game.applyMove(s, m));
  }
  try {
    visit(state);
    return { viable: true, nodes };
  } catch (e) {
    if (e === LIMITE) return { viable: false, nodes: budget };
    throw e;
  }
}

/** Convierte la eleccion del selector ('3', '8', 'full') en una profundidad real. */
export function resolveDepth(choice, state) {
  if (choice !== 'full') return { depth: Number(choice), note: null };
  const { viable } = fullSearchViable(state);
  if (viable) return { depth: FULL_DEPTH, note: null };
  return { depth: FALLBACK_DEPTH, note: `La busqueda completa no es viable en esta posicion; se uso profundidad ${FALLBACK_DEPTH}.` };
}

/** Un juego: estado actual + seleccion del humano + ultima decision de la IA. */
export class Match {
  constructor(humanColor = 'X') {
    this.humanColor = humanColor; // el humano juega con X (blancas) u O (negras)
    this.reset();
  }

  reset(state = game.initialState()) {
    this.state = state;
    this.clearSelection();
    this.lastMove = null;
    this.lastDecision = null;
  }

  clearSelection() {
    this.selected = null; // casilla [r, c] de la pieza elegida
    this.prefix = [];     // casillas de aterrizaje ya elegidas (para cadenas)
  }

  get turn() { return game.getCurrentPlayer(this.state); }
  isOver() { return game.isTerminal(this.state); }
  isHumanTurn() { return !this.isOver() && this.turn === this.humanColor; }

  /** null si sigue la partida; { type:'win', winner } o { type:'draw' } si termino. */
  result() {
    if (!this.isOver()) return null;
    if (game.getLegalMoves(this.state).length === 0) return { type: 'win', winner: other(this.turn) };
    return { type: 'draw' };
  }

  /** Casillas con una pieza que puede moverse (la captura obligatoria ya viene aplicada por el motor). */
  selectable() {
    const out = [];
    for (const m of game.getLegalMoves(this.state)) {
      if (!out.some((s) => same(s, m.from))) out.push(m.from);
    }
    return out;
  }

  /** Jugadas compatibles con lo que el humano ya eligio. */
  candidates() {
    if (!this.selected) return [];
    return game.getLegalMoves(this.state).filter(
      (m) => same(m.from, this.selected) && this.prefix.every((s, i) => same(s, m.path[i])),
    );
  }

  /** Siguientes casillas a resaltar. */
  targets() {
    const out = [];
    for (const m of this.candidates()) {
      const next = m.path[this.prefix.length];
      if (next && !out.some((s) => same(s, next))) out.push(next);
    }
    return out;
  }

  /** Clic del humano. Devuelve 'select' | 'step' | 'move' | 'deselect' | 'ignore'. */
  click(r, c) {
    if (!this.isHumanTurn()) return 'ignore';
    const clicked = [r, c];

    if (!this.selected) {
      if (this.selectable().some((s) => same(s, clicked))) {
        this.selected = clicked;
        return 'select';
      }
      return 'ignore';
    }

    if (this.targets().some((s) => same(s, clicked))) {
      this.prefix.push(clicked);
      const complete = this.candidates().find((m) => m.path.length === this.prefix.length);
      if (complete) {
        this.play(complete);
        return 'move';
      }
      return 'step'; // la cadena sigue: hay que elegir el siguiente salto
    }

    if (same(clicked, this.selected)) {
      this.clearSelection();
      return 'deselect';
    }
    if (this.prefix.length === 0 && this.selectable().some((s) => same(s, clicked))) {
      this.selected = clicked; // cambiar de pieza
      return 'select';
    }
    return 'ignore';
  }

  /** Aplica una jugada completa. */
  play(move) {
    this.state = game.applyMove(this.state, move);
    this.lastMove = move;
    this.clearSelection();
  }

  /** La IA elige y juega. Devuelve la decision (jugada, valor, nodos, podas, tiempo). */
  aiPlay({ agent, depthChoice = '4', seed = 1 }) {
    if (this.isOver()) return null;
    const impl = AGENTS[agent];
    const { depth, note } = agent === 'aleatorio' ? { depth: null, note: null } : resolveDepth(depthChoice, this.state);
    const player = this.turn;
    const res = impl.chooseMove(game, this.state, { depth, seed });
    this.lastDecision = { agent, player, depth, note, ...res };
    if (res.move) this.play(res.move);
    return this.lastDecision;
  }
}

/** Corre Minimax y alfa-beta sobre la MISMA posicion, sin jugar la partida. */
export function compareAgents(state, depthChoice = '4') {
  const { depth, note } = resolveDepth(depthChoice, state);
  const run = (name, impl) => ({ agent: name, ...impl.chooseMove(game, state, { depth }) });
  const mm = run('Minimax', minimax);
  const ab = run('Alfa-beta', alphabeta);
  return {
    depth,
    note,
    rows: [mm, ab],
    sameValue: mm.value === ab.value,
    sameMove: JSON.stringify(mm.move) === JSON.stringify(ab.move),
    reduction: mm.nodes > 0 ? 100 * (1 - ab.nodes / mm.nodes) : 0,
  };
}

/** Carga una posicion desde texto JSON (formato de docs/CONTRATO.md). Lanza Error si es invalida. */
export function loadPosition(text) {
  let obj;
  try {
    obj = JSON.parse(text);
  } catch {
    throw new Error('El texto no es un JSON valido.');
  }
  return game.stateFromJSON(obj);
}

const p = (r, c, color, king = false) => ({ r, c, color, king });

/** Casos de ejemplo para el selector (las posiciones oficiales de prueba las prepara el equipo en tests/positions). */
export const SAMPLE_CASES = [
  { name: 'Posicion inicial', json: null },
  { name: 'Captura obligatoria', json: { turn: 'X', pieces: [p(3, 2, 'X'), p(1, 2, 'X'), p(4, 3, 'O'), p(6, 5, 'O')] } },
  { name: 'Cadena de 2 saltos', json: { turn: 'X', pieces: [p(1, 2, 'X'), p(2, 3, 'O'), p(4, 5, 'O'), p(6, 1, 'O')] } },
  { name: 'Dama con captura en rombo', json: { turn: 'X', pieces: [p(3, 2, 'X', true), p(4, 3, 'O'), p(4, 5, 'O'), p(2, 5, 'O'), p(2, 3, 'O'), p(6, 1, 'O')] } },
  { name: 'Terminal: X sin jugadas', json: { turn: 'X', pieces: [p(6, 1, 'X'), p(3, 4, 'O')] } },
];

export function stateFromSample(sample) {
  return sample.json ? game.stateFromJSON(sample.json) : game.initialState();
}
