// RESPONSABLE: D
// Verifica las 4 posiciones oficiales de tests/positions/*.json contra el motor y los agentes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { game } from '../src/engine/index.js';
import { WIN_VALUE } from '../src/engine/game.js';
import * as minimax from '../src/agents/minimax.js';
import * as alphabeta from '../src/agents/alphabeta.js';
import * as random from '../src/agents/random.js';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'positions');
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();
const load = (name) => JSON.parse(fs.readFileSync(path.join(DIR, `${name}.json`), 'utf8'));
const stateOf = (name) => game.stateFromJSON(load(name));

test('existen exactamente las 4 posiciones oficiales', () => {
  assert.deepEqual(files, ['01-inicial.json', '02-tactica.json', '03-terminal.json', '04-limite.json']);
});

test('formato del contrato: name, turn, noProgress, pieces y expected', () => {
  for (const f of files) {
    const p = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    assert.equal(typeof p.name, 'string', f);
    assert.ok(['X', 'O'].includes(p.turn), f);
    assert.ok(Number.isInteger(p.noProgress) && p.noProgress >= 0, f);
    assert.ok(Array.isArray(p.pieces) && p.pieces.length > 0, f);
    assert.equal(typeof p.expected, 'string', f);
    assert.equal(f, `${p.name}.json`, 'el nombre del archivo debe coincidir con name');
  }
});

test('todas cargan con stateFromJSON y se guardan igual con stateToJSON (ida y vuelta)', () => {
  for (const f of files) {
    const p = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    const back = game.stateToJSON(game.stateFromJSON(p));
    assert.equal(back.turn, p.turn);
    assert.equal(back.noProgress, p.noProgress);
    const key = (a) => a.map((x) => `${x.r},${x.c},${x.color},${x.king}`).sort();
    assert.deepEqual(key(back.pieces), key(p.pieces));
  }
});

// ---------- 01 inicial ----------
test('01-inicial: es la posicion inicial del motor', () => {
  const s = stateOf('01-inicial');
  assert.deepEqual(game.stateToJSON(s), game.stateToJSON(game.initialState()));
  assert.equal(game.isTerminal(s), false);
  assert.equal(game.getLegalMoves(s).length, 5);
  assert.ok(game.getLegalMoves(s).every((m) => m.captured.length === 0), 'no hay capturas al inicio');
});

// ---------- 02 tactica ----------
test('02-tactica: hay captura obligatoria con dos opciones (1 y 2 piezas)', () => {
  const moves = game.getLegalMoves(stateOf('02-tactica'));
  assert.deepEqual(moves.map((m) => m.captured.length).sort(), [1, 2]);
});

test('02-tactica: minimax y alfa-beta eligen la cadena doble en todas las profundidades', () => {
  const s = stateOf('02-tactica');
  for (const agent of [minimax, alphabeta]) {
    for (let depth = 1; depth <= 4; depth++) {
      const { move } = agent.chooseMove(game, s, { depth });
      assert.equal(move.captured.length, 2, `depth ${depth}`);
      assert.deepEqual(move.path, [[3, 4], [5, 6]]);
    }
  }
});

// ---------- 03 terminal ----------
test('03-terminal: es terminal, pierde X y utility vale +/-10000', () => {
  const s = stateOf('03-terminal');
  assert.equal(game.isTerminal(s), true);
  assert.equal(game.getLegalMoves(s).length, 0);
  assert.equal(game.utility(s, 'O'), WIN_VALUE);
  assert.equal(game.utility(s, 'X'), -WIN_VALUE);
});

test('03-terminal: los agentes no inventan jugada y devuelven la utilidad', () => {
  const s = stateOf('03-terminal');
  for (const agent of [minimax, alphabeta]) {
    const r = agent.chooseMove(game, s, { depth: 3 });
    assert.equal(r.move, null);
    assert.equal(r.value, -WIN_VALUE); // desde X, que es quien tiene el turno
    assert.equal(r.nodes, 1);
  }
  assert.equal(random.chooseMove(game, s, { seed: 1 }).move, null);
});

// ---------- 04 limite ----------
test('04-limite: con 39 plies aun no es terminal, pero toda jugada llega a 40 y es empate', () => {
  const s = stateOf('04-limite');
  assert.equal(s.noProgress, 39);
  assert.equal(game.isTerminal(s), false);
  const moves = game.getLegalMoves(s);
  assert.ok(moves.length > 0 && moves.every((m) => m.captured.length === 0));
  for (const m of moves) {
    const next = game.applyMove(s, m);
    assert.equal(next.noProgress, 40);
    assert.equal(game.isTerminal(next), true);
    assert.equal(game.utility(next, 'X'), 0);
    assert.equal(game.utility(next, 'O'), 0);
  }
});

test('04-limite: los agentes valoran la posicion como empate (0)', () => {
  const s = stateOf('04-limite');
  for (const agent of [minimax, alphabeta]) {
    for (const depth of [1, 3]) assert.equal(agent.chooseMove(game, s, { depth }).value, 0);
  }
});

// ---------- todas ----------
test('todas las posiciones: los agentes devuelven una jugada legal (o null si es terminal)', () => {
  for (const f of files) {
    const s = game.stateFromJSON(JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')));
    const legal = game.getLegalMoves(s).map((m) => JSON.stringify(m));
    for (const agent of [minimax, alphabeta, random]) {
      const { move } = agent.chooseMove(game, s, { depth: 2, seed: 7 });
      if (game.isTerminal(s)) assert.equal(move, null, f);
      else assert.ok(legal.includes(JSON.stringify(move)), `${f}: jugada ilegal`);
    }
  }
});

test('todas las posiciones: alfa-beta = minimax en valor y jugada, con igual o menos nodos', () => {
  for (const f of files) {
    const s = game.stateFromJSON(JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')));
    for (let depth = 1; depth <= 4; depth++) {
      const a = minimax.chooseMove(game, s, { depth });
      const b = alphabeta.chooseMove(game, s, { depth });
      assert.equal(b.value, a.value, `${f} d${depth} valor`);
      assert.deepEqual(b.move, a.move, `${f} d${depth} jugada`);
      assert.ok(b.nodes <= a.nodes, `${f} d${depth} nodos`);
    }
  }
});
