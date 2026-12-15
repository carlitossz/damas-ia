// RESPONSABLE: D
// BFS / DFS / DLS / IDDFS sobre el arbol de jugadas, comparados con Minimax.
import test from 'node:test';
import assert from 'node:assert/strict';

import { game } from '../src/engine/index.js';
import * as minimax from '../src/agents/minimax.js';
import { bfs, dfs, dls, iddfs } from '../src/search-demo/uninformed.js';
import { toyGame } from './fixtures/toy-game.js';
import { stateFrom } from './fixtures/helpers.js';

const start = game.initialState();

test('nodos por nivel en la posicion inicial: 1, 5, 25 (profundidad 2)', () => {
  const r = bfs(game, start, 2);
  assert.deepEqual(r.nodesPerLevel, [1, 5, 25]);
  assert.equal(r.nodes, 31);
  assert.equal(r.maxDepth, 2);
});

test('BFS, DFS y DLS visitan exactamente los mismos nodos por nivel (sin meta)', () => {
  for (const limit of [0, 1, 2, 3]) {
    const a = bfs(game, start, limit);
    const b = dls(game, start, limit);
    const c = dfs(game, start, limit);
    assert.deepEqual(b.nodesPerLevel, a.nodesPerLevel, `dls limit ${limit}`);
    assert.deepEqual(c.nodesPerLevel, a.nodesPerLevel, `dfs limit ${limit}`);
    assert.equal(a.nodes, b.nodes);
  }
});

test('el total de nodos de DLS coincide con los nodos de Minimax a la misma profundidad', () => {
  for (const depth of [1, 2, 3, 4]) {
    assert.equal(dls(game, start, depth).nodes, minimax.chooseMove(game, start, { depth }).nodes, `depth ${depth}`);
  }
});

test('DLS con limite 0 solo visita la raiz', () => {
  assert.deepEqual(dls(game, start, 0).nodesPerLevel, [1]);
});

test('un estado terminal no se expande', () => {
  const terminal = stateFrom([[6, 1, 'X'], [3, 4, 'O']], 'X');
  assert.deepEqual(bfs(game, terminal, 5).nodesPerLevel, [1]);
  assert.equal(dfs(game, terminal).nodes, 1);
});

test('limite invalido lanza error', () => {
  assert.throws(() => bfs(game, start, -1));
  assert.throws(() => dls(game, start, 1.5));
});

test('el orden de visita: BFS es por niveles y DFS baja primero por la primera rama', () => {
  const b = bfs(game, start, 2, { trace: true }).order.map((n) => n.depth);
  assert.deepEqual(b, [...b].sort((x, y) => x - y)); // profundidades no decrecientes
  const d = dls(game, start, 2, { trace: true }).order.map((n) => n.depth);
  assert.deepEqual(d.slice(0, 3), [0, 1, 2]); // raiz -> hijo -> nieto antes de ver el 2do hijo
});

test('con meta: BFS encuentra la meta mas superficial; DLS con limite corto no la alcanza', () => {
  // Meta: que el rival (O) haya perdido una pieza. En la tactica X captura de inmediato (prof. 1).
  const tactica = stateFrom([[1, 2, 'X'], [2, 1, 'X'], [2, 3, 'O'], [3, 2, 'O'], [4, 5, 'O']]);
  const contar = (s) => s.board.flat().filter((p) => p && p.color === 'O').length;
  const goal = (s) => contar(s) < 3;
  const r = bfs(game, tactica, 3, { goal });
  assert.equal(r.found, true);
  assert.equal(r.solutionDepth, 1);
  assert.equal(r.solution.length, 1);
  assert.equal(dls(game, tactica, 0, { goal }).found, false);
});

test('IDDFS encuentra la meta a la misma profundidad que BFS y cuenta las repeticiones', () => {
  const tactica = stateFrom([[1, 2, 'X'], [2, 1, 'X'], [2, 3, 'O'], [3, 2, 'O'], [4, 5, 'O']]);
  const goal = (s) => s.board.flat().filter((p) => p && p.color === 'O').length < 3;
  const a = bfs(game, tactica, 3, { goal });
  const b = iddfs(game, tactica, 3, { goal });
  assert.equal(b.found, true);
  assert.equal(b.solutionDepth, a.solutionDepth);
  assert.ok(b.nodesTotal >= b.nodes);
});

test('funciona tambien con el juego de juguete (Nim): 3 hijos por nodo hasta quedarse sin fosforos', () => {
  const s = toyGame.initialState(10);
  assert.deepEqual(bfs(toyGame, s, 3).nodesPerLevel, [1, 3, 9, 27]);
});

test('el estado original no se modifica durante la busqueda', () => {
  const antes = JSON.stringify(start);
  bfs(game, start, 3);
  dfs(game, start, 3);
  assert.equal(JSON.stringify(start), antes);
});
