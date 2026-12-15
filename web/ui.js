// RESPONSABLE: C (Web)
// Interfaz: dibuja el tablero y los paneles. Toda la logica esta en controller.js.
// X = Blancas, O = Negras. El humano juega con las que elija en el selector (por defecto Blancas).

import { game } from '../src/engine/index.js';
import {
  Match, AGENT_NAMES, SAMPLE_CASES, compareAgents, loadPosition, stateFromSample, describeMove,
} from './controller.js';

export const agents = AGENT_NAMES;

const COLOR_NAME = { X: 'Blancas', O: 'Negras' };
const match = new Match('X');
let thinking = false;
let aiToken = 0;
let seedCounter = 0;

const root = document.getElementById('app');
root.innerHTML = `
  <div class="layout">
    <section class="game">
      <div class="hud">
        <span><strong>Turno:</strong> <span id="turn-val"></span></span>
        <span><strong>Sin progreso:</strong> <span id="noprogress-val"></span> / 40</span>
      </div>
      <div id="result" class="result" hidden></div>
      <div id="board-6x6" class="board-6x6" role="grid" aria-label="Tablero 6 por 6"></div>
      <p id="notice" class="notice" aria-live="polite"></p>
    </section>

    <aside class="panel">
      <h2>Partida</h2>
      <div class="row">
        <label>Juegas con
          <select id="side">
            <option value="X">Blancas (X, empiezan)</option>
            <option value="O">Negras (O)</option>
          </select>
        </label>
        <button id="reset" type="button">Reiniciar</button>
      </div>

      <h2>Agente de la IA</h2>
      <div class="row">
        <label>Agente
          <select id="agent">
            <option value="alfabeta">Alfa-beta</option>
            <option value="minimax">Minimax</option>
            <option value="aleatorio">Aleatorio</option>
          </select>
        </label>
        <label>Profundidad (plies)
          <select id="depth">
            <option>1</option><option>2</option><option selected>3</option><option>4</option>
            <option>5</option><option>6</option><option>7</option><option>8</option>
            <option value="full">Completa (si es viable)</option>
          </select>
        </label>
      </div>

      <h2>Ultima decision de la IA</h2>
      <div id="decision" class="decision">Todavia no ha jugado.</div>

      <h2>Posiciones</h2>
      <div class="row">
        <select id="sample"></select>
        <button id="load-sample" type="button">Cargar caso</button>
      </div>
      <textarea id="json" rows="4" placeholder='Pega aqui una posicion en JSON: {"turn":"X","pieces":[{"r":1,"c":2,"color":"X","king":false}]}'></textarea>
      <div class="row">
        <button id="load-json" type="button">Cargar JSON</button>
        <input id="file" type="file" accept=".json,application/json">
      </div>

      <h2>Comparar sin jugar</h2>
      <button id="compare" type="button">Minimax vs Alfa-beta en esta posicion</button>
      <div id="compare-out" class="decision"></div>
    </aside>
  </div>
`;

const $ = (id) => document.getElementById(id);
const boardEl = $('board-6x6');
const noticeEl = $('notice');

for (const s of SAMPLE_CASES) {
  const opt = document.createElement('option');
  opt.textContent = s.name;
  $('sample').appendChild(opt);
}

function sameSq(a, b) { return a && b && a[0] === b[0] && a[1] === b[1]; }
function nextSeed() { seedCounter += 1; return (Date.now() + seedCounter * 7919) % 2147483647; }
function sideLabel(color) { return `${COLOR_NAME[color]} (${color === match.humanColor ? 'Usuario' : 'IA'})`; }
function fmt(n, d = 2) { return n === null || n === undefined ? '-' : Number(n).toFixed(d); }
function notify(text) { noticeEl.textContent = text || ''; }

function render() {
  const targets = match.isHumanTurn() ? match.targets() : [];
  const selectable = match.isHumanTurn() && !match.selected ? match.selectable() : [];
  const lastSquares = match.lastMove ? [match.lastMove.from, ...match.lastMove.path] : [];

  boardEl.innerHTML = '';
  for (let r = 1; r <= 6; r++) {
    for (let c = 1; c <= 6; c++) {
      const cell = document.createElement('div');
      const dark = (r + c) % 2 === 1;
      cell.className = `cell ${dark ? 'dark' : 'light'}`;
      cell.dataset.row = r;
      cell.dataset.col = c;

      const coord = document.createElement('span');
      coord.className = 'coord';
      coord.textContent = `${r},${c}`;
      cell.appendChild(coord);

      const piece = game.stateToJSON(match.state).pieces.find((p) => p.r === r && p.c === c);
      if (piece) {
        const token = document.createElement('div');
        token.className = `piece ${piece.color}${piece.king ? ' king' : ''}`;
        token.title = `${sideLabel(piece.color)}${piece.king ? ' - Dama' : ''}`;
        token.setAttribute('aria-label', token.title);
        token.textContent = piece.king ? '\u2605' : '';
        cell.appendChild(token);
      }

      if (selectable.some((s) => sameSq(s, [r, c]))) cell.classList.add('selectable');
      if (sameSq(match.selected, [r, c])) cell.classList.add('selected');
      if (targets.some((s) => sameSq(s, [r, c]))) cell.classList.add('target');
      if (lastSquares.some((s) => sameSq(s, [r, c]))) cell.classList.add('last');
      boardEl.appendChild(cell);
    }
  }

  $('turn-val').textContent = match.isOver() ? '-' : sideLabel(match.turn);
  $('noprogress-val').textContent = match.state.noProgress;

  const res = match.result();
  const resultEl = $('result');
  resultEl.hidden = !res;
  if (res) {
    resultEl.textContent = res.type === 'draw'
      ? 'Empate: 40 jugadas sin captura ni promocion.'
      : `Ganan las ${sideLabel(res.winner)}${res.winner === match.humanColor ? ' - Ganaste!' : ''}`;
  }

  renderDecision();
  if (thinking) notify('La IA esta pensando...');
  scheduleAI();
}

function renderDecision() {
  const d = match.lastDecision;
  if (!d) return;
  $('decision').innerHTML = `
    <table>
      <tr><th>Agente</th><td>${AGENT_NAMES[d.agent]} (${COLOR_NAME[d.player]})</td></tr>
      <tr><th>Profundidad</th><td>${d.depth === null ? '-' : d.depth >= 1000 ? 'completa' : d.depth}</td></tr>
      <tr><th>Jugada</th><td>${describeMove(d.move)}</td></tr>
      <tr><th>Valor</th><td>${fmt(d.value, 1)}</td></tr>
      <tr><th>Nodos</th><td>${d.nodes}</td></tr>
      <tr><th>Podas</th><td>${d.prunes}</td></tr>
      <tr><th>Tiempo</th><td>${fmt(d.timeMs)} ms</td></tr>
    </table>`;
  if (d.note) notify(d.note);
}

function scheduleAI() {
  if (thinking || match.isOver() || match.isHumanTurn()) return;
  thinking = true;
  const token = ++aiToken;
  notify('La IA esta pensando...');
  setTimeout(() => {
    if (token !== aiToken) return; // la partida cambio mientras pensaba
    notify('');
    try {
      match.aiPlay({ agent: $('agent').value, depthChoice: $('depth').value, seed: nextSeed() });
    } catch (e) {
      notify(`Error de la IA: ${e.message}`);
    }
    thinking = false;
    render();
  }, 40);
}

function restart(state) {
  aiToken += 1; // cancela cualquier jugada pendiente de la IA
  thinking = false;
  match.humanColor = $('side').value;
  match.reset(state);
  $('decision').textContent = 'Todavia no ha jugado.';
  $('compare-out').textContent = '';
  notify('');
  render();
}

boardEl.addEventListener('click', (e) => {
  if (thinking) return;
  const cell = e.target.closest('.cell');
  if (!cell) return;
  match.click(Number(cell.dataset.row), Number(cell.dataset.col));
  render();
});

$('reset').addEventListener('click', () => restart());
$('side').addEventListener('change', () => restart());

$('load-sample').addEventListener('click', () => {
  const sample = SAMPLE_CASES[$('sample').selectedIndex];
  restart(stateFromSample(sample));
});

function loadFromText(text) {
  try {
    restart(loadPosition(text));
  } catch (e) {
    notify(`No se pudo cargar la posicion: ${e.message}`);
  }
}
$('load-json').addEventListener('click', () => loadFromText($('json').value));
$('file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (file) {
    const text = await file.text();
    $('json').value = text;
    loadFromText(text);
  }
});

$('compare').addEventListener('click', () => {
  const out = $('compare-out');
  if (match.isOver()) { out.textContent = 'La posicion es terminal: no hay jugada que comparar.'; return; }
  out.textContent = 'Calculando...';
  setTimeout(() => {
    try {
      const cmp = compareAgents(match.state, $('depth').value);
      const rows = cmp.rows.map((r) => `
        <tr><td>${r.agent}</td><td>${describeMove(r.move)}</td><td>${fmt(r.value, 1)}</td><td>${r.nodes}</td><td>${r.prunes}</td><td>${fmt(r.timeMs)}</td></tr>`).join('');
      out.innerHTML = `
        <table class="cmp">
          <tr><th>Agente</th><th>Jugada</th><th>Valor</th><th>Nodos</th><th>Podas</th><th>ms</th></tr>${rows}
        </table>
        <p>Mismo valor: <strong>${cmp.sameValue ? 'si' : 'NO'}</strong> &middot;
           Misma jugada: <strong>${cmp.sameMove ? 'si' : 'NO'}</strong> &middot;
           Reduccion de nodos: <strong>${cmp.reduction.toFixed(1)} %</strong></p>
        <p class="hint">Profundidad ${cmp.depth >= 1000 ? 'completa' : cmp.depth}. Tiempo de una sola ejecucion; para medir con rigor usar experiments/.</p>
        ${cmp.note ? `<p class="hint">${cmp.note}</p>` : ''}`;
    } catch (e) {
      out.textContent = `Error: ${e.message}`;
    }
  }, 30);
});

render();
