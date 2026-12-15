// RESPONSABLE: D
// Utilidades compartidas por compare.js, tournament.js y run_experiments.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { game } from '../src/engine/index.js';
import * as minimax from '../src/agents/minimax.js';
import * as alphabeta from '../src/agents/alphabeta.js';
import * as random from '../src/agents/random.js';
import { evaluate } from '../src/agents/evaluate.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const RESULTS_DIR = path.join(HERE, 'results');
export const POSITIONS_DIR = path.join(HERE, '..', 'tests', 'positions');

/** Agentes de busqueda que se comparan. */
export const SEARCH_AGENTS = { minimax, alfabeta: alphabeta };
export { game, random, evaluate };

/** Mediana de una lista de numeros. */
export function median(values) {
  const v = [...values].sort((a, b) => a - b);
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

/** [3,2] -> "3,2"; jugada -> "3,2>5,4>..." (null si no hay jugada). */
export function moveToString(move) {
  if (!move) return '';
  return [move.from, ...move.path].map(([r, c]) => `${r},${c}`).join('>');
}

/** Convierte filas (arreglos) a texto CSV. Valores con coma/comillas se entrecomillan. */
export function toCsv(header, rows) {
  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  return [header, ...rows].map((r) => r.map(esc).join(',')).join('\n') + '\n';
}

export function writeCsv(fileName, header, rows) {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  const file = path.join(RESULTS_DIR, fileName);
  fs.writeFileSync(file, toCsv(header, rows), 'utf8');
  return file;
}

/** Carga todas las posiciones JSON de tests/positions, ordenadas por nombre de archivo. */
export function loadPositions() {
  return fs
    .readdirSync(POSITIONS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => {
      const raw = JSON.parse(fs.readFileSync(path.join(POSITIONS_DIR, f), 'utf8'));
      return { name: raw.name ?? f.replace('.json', ''), expected: raw.expected, state: game.stateFromJSON(raw) };
    });
}

/** Lee `--clave valor` de la linea de comandos: argValue('depth', 3). */
export function argValue(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1 || i + 1 >= process.argv.length) return fallback;
  const n = Number(process.argv[i + 1]);
  return Number.isFinite(n) ? n : fallback;
}

/** true si este archivo se ejecuto directamente con `node archivo.js` (no al importarlo). */
export function isMain(importMetaUrl) {
  return process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === importMetaUrl;
}
