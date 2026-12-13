# Contrato de datos (NO cambiar sin avisar a todo el equipo)

Este archivo es el acuerdo entre las 4 partes. Si alguien lo cambia, lo cambia por Pull Request y todos lo aprueban.

## Coordenadas
Siempre `[fila, columna]` con valores de **1 a 6** (como en el enunciado). Nadie usa indices 0 en sus funciones publicas.
El acceso al tablero se hace con `getPiece(board, r, c)` y `setPiece(...)` (en `board.js`), asi nadie depende de como se guarda por dentro.

## Pieza
`null` (casilla vacia) o `{ color: 'X' | 'O', king: boolean }`

## Estado
```js
{ board, turn: 'X' | 'O', noProgress: number }
```
`noProgress` = jugadas individuales (plies) seguidas sin captura ni promocion.

## Accion (jugada completa: paso simple o cadena entera)
```js
{ from: [r, c], path: [[r, c], ...], captured: [[r, c], ...] }
```
- `path` son las casillas de aterrizaje en orden (un paso simple tiene 1 elemento y `captured` vacio).

## Interfaz del juego (`src/engine/index.js` exporta un objeto `game`)
| Funcion | Devuelve |
|---|---|
| `initialState()` | estado inicial |
| `getLegalMoves(state)` | lista de acciones **en orden determinista** (captura obligatoria ya aplicada) |
| `applyMove(state, move)` | estado NUEVO (nunca modifica el original) |
| `getCurrentPlayer(state)` | `'X'` o `'O'` |
| `isTerminal(state)` | `true/false` (sin piezas, sin jugadas o empate por 40 plies) |
| `utility(state, maxPlayer)` | valor terminal desde la perspectiva de `maxPlayer`: +10000, -10000 o 0 |
| `stateFromJSON(obj)` / `stateToJSON(state)` | cargar y guardar posiciones |

## Agente (`src/agents/*.js`)
Todos exportan:
```js
chooseMove(game, state, options) -> { move, value, nodes, prunes, timeMs }
// options: { depth, seed, evaluate }
```
- Los agentes reciben `game` como parametro. No importan el motor directamente. Asi se pueden probar con un juego de juguete.
- `nodes`: cada llamada recursiva cuenta 1 (incluye terminales y cortes). `prunes`: solo alfa-beta (0 en los demas).
- MAX es siempre el jugador al que le toca en la raiz. Todos los valores se miden desde MAX.

## Posicion guardada (JSON)
```json
{
  "name": "tactica-captura-doble",
  "turn": "X",
  "noProgress": 0,
  "pieces": [ { "r": 3, "c": 2, "color": "X", "king": false } ],
  "expected": "texto libre con el resultado esperado"
}
```

## CSV de resultados
- Decisiones (`experiments/results/decisiones.csv`): `posicion,profundidad,agente,jugada,valor,nodos,podas,tiempo_ms`
- Partidas (`experiments/results/partidas.csv`): `agente,lado,semilla,resultado`
