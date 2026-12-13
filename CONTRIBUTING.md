# Como trabajamos sin pisarnos

## Regla 1: cada quien tiene sus archivos
| Rol | Dueño de estos archivos | No toca |
|---|---|---|
| A - Reglas | `src/engine/*` | todo lo demas |
| B - Agentes | `src/agents/*` | todo lo demas |
| C - Web | `web/*`, `index.html`, despliegue | todo lo demas |
| D - Pruebas y docs | `tests/*`, `experiments/*`, `src/search-demo/*`, `README.md`, `AI_LOG.md` | todo lo demas |

Si necesitas algo en un archivo ajeno, **pidelo por el grupo** o abre un Issue en GitHub. Nunca lo edites tu directamente.
`docs/CONTRATO.md` es de todos, pero solo se cambia por Pull Request aprobado por los 4.

## Regla 2: ramas y Pull Requests
- `main` siempre funciona. **Nadie hace push directo a `main`.**
- Cada quien trabaja en su rama: `feat/reglas`, `feat/agentes`, `feat/web`, `feat/pruebas`.
- Se sube con commits pequeños y mensajes claros (`reglas: captura obligatoria`).
- Cuando algo funciona, se abre un Pull Request hacia `main`. **Otra persona lo revisa** antes de aceptarlo (asi todos conocen el codigo para la defensa).
- Antes de empezar cada dia: `git checkout main && git pull`, luego `git checkout tu-rama && git merge main`.

## Regla 3: antes de subir
```
npm test
```
Si algo se rompe, se arregla antes de abrir el PR.

## Regla 4: IA generativa
Cada vez que usen una IA para generar o corregir codigo, anotan una fila en `AI_LOG.md` (herramienta, tarea, que propuso, que cambiaron, como lo verificaron). Cada quien registra lo suyo.

## Si hay conflicto de Git
No entren en panico: avisen por el grupo, no borren nada, y resuelvan juntos con el dueño del archivo.
