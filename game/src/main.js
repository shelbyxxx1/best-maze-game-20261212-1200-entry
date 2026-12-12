import { PALETTE, clockText } from './config.js';
import { seededRandom } from './rng.js';
import { LEVELS } from './levels.js';
import { parseMaze, revealAround, sameCell, mappedPercent, nearestObjective } from './maze.js';
import { traceBeam } from './beam.js';
import { createPlayer, updatePlayer, applyThorn, dropChalk } from './player.js';
import { createShades, updateShades } from './shades.js';
import { createSound } from './audio.js';
import { installInput } from './input.js';
import { drawBackground, drawWorld } from './render.js';
import { drawUI } from './ui.js';
import { arrangeScene } from './scenes.js';

const canvas = document.getElementById('garden');
const context = canvas.getContext('2d');
const hud = document.getElementById('hud');
const announcer = document.getElementById('announcer');
const state = {
  mode: 'title', previousMode: 'title', levelIndex: 0, keys: new Set(), pointer: { x: -1, y: -1 },
  buttons: [], errors: [], totalScore: 0, totalTime: 0, best: 0, scene: null, demo: false, visualTime: 0,
  sound: createSound(), random: seededRandom(1847),
};

try { state.best = Number(localStorage.getItem('prism-garden-best') || 0); } catch {}

Object.defineProperty(state, 'score', { get: () => state.totalScore + (state.result ? 0 : state.shards * 350) });

state.burst = (position, count = 28) => {
  const colors = [PALETTE.amber, PALETTE.coral, PALETTE.aqua, PALETTE.violet, '#f4d977'];
  for (let index = 0; index < count; index++) {
    const angle = state.random() * Math.PI * 2;
    const reach = state.random() * 1.8;
    state.particles.push({ x: position.x + Math.cos(angle) * reach, y: position.y + Math.sin(angle) * reach, vx: Math.cos(angle) * (0.3 + state.random()), vy: Math.sin(angle) - 0.5, life: 1.2 + state.random() * 1.3, maxLife: 2.5, color: colors[index % colors.length], size: 1.5 + state.random() * 2.5, kind: index % 3 === 0 ? 'leaf' : 'spark' });
  }
};

state.startLevel = index => {
  state.levelIndex = index; state.level = LEVELS[index];
  state.maze = parseMaze(state.level); state.player = createPlayer(state.maze.start);
  state.seconds = 0; state.steps = 0; state.shards = 0; state.hasKey = false; state.gateOpen = false;
  state.route = []; state.hoverPath = []; state.hintPath = []; state.hintSeconds = 0; state.particles = [];
  state.keys.clear(); state.mode = 'playing'; state.demo = false; state.result = null;
  state.shades = createShades(state.maze); state.beam = traceBeam(state.maze, state.level.sunDirection);
  state.random = seededRandom(1847 + index * 31);
  state.toast = { text: state.level.idea, seconds: 4 };
  revealAround(state.maze, state.player);
};

state.startCampaign = () => {
  state.totalScore = 0; state.totalTime = 0; state.scene = null;
  state.startLevel(0);
};

state.finishLevel = () => {
  if (state.mode !== 'playing') return;
  const stars = state.seconds <= state.level.par ? 3 : state.seconds <= state.level.par * 1.55 ? 2 : 1;
  const mapped = mappedPercent(state.maze);
  const score = Math.max(500, 1050 + stars * 800 + mapped * 12 - state.steps * 2 - Math.floor(state.seconds) * 3);
  state.result = { seconds: state.seconds, steps: state.steps, mapped, stars, score };
  state.totalScore += score; state.totalTime += state.seconds; state.mode = 'complete'; state.keys.clear();
  state.sound.play('gate');
  if (state.levelIndex === 4) {
    state.best = Math.max(state.best, state.totalScore);
    try { localStorage.setItem('prism-garden-best', String(state.best)); } catch {}
  }
};

state.nextLevel = () => {
  if (state.levelIndex === 4) { state.mode = 'campaign'; return; }
  state.startLevel(state.levelIndex + 1);
};

state.replayLevel = () => {
  state.totalScore -= state.result.score; state.totalTime -= state.result.seconds;
  state.startLevel(state.levelIndex);
};

state.togglePause = () => {
  if (state.mode === 'playing') { state.mode = 'paused'; state.keys.clear(); }
  else if (state.mode === 'paused') state.mode = 'playing';
};

state.showHelp = () => {
  if (state.mode === 'help') return;
  state.previousMode = state.mode; state.mode = 'help'; state.keys.clear();
};
state.closeHelp = () => { state.mode = state.previousMode; };
state.chalk = () => { if (state.mode === 'playing') dropChalk(state); };
state.useHint = () => {
  if (state.mode !== 'playing') return;
  state.hintPath = nearestObjective(state); state.hintSeconds = 6; state.seconds += 15;
  state.toast = { text: 'Follow the golden dots · compass +15 seconds', seconds: 3 };
  state.sound.play('mirror');
};

function updateGate() {
  state.beam = traceBeam(state.maze, state.level.sunDirection, state.hasKey);
  if (state.beam.hitGate && state.shards === 3 && !state.gateOpen) {
    state.gateOpen = true; state.burst(state.maze.gate, 70); state.sound.play('gate');
    state.toast = { text: 'The Dawn Gate is open. Bring the morning home!', seconds: 5 };
  }
}

state.onArrival = () => {
  const player = state.player;
  for (const shard of state.maze.shards) {
    if (!shard.collected && sameCell(shard, player)) {
      shard.collected = true; state.shards++; state.burst(shard); state.sound.play('shard');
      state.toast = { text: `A little more sunlight · ${state.shards} / 3 Sun Shards`, seconds: 3 };
    }
  }
  if (state.maze.key && !state.hasKey && sameCell(player, state.maze.key)) {
    state.hasKey = true; state.sound.play('shard'); state.burst(player, 20);
    state.toast = { text: 'Brass key found. The vine shortcut is now open.', seconds: 4 };
  }
  const checkpoint = state.maze.checkpoints.find(flag => sameCell(player, flag));
  if (checkpoint && !sameCell(checkpoint, player.checkpoint)) {
    player.checkpoint = { ...checkpoint }; state.sound.play('checkpoint');
    state.toast = { text: 'Checkpoint saved. A safe place to begin again.', seconds: 3 };
  }
  applyThorn(state); updateGate();
  if (sameCell(player, state.maze.gate)) {
    if (state.gateOpen) state.finishLevel();
    else state.toast = { text: state.shards < 3 ? 'The gate needs all 3 Sun Shards and a rainbow.' : 'Turn the mirrors to light the gate crystal.', seconds: 3 };
  }
};

function update(delta) {
  if (state.demo || ['paused', 'help'].includes(state.mode)) return;
  state.visualTime += delta;
  if (state.mode === 'playing') {
    state.seconds += delta;
    state.toast.seconds = Math.max(0, state.toast.seconds - delta);
    state.hintSeconds = Math.max(0, state.hintSeconds - delta);
    updatePlayer(state, delta);
    if (state.mode === 'playing') updateShades(state, delta);
    updateGate();
  }
  for (const particle of state.particles) {
    particle.x += particle.vx * delta; particle.y += particle.vy * delta;
    particle.vy += delta * 0.3; particle.life -= delta;
  }
  state.particles = state.particles.filter(particle => particle.life > 0);
}

function render() {
  drawBackground(context, state);
  if (state.mode !== 'title' && !(state.mode === 'help' && state.previousMode === 'title')) drawWorld(context, state);
  drawUI(context, state);
  const description = `PRISM GARDEN · LEVEL ${state.levelIndex + 1}/5 · TIME ${clockText(state.seconds)} · PAR ${clockText(state.level.par)} · STEPS ${state.steps} · SHARDS ${state.shards}/3 · SCORE ${state.score} · CHALK ${state.player.chalkLeft} · ${mappedPercent(state.maze)}% MAPPED · ${state.mode.toUpperCase()}`;
  if (hud.textContent !== description) hud.textContent = description;
  if (state.toast.seconds > 0 && announcer.textContent !== state.toast.text) announcer.textContent = state.toast.text;
}

function deepFreeze(value) {
  Object.values(value).forEach(item => { if (item && typeof item === 'object') deepFreeze(item); });
  return Object.freeze(value);
}

Object.defineProperty(window, '__prism', {
  configurable: false,
  get: () => deepFreeze({
    mode: state.mode, scene: state.scene, frozen: state.demo, level: state.levelIndex + 1,
    player: { x: state.player.x, y: state.player.y, moving: state.player.moving, stamina: state.player.stamina, checkpoint: { ...state.player.checkpoint } },
    seconds: state.seconds, steps: state.steps, shards: state.shards, score: state.score, mapped: mappedPercent(state.maze),
    gateOpen: state.gateOpen, beamLit: state.beam.hitGate, hasKey: state.hasKey, chalk: state.player.chalkLeft,
    mirrors: state.maze.mirrors.map(mirror => ({ ...mirror })), errors: [...state.errors], muted: state.sound.muted,
    result: state.result ? { ...state.result } : null, routeLength: state.route.length, hintSeconds: state.hintSeconds,
  }),
});
window.addEventListener('error', event => state.errors.push(event.message));
window.addEventListener('unhandledrejection', event => state.errors.push(String(event.reason)));

state.startLevel(0); state.mode = 'title';
arrangeScene(state, new URLSearchParams(window.location.search).get('scene'));
installInput(canvas, state);
render();
let previousTime;
function frame(now) {
  const delta = previousTime === undefined ? 0 : Math.min(0.05, (now - previousTime) / 1000);
  previousTime = now;
  update(delta); render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
