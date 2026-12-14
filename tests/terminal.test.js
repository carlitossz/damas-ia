import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, isTerminal, utility, stateFromJSON, stateToJSON, WIN_VALUE } from '../src/engine/game.js';
import { stateFrom } from './fixtures/helpers.js';

test('el estado inicial no es terminal', () => {
  assert.equal(isTerminal(initialState()), false);
});

test('pierde quien no tiene jugadas en su turno', () => {
  // X en la ultima fila no puede avanzar y es su turno.
  const s = stateFrom([[6, 1, 'X'], [3, 4, 'O']], 'X');
  assert.equal(isTerminal(s), true);
  assert.equal(utility(s, 'O'), WIN_VALUE);
  assert.equal(utility(s, 'X'), -WIN_VALUE);
});

test('pierde quien se queda sin piezas', () => {
  const s = stateFrom([[3, 4, 'O']], 'X');
  assert.equal(isTerminal(s), true);
  assert.equal(utility(s, 'O'), WIN_VALUE);
});

test('empate al llegar a 40 plies sin captura ni promocion', () => {
  const s = stateFrom([[1, 2, 'X'], [6, 5, 'O']], 'X', 40);
  assert.equal(isTerminal(s), true);
  assert.equal(utility(s, 'X'), 0);
  assert.equal(utility(s, 'O'), 0);
});

test('con 39 plies todavia no es empate', () => {
  assert.equal(isTerminal(stateFrom([[1, 2, 'X'], [6, 5, 'O']], 'X', 39)), false);
});

test('la victoria tiene prioridad sobre el empate', () => {
  const s = stateFrom([[6, 1, 'X'], [3, 4, 'O']], 'X', 40);
  assert.equal(utility(s, 'O'), WIN_VALUE);
});

test('utility falla si el estado no es terminal', () => {
  assert.throws(() => utility(initialState(), 'X'));
});

test('JSON: guardar y cargar da el mismo estado', () => {
  const s = stateFrom([[1, 2, 'X'], [4, 5, 'O', true]], 'O', 7);
  const json = stateToJSON(s);
  assert.deepEqual(stateToJSON(stateFromJSON(json)), json);
  assert.equal(json.turn, 'O');
  assert.equal(json.noProgress, 7);
});

test('JSON: rechaza casillas no jugables y repetidas', () => {
  assert.throws(() => stateFromJSON({ turn: 'X', pieces: [{ r: 1, c: 1, color: 'X' }] }));
  assert.throws(() => stateFromJSON({ turn: 'X', pieces: [{ r: 1, c: 2, color: 'X' }, { r: 1, c: 2, color: 'O' }] }));
  assert.throws(() => stateFromJSON({ turn: 'Z', pieces: [] }));
});
