import { neighbors } from './maze.js';

export function createShades(maze) {
  return maze.shadeStarts.map((start, index) => {
    let current = { ...start };
    const outbound = [{ ...start }];
    for (let step = 0; step < 5; step++) {
      const options = neighbors(maze, current, false).filter(next => outbound.length < 2 || next.x !== outbound[outbound.length - 2].x || next.y !== outbound[outbound.length - 2].y);
      if (!options.length) break;
      current = options[(index + step) % options.length];
      outbound.push(current);
    }
    const path = [...outbound, ...outbound.slice(1, -1).reverse()];
    return { x: start.x, y: start.y, phase: index * 0.4, path, progress: 0, speed: 1.1 + index * 0.12 };
  });
}

export function updateShades(state, delta) {
  for (const shade of state.shades) {
    shade.progress = (shade.progress + delta * shade.speed) % shade.path.length;
    const index = Math.floor(shade.progress);
    const next = shade.path[(index + 1) % shade.path.length];
    const fraction = shade.progress - index;
    shade.x = shade.path[index].x + (next.x - shade.path[index].x) * fraction;
    shade.y = shade.path[index].y + (next.y - shade.path[index].y) * fraction;
    if (state.player.invulnerable <= 0 && Math.hypot(shade.x - state.player.drawX, shade.y - state.player.drawY) < 0.65) {
      const player = state.player;
      state.seconds += 10;
      Object.assign(player, player.checkpoint, { drawX: player.checkpoint.x, drawY: player.checkpoint.y, moving: false, invulnerable: 2, flash: 0.8 });
      state.route = [];
      state.toast = { text: 'A Shade! Back to your flag · +10 seconds', seconds: 3 };
      state.sound.play('thorn');
    }
  }
}
