# Game AI Challenge - Damas reducidas (Equipo 07)

Universidad Nacional Experimental del Tachira - Introduccion a la IA

**Web:** https://carlitossz.github.io/damas-ia/

## Integrantes y roles
| Integrante | Rol |
|---|---|
| Carlos | A - Reglas (`src/engine`) |
| Kimberly Zapata | B - Agentes (`src/agents`) |
| Alejandro | C - Web (`web/`, `index.html`) |
| David | D - Pruebas y docs (`tests/`, `experiments/`, `src/search-demo/`, `README.md`, `AI_LOG.md`) |

## Como instalar y ejecutar
Requisitos: Node.js 18 o superior.
```
npm test                              # corre las pruebas (104)
npm start                             # abre la web en local (http://localhost:3000/web/)
npm run compare                       # Minimax vs alfa-beta en las 4 posiciones de prueba
npm run tournament                    # 10 partidas por agente contra el aleatorio
node experiments/run_experiments.js   # compare + tournament de una vez
node experiments/run_experiments.js --depth 4 --maxdepth 6   # otras profundidades
node experiments/metrics.js --d1 3 --d2 5                    # evaluacion antes/despues con otras profundidades
```
Los CSV se escriben en `experiments/results/`.

## Reglas de la variante y decisiones tomadas
Tablero 6x6, 4 peones por bando (X arriba, avanza hacia la fila 6; O abajo, hacia la fila 1). Casillas jugables: fila + columna impar. Coordenadas siempre `[fila, columna]` de 1 a 6.
- **Captura obligatoria global:** si alguna pieza puede capturar, solo son legales las capturas.
- **Cadena completa = una sola jugada:** se sigue saltando hasta no poder; el turno cambia una sola vez. No se exige la cadena mas larga entre cadenas distintas.
- **Retiro de capturadas inmediato** y la casilla de origen queda libre durante la cadena (una dama puede volver a ella).
- **Peon** mueve y captura solo hacia adelante; **dama** en las 4 diagonales. Promocion solo al *final* de la jugada.
- **Fin de partida:** pierde quien no tiene piezas o jugadas en su turno (la victoria tiene prioridad); **empate** tras 40 plies seguidos sin captura ni promocion (`noProgress`).
- **Profundidad en plies:** profundidad 3 = tres jugadas individuales (X, O, X), no tres turnos completos.

## Agentes y evaluacion
- **Aleatorio:** elige una jugada legal con un generador Mulberry32 con semilla (reproducible; prohibido `Math.random()`).
- **Minimax:** busqueda recursiva a profundidad fija; MAX es siempre quien mueve en la raiz.
- **Alfa-beta:** el mismo resultado que Minimax, pero corta las ramas que no pueden cambiar la decision.
- **Evaluacion** (`src/agents/evaluate.js`): `10 * material + 1 * movilidad + 0.5 * avance` (diferencia MAX - MIN; dama vale 3, peon 1). Los estados terminales valen +10000 / -10000 / 0.

## Pruebas automatizadas
`npm test` ejecuta `node --test` sobre `tests/` (104 pruebas, 0 pendientes):

| Archivo | Que verifica |
|---|---|
| `board.test.js`, `moves.test.js`, `captures.test.js`, `terminal.test.js`, `rules.test.js` | Tablero, pasos, capturas (obligatoria, cadenas, bifurcaciones, damas), promocion, contador de no progreso, terminales y utilidad |
| `agents.test.js` | Minimax/alfa-beta en el juego de juguete (Nim), igualdad de valor y jugada, ahorro de nodos, aleatorio reproducible, evaluacion simetrica |
| `positions.test.js` | Las 4 posiciones JSON contra el motor y los agentes |
| `search-demo.test.js` | BFS/DFS/DLS/IDDFS: nodos por nivel y coincidencia con Minimax |
| `experiments.test.js` | Utilidades de los experimentos y partidas reproducibles |
| `web.test.js`, `smoke.test.js` | Interfaz y carga de modulos |

## Posiciones de prueba
Las 4 posiciones estan en `tests/positions/*.json` (formato de `docs/CONTRATO.md`) y se verifican en `tests/positions.test.js`.

| # | Archivo | Que prueba | Resultado esperado | Resultado observado |
|---|---|---|---|---|
| 1 | `01-inicial.json` | Posicion inicial oficial, mueve X, sin capturas | 5 jugadas legales; alfa-beta = Minimax en valor y jugada | Se cumple a profundidades 1 a 5 (valor 2.5, 0, 0.5, 0, 1.5) |
| 2 | `02-tactica.json` | Captura obligatoria con dos opciones: salto simple de (2,1) o cadena doble de (1,2) a (5,6) | Los agentes eligen la cadena doble (2 piezas) | Ambos la eligen a profundidades 1 a 5 |
| 3 | `03-terminal.json` | X en la ultima fila, sin jugadas y con el turno | Terminal; utilidad -10000 para X, +10000 para O; sin jugada | `move = null`, valor -10000, 1 nodo |
| 4 | `04-limite.json` | 39 plies sin progreso, sin capturas | Toda jugada llega a 40 y es empate (0); con 39 aun no es terminal | Valor 0, 3 nodos (raiz + 2 hijos terminales) |

## Resultados
Los datos crudos estan en `experiments/results/`: `decisiones.csv`, `partidas.csv`, `partidas_detalle.csv`, `cadenas.csv` y `evaluacion.csv`. Los tiempos son la **mediana de 3 ejecuciones**; nodos, podas, valor y jugada son deterministas (el script falla si cambian entre ejecuciones). Los tiempos dependen del computador; lo comparable son los nodos.

### Minimax vs alfa-beta (posicion inicial, `decisiones.csv`)
| Prof. | Valor | Nodos Minimax | Nodos alfa-beta | Podas | Ahorro | Tiempo Minimax (ms) | Tiempo alfa-beta (ms) |
|---|---|---|---|---|---|---|---|
| 1 | 2.5 | 6 | 6 | 0 | 0 % | 1.25 | 0.36 |
| 2 | 0 | 31 | 19 | 3 | 39 % | 3.08 | 2.07 |
| 3 | 0.5 | 156 | 44 | 8 | 72 % | 7.69 | 0.74 |
| 4 | 0 | 739 | 162 | 38 | 78 % | 8.98 | 3.41 |
| 5 | 1.5 | 3272 | 612 | 111 | 81 % | 32.83 | 7.83 |
| 6 | -1 | 13273 | 1280 | 349 | 90 % | 106.56 | 9.13 |
| 7 | 3.5 | 46012 | 2900 | 702 | 94 % | 293.13 | 18.70 |
| 8 | -3 | 141788 | 9992 | 2735 | 93 % | 899.92 | 55.49 |

Los tiempos son ms por decision, mediana de 3 ejecuciones. Cambian de una ejecucion a otra y de un computador a otro (a profundidades bajas pesa el calentamiento de JavaScript, por eso alfa-beta a prof. 2 parece mas lento que a prof. 3); lo comparable y reproducible son los **nodos**. El informe de Kimberly mide los mismos nodos (6, 31, 156, 739, 3272 contra 6, 19, 44, 162, 612) en su computador.

### Dos profundidades viables en una posicion no terminal
Criterio: una decision con Minimax debe tardar menos de ~0.5 s para que el juego en el navegador no se sienta trabado. En `01-inicial` eso se cumple hasta profundidad 7 (0.29 s); a profundidad 8 Minimax ya tarda 0.9 s. Se eligieron **profundidad 4** (739 nodos, 9 ms: rapida, ve dos jugadas de cada bando) y **profundidad 6** (13273 nodos, 107 ms: ve tres jugadas de cada bando). Con alfa-beta ambas cuestan 3.4 y 9.1 ms. Son las profundidades que usa `metrics.js` (`evaluacion.csv`). El resultado cambia con la profundidad (valor 0 a prof. 4 y -1 a prof. 6; jugada `1,6>2,5` contra `1,2>2,3`) porque a mayor profundidad se ven mas respuestas del rival.

### Torneo contra el aleatorio (profundidad 3, `partidas.csv`)
10 partidas por agente: 5 como X y 5 como O, semillas 1 a 5 en cada lado.

| Agente | Victorias | Empates | Derrotas | Plies promedio | Nodos por partida | Mediana de tiempo de busqueda por partida (ms) |
|---|---|---|---|---|---|---|
| Minimax | 10 | 0 | 0 | 19.9 | 563 | 3.21 |
| Alfa-beta | 10 | 0 | 0 | 19.9 | 355 | 1.85 |

Ambos agentes juegan **exactamente las mismas partidas** (mismos plies y resultados); solo cambia el costo en nodos (alfa-beta usa 37 % menos en promedio).

### Metrica de cadenas de captura (`cadenas.csv`)
Una cadena es una jugada de captura con 2 o mas saltos (`captured.length >= 2`). Totales de las 10 partidas de cada agente (las 10 partidas de alfa-beta son identicas a las de Minimax):

| Jugador | Jugadas de captura | Cadenas de 2+ saltos | Piezas capturadas | Cadena mas larga |
|---|---|---|---|---|
| Minimax / alfa-beta (prof. 3) | 37 | 2 | 39 | 2 |
| Aleatorio (rival) | 10 | 1 | 11 | 2 |

El agente de busqueda captura casi 4 veces mas que el aleatorio y casi nunca necesita cadenas largas: gana por material con capturas simples. Ninguna partida llego a cadenas de 3 saltos; las cadenas de 2 saltos aparecen en pocas partidas (3 en total entre ambos jugadores), igual que la de `02-tactica`.

### Evaluacion antes y despues de la jugada (`evaluacion.csv`)
`evaluate()` desde la perspectiva de quien mueve, antes de la jugada y despues de aplicar la jugada elegida (profundidades viables 4 y 6; Minimax y alfa-beta dan lo mismo):

| Posicion | Prof. | Jugada | Saltos | Eval. antes | Eval. despues | Valor de la busqueda |
|---|---|---|---|---|---|---|
| 01-inicial | 4 | `1,6>2,5` | 0 | 0 | 0.5 | 0 |
| 01-inicial | 6 | `1,2>2,3` | 0 | 0 | 0.5 | -1 |
| 02-tactica | 4 y 6 | `1,2>3,4>5,6` | 2 | -15 | 11 | 11.5 |
| 04-limite | 4 y 6 | `1,2>2,1` | 0 | 0 | -0.5 | 0 |

Se lee asi: en la tactica la cadena doble sube la evaluacion de -15 a 11 (+26: +20 por material, al pasar de 2 piezas contra 3 a 2 contra 1, y el resto por movilidad y avance). En `01-inicial` la evaluacion estatica del estado resultante (0.5) y el valor de la busqueda (0 o -1) no coinciden porque la busqueda mira varios plies mas, incluida la respuesta del rival; por eso el agente no escoge simplemente la jugada con mejor evaluacion inmediata. En `04-limite` la evaluacion baja un poco (-0.5) pero el valor correcto es 0: la partida termina en empate. No se pidio ni se hizo un ajuste de pesos (10 / 1 / 0.5 vienen de la guia).

### Efecto de la profundidad
Los nodos de Minimax crecen entre 3.1 y 5 veces por nivel en esta posicion (6, 31, 156, 739, 3272, 13273, 46012, 141788). Alfa-beta crece mucho mas lento (6, 19, 44, 162, 612, 1280, 2900, 9992), por eso su ventaja aumenta con la profundidad (de 0 % a 94 %).

## Conexion con BFS / DFS / DLS
`src/search-demo/uninformed.js` recorre el mismo arbol de jugadas con BFS (cola), DFS (pila), DLS (recursivo con limite) e IDDFS. Nodos por nivel desde la posicion inicial:

| Nivel (plies) | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Nodos | 1 | 5 | 25 | 125 | 583 |
| Acumulado | 1 | 6 | 31 | 156 | 739 |

El acumulado coincide con los nodos de Minimax a la misma profundidad (6, 31, 156, 739): **Minimax es una DLS que ademas calcula un valor** al volver de la recursion (probado en `search-demo.test.js`). La diferencia: BFS/DFS/DLS solo recorren y buscan una meta; Minimax elige la mejor jugada suponiendo que el rival tambien juega bien.

Por que **BFS, UCS, Greedy y A\*** no modelan al adversario: buscan un camino de costo o heuristica minima hacia una meta *como si un solo agente controlara todos los movimientos*. En las Damas el rival decide la mitad de las jugadas y no coopera, asi que no hay un "camino" garantizado: hace falta alternar MAX y MIN (Minimax) en lugar de minimizar un costo. Ademas, el tablero tiene muchos estados repetibles y el costo de un paso no es significativo (g(n) no mide calidad de la posicion).

## Analisis de un fallo o limitacion y mejoras
- **El rival aleatorio no discrimina:** Minimax y alfa-beta ganan 10/10 y juegan partidas identicas, asi que el torneo no mide cual es mas fuerte, solo confirma que ambos ganan al azar. Mejora: enfrentar a los agentes entre si y variar profundidades (p. ej. alfa-beta prof. 4 contra Minimax prof. 2).
- **Sin ordenamiento de jugadas:** alfa-beta recorre las jugadas en el orden del motor; probar primero capturas y jugadas prometedoras produciria mas podas.
- **Heuristica simple:** material, movilidad y avance no ven amenazas a mas de la profundidad elegida (efecto horizonte); a profundidad fija puede dejar una captura rival justo despues del limite.
- **Empates por 40 plies:** la regla evita ciclos infinitos, pero un agente a profundidad baja no "ve" el empate hasta estar cerca (caso `04-limite`).

## Conclusiones
1. Alfa-beta devuelve **siempre** el mismo valor y la misma jugada que Minimax (comprobado en las 4 posiciones, profundidades 1 a 5, y en el juego de juguete), con hasta 94 % menos nodos (profundidad 7).
2. El ahorro crece con la profundidad: cada nivel extra multiplica el costo de Minimax por 3 a 5, mientras alfa-beta crece bastante mas despacio. Las profundidades viables en la posicion inicial son 4 y 6.
3. Contra el aleatorio ambos agentes ganan las 20 partidas jugadas, por lo que hace falta un oponente mas fuerte para evaluar la calidad de la heuristica. La metrica de cadenas muestra que esas victorias vienen de capturas simples, no de combinaciones largas.

## Registro de IA
Ver [AI_LOG.md](AI_LOG.md).
