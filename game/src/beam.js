import { DIRECTIONS } from './config.js';
import { cellAt, cellKey, sameCell } from './maze.js';

export function traceBeam(maze, sunDirection = 0, hasKey = false) {
  let position = { ...maze.sun };
  let direction = sunDirection;
  const points = [{ ...position }];
  const touched = [];
  const visited = new Set();
  for (let step = 0; step < maze.width * maze.height * 8; step++) {
    const tag = `${cellKey(position.x, position.y)},${direction}`;
    if (visited.has(tag)) break;
    visited.add(tag);
    const delta = DIRECTIONS[direction];
    const next = { x: position.x + delta.x, y: position.y + delta.y };
    const symbol = cellAt(maze, next.x, next.y);
    if (symbol === '#' || (symbol === 'V' && !hasKey)) {
      points.push({ x: position.x + delta.x * 0.46, y: position.y + delta.y * 0.46 });
      break;
    }
    position = next;
    if (sameCell(position, maze.gate)) {
      points.push({ ...position });
      return { points, hitGate: true, touched };
    }
    const mirror = maze.mirrors.find(item => sameCell(item, position));
    if (mirror) {
      points.push({ ...position });
      touched.push(mirror);
      direction = (2 * mirror.angle - direction + 16) % 8;
    }
  }
  return { points, hitGate: false, touched };
}

export function solveBeamAngles(maze, sunDirection = 0) {
  const original = maze.mirrors.map(mirror => mirror.angle);
  let solution = null;
  const search = index => {
    if (index === maze.mirrors.length) {
      if (traceBeam(maze, sunDirection, true).hitGate) {
        solution = maze.mirrors.map(mirror => mirror.angle);
        return true;
      }
      return false;
    }
    for (let angle = 0; angle < 8; angle++) {
      maze.mirrors[index].angle = angle;
      if (search(index + 1)) return true;
    }
    return false;
  };
  search(0);
  maze.mirrors.forEach((mirror, index) => { mirror.angle = original[index]; });
  return solution;
}

export function rotateMirror(state, turn = 1, selected = null) {
  const mirror = selected ?? state.maze.mirrors.find(item => Math.abs(item.x - state.player.x) + Math.abs(item.y - state.player.y) <= 1);
  if (!mirror || Math.abs(mirror.x - state.player.x) + Math.abs(mirror.y - state.player.y) > 1) return false;
  mirror.angle = (mirror.angle + turn + 8) % 8;
  state.beam = traceBeam(state.maze, state.level.sunDirection, state.hasKey);
  state.sound.play('mirror');
  state.toast = { text: `Mirror turned to ${mirror.angle * 45}°`, seconds: 1.8 };
  return true;
}
