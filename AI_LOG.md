
# Registro de uso de IA generativa

Game AI Challenge - Damas reducidas 6x6
Equipo 07 - Introducción a la IA - UNET

## 1. Carlos - Motor de reglas

| # | Integrante | Herramienta | Tarea | Propuesta de la IA | Qué modificamos | Cómo lo verificamos |
|---|---|---|---|---|---|---|
| 1 | Carlos | | | | | |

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
| 1 | Alejandro | | | | | |

## 4. David - Pruebas y experimentos

| # | Integrante | Herramienta | Tarea | Propuesta de la IA | Qué modificamos | Cómo lo verificamos |
|---|---|---|---|---|---|---|
| 1 | David | | | | | |

## 5. Decisiones técnicas propias del equipo

El enunciado exige un mínimo de dos decisiones técnicas propias del equipo.

### Carlos

Pendiente de completar.

### Kimberly Zapata

**Decisión de corrección e integración:**

Se decidió revisar y corregir el acceso al tablero de la función heurística antes de fusionar los agentes con la rama principal, con el propósito de respetar el contrato de datos establecido por el equipo.

La solución mediante stateToJSON() fue propuesta por ChatGPT, aplicada y verificada mediante pruebas locales.

**Decisión de validación:**

Se decidió comprobar el comportamiento de Minimax y alfa-beta antes de integrar los agentes con main, verificando que ambos conservaran sus resultados después de modificar la heurística.

Se comprobó la igualdad de valores y los conteos de nodos, además de ejecutar las pruebas automatizadas.

### Alejandro

Pendiente de completar.

### David

Pendiente de completar.

## 6. Validación final de las decisiones propias

Pendiente de revisión conjunta del equipo para identificar y justificar al menos dos decisiones técnicas propias que cumplan los requisitos del enunciado.
