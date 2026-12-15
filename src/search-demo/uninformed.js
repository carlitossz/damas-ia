// RESPONSABLE: D
// Busquedas NO informadas (BFS / DFS / DLS / IDDFS) sobre el arbol de jugadas de las Damas.
//
// Idea: el "grafo de busqueda" es el arbol de juego. Cada nodo es un estado; sus hijos son
// los estados que resultan de aplicar cada jugada legal (game.getLegalMoves + game.applyMove).
// Estas busquedas NO modelan al adversario ni usan evaluacion: solo recorren el arbol.
// Sirven para contar nodos por nivel y compararlos con Minimax (que visita los mismos nodos).
//
// Convencion de conteo (igual que Minimax/alfa-beta, ver docs/CONTRATO.md):
//  - cada nodo visitado cuenta 1, incluida la raiz y los nodos terminales;
//  - un nodo terminal o uno en el limite de profundidad NO se expande.
//
// Todas las funciones reciben `game` (la interfaz del contrato), asi tambien funcionan
// con el juego de juguete de tests/fixtures/toy-game.js.
//
// Valor devuelto por todas:
//  {
//    nodesPerLevel: [1, 5, 31, ...],  // nodos visitados en profundidad 0, 1, 2, ...
//    nodes: 37,                       // total visitados
//    maxDepth: 2,                     // profundidad maxima alcanzada
//    found: false,                    // true si se uso `goal` y se encontro
//    solution: null | [move, ...],    // jugadas desde la raiz hasta el estado meta
//    solutionDepth: null | number,
//    order: [...]                     // (solo si options.trace) orden de visita: lista de {depth, move}
//  }
//
// options.goal(state) -> boolean   (opcional) detiene la busqueda al encontrar un estado meta.
// options.trace = true             (opcional) guarda el orden de visita para explicarlo en clase.

function newResult() {
  return { nodesPerLevel: [], nodes: 0, maxDepth: 0, found: false, solution: null, solutionDepth: null };
}

/** Registra la visita de un nodo a profundidad `depth`. */
function visit(result, depth) {
  result.nodes++;
  result.nodesPerLevel[depth] = (result.nodesPerLevel[depth] ?? 0) + 1;
  if (depth > result.maxDepth) result.maxDepth = depth;
}

function checkLimit(limit) {
  if (!Number.isInteger(limit) || limit < 0) {
    throw new Error('El limite de profundidad debe ser un entero no negativo');
  }
}

/** Hijos de un estado: [{ move, state }, ...] en el orden determinista del motor. */
function children(game, state) {
  if (game.isTerminal(state)) return [];
  return game.getLegalMoves(state).map((move) => ({ move, state: game.applyMove(state, move) }));
}

/**
 * DLS - Depth-Limited Search (busqueda en profundidad con limite). Version recursiva.
 * Baja por una rama hasta `limit` o hasta un terminal, y luego retrocede (backtracking).
 * Memoria: O(limite). Si el limite es menor que la profundidad de la meta, no la encuentra.
 */
export function dls(game, state, limit, options = {}) {
  checkLimit(limit);
  const { goal = null, trace = false } = options;
  const result = newResult();
  if (trace) result.order = [];

  // Devuelve true si encontro la meta (para cortar el resto de la busqueda).
  function recurse(node, depth, path) {
    visit(result, depth);
    if (trace) result.order.push({ depth, move: path[path.length - 1] ?? null });
    if (goal && goal(node)) {
      result.found = true;
      result.solution = [...path];
      result.solutionDepth = depth;
      return true;
    }
    if (depth === limit) return false; // limite alcanzado: no se expande
    for (const child of children(game, node)) {
      path.push(child.move);
      const hit = recurse(child.state, depth + 1, path);
      path.pop();
      if (hit) return true;
    }
    return false;
  }

  recurse(state, 0, []);
  return result;
}

/**
 * DFS - Depth-First Search. Igual que DLS pero con una pila EXPLICITA (iterativa) y,
 * por defecto, sin limite. Si no se da `limit` explora hasta los terminales: en Damas
 * siempre termina porque la regla de los 40 plies sin progreso acota la partida.
 */
export function dfs(game, state, limit = Infinity, options = {}) {
  if (limit !== Infinity) checkLimit(limit);
  const { goal = null, trace = false } = options;
  const result = newResult();
  if (trace) result.order = [];

  const stack = [{ state, depth: 0, path: [] }];
  while (stack.length > 0) {
    const { state: node, depth, path } = stack.pop(); // LIFO: el ultimo en entrar es el primero en salir
    visit(result, depth);
    if (trace) result.order.push({ depth, move: path[path.length - 1] ?? null });
    if (goal && goal(node)) {
      result.found = true;
      result.solution = path;
      result.solutionDepth = depth;
      return result;
    }
    if (depth === limit) continue;
    // Se apilan al reves para que el primer hijo (orden del motor) salga primero, igual que en DLS.
    const kids = children(game, node);
    for (let i = kids.length - 1; i >= 0; i--) {
      stack.push({ state: kids[i].state, depth: depth + 1, path: [...path, kids[i].move] });
    }
  }
  return result;
}

/**
 * BFS - Breadth-First Search (busqueda en anchura). Cola FIFO: recorre nivel por nivel.
 * Con `limit` se detiene al llegar a esa profundidad. Encuentra la meta mas SUPERFICIAL.
 * Memoria: O(b^limite) (guarda toda la frontera).
 */
export function bfs(game, state, limit, options = {}) {
  checkLimit(limit);
  const { goal = null, trace = false } = options;
  const result = newResult();
  if (trace) result.order = [];

  const queue = [{ state, depth: 0, path: [] }];
  let head = 0; // indice de lectura: evita el costo O(n) de queue.shift()
  while (head < queue.length) {
    const { state: node, depth, path } = queue[head++]; // FIFO: el primero en entrar es el primero en salir
    visit(result, depth);
    if (trace) result.order.push({ depth, move: path[path.length - 1] ?? null });
    if (goal && goal(node)) {
      result.found = true;
      result.solution = path;
      result.solutionDepth = depth;
      return result;
    }
    if (depth === limit) continue;
    for (const child of children(game, node)) {
      queue.push({ state: child.state, depth: depth + 1, path: [...path, child.move] });
    }
  }
  return result;
}

/**
 * IDDFS - Iterative Deepening DFS. Repite DLS con limite 0, 1, 2, ... hasta `maxLimit`.
 * Combina la memoria de DFS con la optimalidad (en profundidad) de BFS.
 * Devuelve el resultado del ultimo DLS y `nodesTotal` (suma de todas las repeticiones).
 */
export function iddfs(game, state, maxLimit, options = {}) {
  checkLimit(maxLimit);
  let nodesTotal = 0;
  let last = null;
  for (let limit = 0; limit <= maxLimit; limit++) {
    last = dls(game, state, limit, options);
    nodesTotal += last.nodes;
    if (last.found) break;
  }
  return { ...last, nodesTotal };
}
