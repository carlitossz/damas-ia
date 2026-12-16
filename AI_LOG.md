
# Registro de uso de IA generativa

Game AI Challenge - Damas reducidas 6x6
Equipo 07 - Introducción a la IA - UNET

## 1. Carlos - Motor de reglas

| # | Integrante | Herramienta | Tarea | Propuesta de la IA | Qué modificamos | Cómo lo verificamos |
|---|---|---|---|---|---|---|
| 1 | Carlos | Claude | Estructura del repositorio y contrato de datos | Esqueleto del repo con una carpeta por rol, `docs/CONTRATO.md` (forma del estado, de las jugadas y de los agentes), `CONTRIBUTING.md`, un juego de juguete (Nim) para probar los agentes sin el motor y la guía de desarrollo. | Se decidió el reparto de roles (Carlos motor, Kimberly agentes, Alejandro web, David pruebas), se creó el repositorio, las ramas `feat/*` y la protección de `main`. | `npm test` pasó con el esqueleto; carpetas y ramas comprobadas en GitHub. |
| 2 | Carlos | Claude | Tablero y estado inicial (`board.js`, `initialState`) | Matriz 6x6 con coordenadas de 1 a 6 y el índice 0 oculto dentro de `getPiece` y `setPiece`; `cloneBoard` copia cada pieza para no alterar el estado padre. | Se incorporó y se comprobó que las 8 piezas iniciales coinciden con el enunciado. | `tests/board.test.js` (4 pruebas); `npm test`: 9 superadas. |
| 3 | Carlos | Claude | Pasos simples y `applyMove` | `getLegalMoves` en orden determinista (por filas y direcciones fijas) y `applyMove` sobre una copia, con promoción al final del turno y contador de no progreso. | Se incorporó tal cual tras ejecutar las pruebas. | `tests/moves.test.js` (9 pruebas); `npm test`: 18 superadas. |
| 4 | Carlos | Claude | Capturas, cadenas, estados terminales y JSON | `chainsFrom` recursivo sobre una copia del tablero, captura obligatoria global, `isTerminal` con la derrota antes que el empate, `utility` y `stateFromJSON`/`stateToJSON` con validación. | Se decidió retirar las capturadas al instante (Decisión 1). Dos pruebas fallaron al principio por errores de las propias pruebas (no del motor) y se corrigieron. | `tests/captures.test.js` (13) y `tests/terminal.test.js` (9); `npm test`: 40 superadas, 0 fallidas. Motor fusionado en `main` con el PR #1. |
| 5 | Carlos | Claude | Web conectada al motor y a los agentes | Reescribir `ui.js` usando el motor y los agentes reales, con la lógica en `controller.js` (probable en Node sin navegador) y conservando el estilo visual de Alejandro. | Se incorporó en `feat/web` y se fusionó con la rama remota de Alejandro conservando la versión integrada (`merge -s ours`), de modo que su commit queda en el historial. | `tests/web.test.js` (12 pruebas); `npm test`: 52 superadas; prueba con un navegador simulado que juega una cadena, carga un caso y compara agentes. |
| 6 | Carlos | Claude | Git, GitHub y despliegue | Pasos para clonar, crear ramas, abrir Pull Requests, proteger `main` y activar GitHub Pages. | Se aplicaron los pasos y se bajaron a 0 las aprobaciones requeridas por PR para no frenar el trabajo (Decisión 4). | URL publicada en GitHub Pages y escrita en el README; PR #1 fusionado. |
| 7 | Carlos | Claude | Revisión del trabajo de los demás | Revisar `feat/agentes` y `feat/pruebas`: comparación de Minimax y alfa-beta en 6.752 casos (posiciones de 60 partidas aleatorias, profundidades 1 a 4) y reproducción de los experimentos para comparar los CSV. | Con ese resultado se decidió fusionar el PR de las pruebas en `main`. | 0 diferencias de valor o jugada entre Minimax y alfa-beta; CSV idénticos salvo tiempos; `npm test` en `feat/pruebas`: 104 superadas. |

## 2. Kimberly Zapata - Agentes inteligentes

| # | Integrante | Herramienta | Tarea | Propuesta de la IA | Qué modificamos | Cómo lo verificamos |
|---|---|---|---|---|---|---|
| 1 | Kimberly Zapata | ChatGPT | Agente aleatorio | Selección uniforme de jugadas legales mediante un generador con semilla. | Se incorporó la implementación propuesta utilizando el generador existente. | Se comprobó la reproducibilidad con la misma semilla. |
| 2 | Kimberly Zapata | ChatGPT | Minimax | Búsqueda recursiva limitada, perspectiva fija de MAX y evaluación de estados terminales. | Se incorporó el algoritmo siguiendo el contrato del motor. | Pruebas con el juego de juguete y posiciones de damas. |
| 3 | Kimberly Zapata | ChatGPT | Alfa-beta | Optimización de Minimax mediante límites alfa y beta. | Se incorporó la poda y el conteo de nodos y cortes. | Comparación con Minimax a profundidades de 1 a 5 y en 14 posiciones adicionales. |
| 4 | Kimberly Zapata | ChatGPT | Evaluación heurística | Combinar material, movilidad y avance con pesos de 10, 1 y 0.5. | Se implementó la fórmula sugerida en la guía del equipo. | La posición inicial obtuvo una evaluación de 0. |
| 5 | Kimberly Zapata | ChatGPT | Corrección de la heurística | Utilizar game.stateToJSON() para evitar el acceso directo a la matriz. | Se corrigió evaluate.js y se adaptaron las coordenadas del avance. | A profundidad 3 se conservaron el valor de 0.5 y los conteos de 156 y 44 nodos. Commit 23d8c62. |
| 6 | Kimberly Zapata | ChatGPT | Integración y control de versiones | Orientación sobre comandos Git, revisión de ramas e integración de módulos. | Se fusionaron los PR #3 y #2 con main. | 64 pruebas registradas: 52 superadas, 0 fallidas y 12 pendientes (TODO). |
| 7 | Kimberly Zapata | ChatGPT | Documentación | Elaboración del informe técnico y material de estudio para la defensa. | Se adaptó la documentación al módulo de agentes y al enunciado. | Se contrastó con el código del repositorio y los resultados de las pruebas realizadas. |

## 3. Alejandro - Interfaz web

| # | Integrante | Herramienta | Tarea | Propuesta de la IA | Qué modificamos | Cómo lo verificamos |
|---|---|---|---|---|---|---|
| 1 | Alejandro | Gemini | Primera versión de la interfaz (`web/`): tablero 6x6 con piezas de prueba y estilo visual | Estructura HTML/CSS/JS para renderizar una cuadrícula 6x6 con casillas oscuras ($r + c$ impar), estado inicial de prueba, indicador de turno y ayuda para resolver el error `403` de credenciales de Git al hacer `push`. | Se eliminaron las letras `X` y `O` visibles sobre las fichas para mostrar círculos Blancos y Negros (con `★` para damas), se añadieron los roles en el indicador de turno y coordenadas numéricas `1,1` a `6,6` conservando `"X"` y `"O"` únicamente en el estado interno. La integración posterior con el motor y los agentes la realizó Carlos (ver sección 1, fila 5), conservando este diseño visual. | Se ejecutó localmente con `npm start`, comprobando en el navegador y en la consola (`F12`) que el tablero, las fichas y las coordenadas cargaran sin errores, y se subió a la rama `feat/web` (commit `27ca356`). |

## 4. David - Pruebas y experimentos

| # | Integrante | Herramienta | Tarea | Propuesta de la IA | Qué modificamos | Cómo lo verificamos |
|---|---|---|---|---|---|---|
| 1 | David | Claude | Posiciones de prueba JSON | Cuatro posiciones (`01-inicial`, `02-tactica`, `03-terminal`, `04-limite`) con el formato de `docs/CONTRATO.md` y el resultado esperado de cada una. | Se revisaron las coordenadas (solo casillas oscuras, fila+columna impar) y se ajustó el texto `expected` a lo que el motor realmente devuelve. | `stateFromJSON` las carga sin error; `tests/positions.test.js` comprueba terminal, utilidad, jugada elegida y empate por 40 plies. |
| 2 | David | Claude | Pruebas automatizadas (`node --test`) | Reemplazar los `test.todo` de `agents.test.js` y `rules.test.js` por pruebas reales y agregar `positions.test.js`, `search-demo.test.js` y `experiments.test.js`. | Se leyó cada prueba contra `docs/CONTRATO.md` y el código del motor para entender qué verifica; se ejecutaron en la rama `feat/pruebas`. | `npm test`: 102 pruebas, 102 superadas, 0 fallidas, 0 pendientes (antes 64 con 12 TODO). |
| 3 | David | Claude | Búsquedas BFS / DFS / DLS / IDDFS | Recorrer el árbol de jugadas con cola (BFS), pila (DFS) y recursión con límite (DLS), contando nodos por nivel. | Se mantuvo la misma convención de conteo de nodos de Minimax (raíz incluida, terminales sin expandir). | Nodos por nivel 1, 5, 25, 125, 583; el acumulado (6, 31, 156, 739) coincide con los nodos de Minimax; prueba automática en `search-demo.test.js`. |
| 4 | David | Claude | Experimentos y CSV | `compare.js` (Minimax vs alfa-beta), `tournament.js` (10 partidas por agente contra el aleatorio, 5 por lado) y `run_experiments.js`, con mediana de 3 ejecuciones y exportación a CSV. | Se fijaron las semillas 1 a 5 por lado y se añadió la comprobación de que nodos, valor y jugada no cambian entre las 3 ejecuciones. | `node experiments/run_experiments.js` genera `decisiones.csv`, `partidas.csv` y `partidas_detalle.csv`; alfa-beta coincide con Minimax en las 20 comparaciones. |
| 5 | David | Claude | Entregables que pedía el informe de Kimberly | Al contrastar su informe con el repo se detectaron dos pendientes de mi parte: la métrica de cadenas y la evaluación antes/después, más dos profundidades viables. Se agregó `experiments/metrics.js`, `cadenas.csv` y `evaluacion.csv`. | Se definió "viable" como Minimax por debajo de 0,5 s por decisión y se eligieron las profundidades 4 y 6; se interpretó "antes/después" como la evaluación estática del estado antes y después de la jugada elegida. | `npm test`: 104 pruebas superadas; los nodos del README coinciden con los del informe de Kimberly (6, 31, 156, 739, 3272 contra 6, 19, 44, 162, 612). |
| 6 | David | Claude | README y análisis | Tablas de resultados, análisis de las 4 posiciones, conexión con BFS/DFS/DLS y limitaciones. | Se contrastaron las cifras del README con los CSV generados y se dejó pendiente la URL de la web. | Cada número de las tablas se copió de `experiments/results/*.csv` de la última ejecución. |

## 5. Decisiones técnicas propias del equipo

El enunciado exige un mínimo de dos decisiones técnicas propias del equipo.

### Carlos

**Decisión 1 - Retirar las piezas capturadas al instante.**
El enunciado no dice si una pieza capturada se retira en el momento del salto o al final de la cadena. Se decidió retirarla **al instante** y dejar libre la casilla de origen de la pieza que se mueve durante toda la cadena. Con esto una dama puede dar la vuelta completa y volver a su casilla, y el generador de cadenas es una recursión simple sobre una copia del tablero. Alternativa descartada: retirarlas al final, que obliga a prohibir saltar dos veces sobre la misma pieza.
Propuesta de Claude; decisión confirmada por Carlos. Verificación: `tests/captures.test.js` incluye el caso de la dama que captura cuatro piezas en rombo y termina en su casilla de origen, y `npm test` pasa con 40 pruebas.

**Decisión 2 - Todo en JavaScript, sin backend en Python.**
Se evaluó usar Python como backend de la IA con React o con HTML, JS y CSS en el frontend. Se decidió escribir motor, agentes y web en JavaScript, porque así el mismo código corre en el navegador y en Node (experimentos), se publica gratis en GitHub Pages, el tiempo de decisión no incluye latencia de red y las reglas no se duplican en dos lenguajes (el enunciado exige que todos los agentes compartan exactamente las mismas reglas).
Recomendación de Claude; decisión tomada por Carlos tras comparar las opciones. Verificación: los experimentos de David (Node) y la web (navegador) usan el mismo `src/engine` y el mismo `src/agents`, y dan los mismos nodos y jugadas.

**Decisión 3 - Carlos hace el motor de reglas.**
El motor es la parte de la que dependen todos (agentes, web y pruebas) y la más delicada por las cadenas de captura. Se decidió que lo hiciera Carlos, y que Kimberly hiciera los agentes, para no depender de alguien externo en el camino crítico. Se construyó en tres pasos (tablero, pasos simples, capturas) para liberar a los demás cuanto antes.
Propuesta de Carlos; Claude señaló el riesgo y la forma de mitigarlo. Verificación: el motor estuvo en `main` (PR #1) antes de que se fusionaran los agentes y la web, y ninguna otra rama necesitó modificarlo.

**Decisión 4 - Pull Requests obligatorios pero sin aprobación mínima.**
Se mantuvo la protección de `main` (todo entra por Pull Request) pero se bajó de 1 a 0 el número de aprobaciones requeridas, para no bloquear a un equipo de cuatro con una sola persona integrando. Costo asumido: la revisión cruzada ya no es obligatoria en GitHub, así que el equipo debe leerse el código entre sí de forma voluntaria antes de la defensa.
Decisión de Carlos. Verificación: los PR #1, #2, #4, #5 y #6 se fusionaron sin bloqueos y quedó el historial de cada cambio.

### Kimberly Zapata

**Decisión de corrección e integración:**

Se decidió revisar y corregir el acceso al tablero de la función heurística antes de fusionar los agentes con la rama principal, con el propósito de respetar el contrato de datos establecido por el equipo.

La solución mediante stateToJSON() fue propuesta por ChatGPT, aplicada y verificada mediante pruebas locales.

**Decisión de validación:**

Se decidió comprobar el comportamiento de Minimax y alfa-beta antes de integrar los agentes con main, verificando que ambos conservaran sus resultados después de modificar la heurística.

Se comprobó la igualdad de valores y los conteos de nodos, además de ejecutar las pruebas automatizadas.

### Alejandro

**Decisión 1 - Separar la representación visual del tablero del estado interno (`X`/`O`).**
El contrato del motor identifica a los jugadores con `"X"` y `"O"`, pero mostrar esas letras directamente en pantalla resultaba poco intuitivo para jugar. Se decidió mantener `"X"` y `"O"` únicamente en la estructura interna del estado y traducirlos en `web/ui.js` y `web/style.css` a fichas visuales Blancas y Negras (con estrella `★` para damas), acompañadas de coordenadas numéricas estándar `1,1` a `6,6` y casillas jugables definidas por paridad $r + c$ impar. Alternativa descartada: renderizar texto crudo (`X`, `O`, `KX`, `KO`) dentro de cada celda.
Propuesta inicial de Gemini ajustada manualmente en `web/ui.js` y `web/style.css`. Verificación: prueba visual en navegador mediante `npm start` y posterior integración directa con `web/controller.js` y `tests/web.test.js` sin alterar los estilos.

### David

**Decisión 1 - Semilla distinta en cada jugada del aleatorio (torneo reproducible).**
`random.js` crea un generador nuevo con `makeRng(seed)` en cada llamada, así que con una semilla fija el primer número siempre es el mismo y la jugada elegida solo depende de cuántas jugadas legales hay: las partidas no serían independientes. Se decidió usar `semilla + número de jugada` y registrar la semilla base (1 a 5 por lado) en `partidas.csv`. Alternativa descartada: usar `Math.random()`, prohibido por el contrato porque no se puede reproducir.
Propuesta de Claude, aplicada en `experiments/tournament.js`. Verificación: cada partida se juega 3 veces y el script falla si cambian el resultado, los plies o los nodos; además las 5 semillas producen partidas distintas (13, 17, 19, 31 y 17 plies como X) y la misma semilla repite la misma partida (`tests/experiments.test.js`).

**Decisión 2 - Mediana de 3 ejecuciones y control de determinismo.**
El tiempo de una ejecución es ruidoso (el motor de JavaScript tarda en calentarse: en una corrida alfa-beta a profundidad 2 salió más lento que a profundidad 3). Se decidió medir cada decisión 3 veces y reportar la mediana del tiempo, pero **comparar los algoritmos por nodos**, que no dependen del computador. El script también comprueba que nodos, valor y jugada son iguales en las 3 repeticiones; si no, se detiene.
Propuesta de Claude, aplicada en `experiments/compare.js` y `tournament.js`. Verificación: los nodos (6, 31, 156, 739, 3272 contra 6, 19, 44, 162, 612) coinciden con los que Kimberly midió en su computador, aunque sus tiempos sean distintos.

**Decisión 3 - Profundidades viables 4 y 6.**
Se definió "viable" como que Minimax tarde menos de unos 0,5 s por decisión, para que la web no se sienta trabada. En la posición inicial eso se cumple hasta profundidad 7 (0,29 s) y deja de cumplirse en la 8 (0,9 s). Se eligió la 4 (739 nodos) y la 6 (13273 nodos) porque la primera ve dos jugadas de cada bando, la segunda tres, y ambas son rápidas incluso con Minimax. Alternativa descartada: profundidad 8, porque Minimax ya tarda casi un segundo por jugada.
Propuesta de Claude a partir de las mediciones de `decisiones.csv`; los valores medidos están en el README.

**Decisión 4 - Contar nodos en BFS/DFS/DLS con la misma convención que Minimax.**
Para poder comparar las búsquedas no informadas con Minimax, se cuenta la raíz, se cuentan los terminales y un terminal o un nodo en el límite no se expande. Con esa convención el total de BFS/DFS/DLS a profundidad d es igual al de Minimax (1, 5, 25, 125, 583 nodos por nivel; acumulado 6, 31, 156, 739), lo que muestra que Minimax recorre el mismo árbol que DLS y además calcula un valor.
Propuesta de Claude, aplicada en `src/search-demo/uninformed.js`. Verificación: `tests/search-demo.test.js` compara los nodos de DLS con los de Minimax en profundidades 1 a 4.

## 6. Validación final de las decisiones propias

Cada integrante registró en la sección 5 sus decisiones técnicas propias: Carlos 4, Kimberly 2, Alejandro 1 y David 4, en total 11. El enunciado exige un mínimo de dos, por lo que el equipo cumple el requisito.

Las que más influyen en el resultado del proyecto son:
- **Retirar las capturadas al instante** (Carlos), que define cómo se generan las cadenas de captura.
- **Acceder al tablero por la interfaz pública `stateToJSON()`** en la heurística (Kimberly), para respetar el contrato de datos.
- **Separar la representación visual del estado interno `X`/`O`** (Alejandro), que mantiene la interfaz independiente del motor.
- **Semilla distinta en cada jugada del aleatorio y mediana de 3 ejecuciones** (David), que hacen reproducibles el torneo y las mediciones.

Cada decisión incluye en la sección 5 su alternativa descartada, su autor y cómo se verificó.
