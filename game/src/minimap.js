import { PALETTE as COLORS } from './config.js';
import { cellKey, mappedPercent } from './maze.js';

export function drawMinimap(context, state, drawX = 953, drawY = 222, width = 276, height = 142) {
  const maze = state.maze;
  const tile = Math.min(width / maze.width, height / maze.height);
  const baseX = drawX + (width - tile * maze.width) / 2;
  const baseY = drawY + (height - tile * maze.height) / 2;
  context.fillStyle = '#faf7ea'; context.fillRect(drawX, drawY, width, height);
  for (let row = 0; row < maze.height; row++) {
    for (let col = 0; col < maze.width; col++) {
      if (!maze.seen.has(cellKey(col, row))) continue;
      context.fillStyle = maze.grid[row][col] === '#' ? '#528777' : '#e5dcb7';
      context.fillRect(baseX + col * tile, baseY + row * tile, tile - 0.4, tile - 0.4);
    }
  }
  const dot = (point, color, radius) => {
    context.fillStyle = color; context.beginPath(); context.arc(baseX + (point.x + 0.5) * tile, baseY + (point.y + 0.5) * tile, radius, 0, 7); context.fill();
  };
  for (const shard of maze.shards) if (!shard.collected && maze.seen.has(cellKey(shard.x, shard.y))) dot(shard, COLORS.amber, 3);
  dot(maze.gate, COLORS.coral, 3.2);
  dot(state.player, '#fff7de', 4.7); dot(state.player, '#da8b3d', 3.3);
  const percentage = mappedPercent(maze);
  context.fillStyle = '#e5e5d4'; context.fillRect(drawX + 1, drawY + height + 15, width - 2, 4);
  context.fillStyle = COLORS.teal; context.fillRect(drawX + 1, drawY + height + 15, (width - 2) * percentage / 100, 4);
  return percentage;
}
