import { findPath, revealAround, sameCell } from './maze.js';
import { solveBeamAngles, traceBeam } from './beam.js';

function walkScenePath(state, targets, radius) {
  const walked = [{ ...state.maze.start }];
  let position = { ...state.maze.start };
  state.maze.seen.clear(); state.maze.visited.clear();
  revealAround(state.maze, position, radius);
  for (const target of targets) {
    const path = findPath(state.maze, position, target, false).slice(1);
    for (const step of path) {
      walked.push(step);
      revealAround(state.maze, step, radius);
      const shard = state.maze.shards.find(item => sameCell(item, step));
      if (shard) shard.collected = true;
    }
    if (path.length) position = path[path.length - 1];
  }
  Object.assign(state.player, position, { drawX: position.x, drawY: position.y, moving: false });
  state.player.trail = walked.slice(-12, -1).map((step, index) => ({ ...step, life: 1.4 + index * 0.18, facing: 1 }));
  state.shards = state.maze.shards.filter(item => item.collected).length;
  return walked;
}

function alignMirrors(state) {
  const solution = solveBeamAngles(state.maze, state.level.sunDirection);
  state.maze.mirrors.forEach((mirror, index) => { mirror.angle = solution[index]; });
  state.beam = traceBeam(state.maze, state.level.sunDirection, state.hasKey);
}

export function arrangeScene(state, name) {
  if (!['garden', 'title', 'deep', 'dawn'].includes(name)) return false;
  state.startLevel(name === 'deep' ? 4 : name === 'title' ? 0 : 2);
  state.scene = name;
  state.demo = true;
  state.visualTime = 8.25;
  state.toast = { text: '', seconds: 0 };
  if (name === 'title') { state.mode = 'title'; state.best = 0; return true; }
  if (name === 'garden') {
    walkScenePath(state, [state.maze.shards[0], state.maze.shards[1], { x: 17, y: 9 }, { x: 13, y: 11 }], 2.65);
    state.seconds = 107; state.steps = 86; state.totalScore = 5240;
    state.player.checkpoint = { x: 9, y: 9 };
    state.player.chalk = [{ x: 5, y: 11 }, { x: 9, y: 9 }]; state.player.chalkLeft = 4;
    alignMirrors(state);
  }
  if (name === 'deep') {
    walkScenePath(state, [{ x: 21, y: 13 }, { x: 21, y: 11 }], 3.1);
    state.seconds = 151; state.steps = 124; state.totalScore = 12380;
    state.player.chalk = [{ x: 7, y: 13 }, { x: 15, y: 13 }]; state.player.chalkLeft = 4;
    state.maze.mirrors.forEach(mirror => { mirror.angle = mirror.y === 13 ? 3 : 2; });
    state.beam = traceBeam(state.maze, state.level.sunDirection, false);
    state.shades[1].x = 23; state.shades[1].y = 11;
  }
  if (name === 'dawn') {
    walkScenePath(state, [...state.maze.shards, state.maze.gate], 2.65);
    alignMirrors(state);
    state.seconds = 142; state.steps = 132; state.totalScore = 5240;
    state.gateOpen = true;
    state.burst(state.maze.gate, 90);
    state.finishLevel();
  }
  return true;
}
