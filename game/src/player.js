import { TUNING } from './config.js';
import { cellAt, isWalkable, revealAround, sameCell } from './maze.js';

export function createPlayer(start) {
  return { ...start, drawX: start.x, drawY: start.y, fromX: start.x, fromY: start.y, moving: false, progress: 0, facing: 1, stamina: TUNING.maxStamina, trail: [], chalk: [], chalkLeft: TUNING.chalk, checkpoint: { ...start }, invulnerable: 0, flash: 0 };
}

export function beginStep(state, dx, dy) {
  const player = state.player;
  if (player.moving || !isWalkable(state.maze, player.x + dx, player.y + dy, state.hasKey)) return false;
  player.fromX = player.x;
  player.fromY = player.y;
  player.trail.push({ x: player.x, y: player.y, life: 3.5, facing: player.facing });
  if (player.trail.length > 20) player.trail.shift();
  player.x += dx;
  player.y += dy;
  if (dx) player.facing = dx;
  player.progress = 0;
  player.moving = true;
  player.dashing = state.keys.has('Shift') && player.stamina > 8;
  state.steps++;
  return true;
}

export function dropChalk(state) {
  const player = state.player;
  if (!player.chalkLeft || player.chalk.some(mark => sameCell(mark, player))) {
    state.toast = { text: player.chalkLeft ? 'This turn is already marked.' : 'Your chalk pouch is empty.', seconds: 2 };
    return;
  }
  player.chalk.push({ x: player.x, y: player.y });
  player.chalkLeft--;
  state.sound.play('chalk');
  state.toast = { text: 'A little mark for the way back.', seconds: 2 };
}

export function updatePlayer(state, delta) {
  const player = state.player;
  player.invulnerable = Math.max(0, player.invulnerable - delta);
  player.flash = Math.max(0, player.flash - delta);
  player.trail.forEach(mark => { mark.life -= delta; });
  player.trail = player.trail.filter(mark => mark.life > 0);
  player.stamina = Math.min(100, Math.max(0, player.stamina + delta * (player.moving && player.dashing ? -40 : 22)));
  if (player.moving) {
    player.progress = Math.min(1, player.progress + delta / (player.dashing ? TUNING.dashSeconds : TUNING.walkSeconds));
    const eased = player.progress * player.progress * (3 - 2 * player.progress);
    player.drawX = player.fromX + (player.x - player.fromX) * eased;
    player.drawY = player.fromY + (player.y - player.fromY) * eased;
    if (player.progress === 1) {
      player.moving = false;
      revealAround(state.maze, player);
      state.onArrival();
    }
    return;
  }
  const held = state.keys;
  let dx = Number(held.has('ArrowRight') || held.has('d')) - Number(held.has('ArrowLeft') || held.has('a'));
  let dy = Number(held.has('ArrowDown') || held.has('s')) - Number(held.has('ArrowUp') || held.has('w'));
  if (dx) dy = 0;
  if (dx || dy) {
    state.route = [];
    beginStep(state, dx, dy);
  } else if (state.route.length) {
    const next = state.route.shift();
    if (!beginStep(state, next.x - player.x, next.y - player.y)) state.route = [];
  }
}

export function applyThorn(state) {
  const player = state.player;
  if (cellAt(state.maze, player.x, player.y) !== 'T' || player.invulnerable > 0) return;
  state.seconds += 5;
  player.flash = 0.65;
  player.invulnerable = 1.1;
  player.x = player.fromX;
  player.y = player.fromY;
  player.drawX = player.x;
  player.drawY = player.y;
  player.moving = false;
  state.route = [];
  state.toast = { text: 'Ouch! Thorns · +5 seconds', seconds: 2.5 };
  state.sound.play('thorn');
}
