// Pruebas de la logica de la web (web/controller.js). No necesitan navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../src/engine/index.js';
import {
  Match, compareAgents, loadPosition, fullSearchViable, resolveDepth, SAMPLE_CASES, stateFromSample,
} from '../web/controller.js';
import { stateFrom } from './fixtures/helpers.js';

test('el humano mueve con dos clics y luego le toca a la IA', () => {
  const m = new Match('X');
  assert.equal(m.click(1, 2), 'select');
  assert.deepEqual(m.targets(), [[2, 3]]);
  assert.equal(m.click(2, 3), 'move');
  assert.equal(m.turn, 'O');
  assert.equal(m.state.noProgress, 1);
});

test('un clic en una pieza sin jugadas o en una casilla vacia se ignora', () => {
  const m = new Match('X');
  assert.equal(m.click(3, 4), 'ignore');
  assert.equal(m.click(6, 1), 'ignore'); // pieza rival
});

test('se puede deseleccionar y cambiar de pieza', () => {
  const m = new Match('X');
  m.click(1, 4);
  assert.equal(m.click(1, 2), 'select');
  assert.equal(m.click(1, 2), 'deselect');
  assert.equal(m.selected, null);
});

test('con captura obligatoria solo se pueden elegir las piezas que capturan', () => {
  const m = new Match('X');
  m.reset(stateFrom([[3, 2, 'X'], [1, 2, 'X'], [4, 3, 'O'], [6, 5, 'O']]));
  assert.deepEqual(m.selectable(), [[3, 2]]);
  assert.equal(m.click(1, 2), 'ignore');
});

test('una cadena se juega paso a paso y es un solo turno', () => {
  const m = new Match('X');
  m.reset(stateFrom([[1, 2, 'X'], [2, 3, 'O'], [4, 5, 'O'], [6, 1, 'O']]));
  assert.equal(m.click(1, 2), 'select');
  assert.equal(m.click(3, 4), 'step');
  assert.deepEqual(m.targets(), [[5, 6]]);
  assert.equal(m.click(5, 6), 'move');
  assert.equal(m.turn, 'O');
});

test('el humano no puede mover cuando es el turno de la IA', () => {
  const m = new Match('O');
  assert.equal(m.isHumanTurn(), false);
  assert.equal(m.click(1, 2), 'ignore');
});

test('la IA juega una jugada legal con cada agente', () => {
  for (const agent of ['aleatorio', 'minimax', 'alfabeta']) {
    const m = new Match('O');
    const legales = JSON.stringify(game.getLegalMoves(m.state));
    const d = m.aiPlay({ agent, depthChoice: '3', seed: 7 });
    assert.ok(legales.includes(JSON.stringify(d.move)), agent);
    assert.equal(m.turn, 'O');
    assert.ok(d.nodes >= 1);
  }
});

test('el resultado se calcula bien: victoria y empate', () => {
  const m = new Match('X');
  m.reset(stateFrom([[6, 1, 'X'], [3, 4, 'O']], 'X'));
  assert.deepEqual(m.result(), { type: 'win', winner: 'O' });
  m.reset(stateFrom([[1, 2, 'X'], [6, 5, 'O']], 'X', 40));
  assert.deepEqual(m.result(), { type: 'draw' });
});

test('comparar: Minimax y alfa-beta dan el mismo valor y jugada, y alfa-beta visita menos nodos', () => {
  const cmp = compareAgents(game.initialState(), '5');
  assert.equal(cmp.sameValue, true);
  assert.equal(cmp.sameMove, true);
  assert.ok(cmp.rows[1].nodes < cmp.rows[0].nodes);
  assert.ok(cmp.reduction > 0);
});

test('la busqueda completa solo se permite si el arbol es pequeno', () => {
  assert.equal(fullSearchViable(game.initialState()).viable, false);
  const chica = stateFrom([[4, 3, 'X'], [5, 4, 'O']]);
  assert.equal(fullSearchViable(chica).viable, true);
  assert.equal(resolveDepth('full', game.initialState()).depth, 8);
  assert.equal(resolveDepth('full', chica).depth, 1000);
  assert.equal(resolveDepth('4', chica).depth, 4);
});

test('cargar posiciones desde JSON: valida y rechaza texto invalido', () => {
  const s = loadPosition('{"turn":"O","noProgress":3,"pieces":[{"r":1,"c":2,"color":"X"}]}');
  assert.equal(s.turn, 'O');
  assert.equal(s.noProgress, 3);
  assert.throws(() => loadPosition('esto no es json'));
  assert.throws(() => loadPosition('{"turn":"X","pieces":[{"r":1,"c":1,"color":"X"}]}'));
});

test('todos los casos de ejemplo son posiciones validas', () => {
  for (const sample of SAMPLE_CASES) assert.doesNotThrow(() => stateFromSample(sample), sample.name);
});
