import { TUNING } from './config.js';

export function parseMaze(level) {
  const maze = { width: level.map[0].length, height: level.map.length, grid: level.map.map(row => [...row]), shards: [], mirrors: [], vines: [], thorns: [], checkpoints: [], shadeStarts: [], seen: new Set(), visited: new Set() };
  if (level.map.some(row => row.length !== maze.width)) throw new Error('Garden rows must have equal widths');
  for (let row = 0; row < maze.height; row++) {
    for (let col = 0; col < maze.width; col++) {
      const position = { x: col, y: row };
      const symbol = maze.grid[row][col];
      if (symbol === 'F') maze.start = position;
      if (symbol === 'G') maze.gate = position;
      if (symbol === 'S') maze.sun = position;
      if (symbol === 'K') maze.key = position;
      if (symbol === '*') maze.shards.push({ ...position, collected: false });
      if (symbol === 'M') maze.mirrors.push({ ...position, angle: level.mirrorAngles[maze.mirrors.length] ?? 0 });
      if (symbol === 'V') maze.vines.push(position);
      if (symbol === 'T') maze.thorns.push(position);
      if (symbol === 'C') maze.checkpoints.push(position);
      if (symbol === 'A') maze.shadeStarts.push(position);
    }
  }
  return maze;
}

export const cellKey = (col, row) => `${col},${row}`;
export const sameCell = (first, second) => first.x === second.x && first.y === second.y;
export const cellAt = (maze, col, row) => maze.grid[row]?.[col] ?? '#';

export function isWalkable(maze, col, row, hasKey = false) {
  const symbol = cellAt(maze, col, row);
  return symbol !== '#' && (symbol !== 'V' || hasKey);
}

export function neighbors(maze, position, hasKey = false) {
  return [{ x: position.x + 1, y: position.y }, { x: position.x, y: position.y + 1 }, { x: position.x - 1, y: position.y }, { x: position.x, y: position.y - 1 }].filter(next => isWalkable(maze, next.x, next.y, hasKey));
}

export function findPath(maze, start, end, hasKey = false) {
  if (!end || !isWalkable(maze, end.x, end.y, hasKey)) return [];
  const queue = [{ x: start.x, y: start.y }];
  const previous = new Map([[cellKey(start.x, start.y), null]]);
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const current = queue[cursor];
    if (sameCell(current, end)) {
      const result = [];
      let position = current;
      while (position) {
        result.push(position);
        position = previous.get(cellKey(position.x, position.y));
      }
      return result.reverse();
    }
    for (const next of neighbors(maze, current, hasKey)) {
      const key = cellKey(next.x, next.y);
      if (!previous.has(key)) {
        previous.set(key, current);
        queue.push(next);
      }
    }
  }
  return [];
}

export function revealAround(maze, position, radius = TUNING.revealRadius) {
  maze.visited.add(cellKey(position.x, position.y));
  for (let row = Math.max(0, position.y - Math.ceil(radius)); row <= Math.min(maze.height - 1, position.y + Math.ceil(radius)); row++) {
    for (let col = Math.max(0, position.x - Math.ceil(radius)); col <= Math.min(maze.width - 1, position.x + Math.ceil(radius)); col++) {
      if (Math.hypot(col - position.x, row - position.y) <= radius) maze.seen.add(cellKey(col, row));
    }
  }
}

export function mappedPercent(maze) {
  return Math.round(maze.seen.size / (maze.width * maze.height) * 100);
}

export function nearestObjective(state) {
  const remaining = state.maze.shards.filter(shard => !shard.collected);
  const targets = remaining.length ? remaining : !state.beam.hitGate ? state.maze.mirrors : [state.maze.gate];
  return targets.map(target => findPath(state.maze, state.player, target, state.hasKey)).filter(path => path.length).sort((first, second) => first.length - second.length)[0] ?? [];
}
