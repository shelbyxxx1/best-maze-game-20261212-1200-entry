import { PALETTE as COLORS, VIEW, mazeLayout } from './config.js';
import { cellKey, sameCell } from './maze.js';

export function rounded(context, drawX, drawY, width, height, radius, fill, stroke = null) {
  context.beginPath();
  context.roundRect(drawX, drawY, width, height, radius);
  if (fill) { context.fillStyle = fill; context.fill(); }
  if (stroke) { context.strokeStyle = stroke; context.lineWidth = 1; context.stroke(); }
}

export function text(context, content, drawX, drawY, size = 16, color = COLORS.ink, weight = 'normal', align = 'left', family = '"Trebuchet MS", Arial, sans-serif') {
  context.font = `${weight} ${size}px ${family}`;
  context.fillStyle = color;
  context.textAlign = align;
  context.textBaseline = 'alphabetic';
  context.fillText(content, drawX, drawY);
}

export function line(context, points, color, width = 1) {
  if (!points.length) return;
  context.beginPath();
  context.moveTo(points[0].x, points[0].y);
  points.slice(1).forEach(point => context.lineTo(point.x, point.y));
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.stroke();
}

export function diamond(context, drawX, drawY, size, color = COLORS.amber, outline = null) {
  context.beginPath();
  context.moveTo(drawX, drawY - size);
  context.lineTo(drawX + size * 0.7, drawY);
  context.lineTo(drawX, drawY + size);
  context.lineTo(drawX - size * 0.7, drawY);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  if (outline) { context.strokeStyle = outline; context.lineWidth = 1.5; context.stroke(); }
  line(context, [{ x: drawX, y: drawY - size * 0.6 }, { x: drawX - size * 0.36, y: drawY }], '#fff9dc', 1.3);
}

export function drawStar(context, drawX, drawY, radius, filled = true) {
  context.beginPath();
  for (let point = 0; point < 10; point++) {
    const angle = -Math.PI / 2 + point * Math.PI / 5;
    const reach = point % 2 ? radius * 0.46 : radius;
    const px = drawX + Math.cos(angle) * reach;
    const py = drawY + Math.sin(angle) * reach;
    if (point === 0) context.moveTo(px, py); else context.lineTo(px, py);
  }
  context.closePath();
  context.fillStyle = filled ? COLORS.amber : '#dce0d1';
  context.fill();
  context.strokeStyle = filled ? '#d4972b' : '#c8d1c0';
  context.lineWidth = 1.5;
  context.stroke();
}

export function drawFox(context, drawX, drawY, size = 38, facing = 1, time = 0) {
  context.save();
  context.translate(drawX, drawY);
  context.scale(size / 38 * facing, size / 38);
  context.fillStyle = '#244d3a20';
  context.beginPath(); context.ellipse(-1, 12, 21, 7, 0, 0, Math.PI * 2); context.fill();
  context.shadowColor = '#a7642730'; context.shadowBlur = 4; context.shadowOffsetY = 2;
  context.beginPath();
  context.moveTo(-5, 7);
  context.bezierCurveTo(-25, 10, -30, -5 + Math.sin(time) * 2, -26, -16);
  context.bezierCurveTo(-12, -14, -9, -5, -5, 7);
  context.fillStyle = '#e39a3d'; context.fill();
  context.shadowBlur = 0; context.shadowOffsetY = 0;
  context.beginPath(); context.moveTo(-26, -16); context.lineTo(-14, -10); context.lineTo(-23, -3); context.closePath();
  context.fillStyle = '#fffce9'; context.fill();
  diamond(context, -24, -12, 4.5, COLORS.aqua);
  line(context, [{ x: -23, y: -16 }, { x: -19, y: -11 }], COLORS.violet, 1.5);
  context.fillStyle = '#eaa84b';
  context.beginPath(); context.ellipse(0, 5, 12, 13, -0.3, 0, Math.PI * 2); context.fill();
  context.fillStyle = '#ad7333';
  rounded(context, -5, 12, 5, 7, 2, '#ad7333'); rounded(context, 6, 10, 5, 7, 2, '#ad7333');
  context.beginPath(); context.moveTo(0, -12); context.lineTo(-5, -25); context.lineTo(7, -18); context.lineTo(16, -24); context.lineTo(18, -9); context.closePath();
  context.fillStyle = '#d38c36'; context.fill();
  context.beginPath(); context.moveTo(-2, -21); context.lineTo(1, -13); context.lineTo(5, -16); context.closePath(); context.fillStyle = '#634b41'; context.fill();
  context.beginPath(); context.moveTo(14, -20); context.lineTo(10, -14); context.lineTo(15, -11); context.closePath(); context.fill();
  context.beginPath(); context.moveTo(-1, -12); context.quadraticCurveTo(10, -20, 19, -9); context.lineTo(17, -1); context.lineTo(8, 5); context.lineTo(-2, -3); context.closePath();
  context.fillStyle = '#efb754'; context.fill();
  context.beginPath(); context.moveTo(-1, -5); context.lineTo(8, 0); context.lineTo(18, -5); context.lineTo(9, 7); context.lineTo(3, 12); context.lineTo(-1, 7); context.closePath();
  context.fillStyle = '#fff9e7'; context.fill();
  context.fillStyle = '#253e37';
  context.beginPath(); context.arc(3, -7, 1.65, 0, Math.PI * 2); context.arc(13, -8, 1.65, 0, Math.PI * 2); context.fill();
  context.beginPath(); context.moveTo(7, -1); context.lineTo(11, -1); context.lineTo(9, 2); context.closePath(); context.fill();
  line(context, [{ x: -7, y: 0 }, { x: -4, y: -8 }, { x: -1, y: -5 }], '#fff4c8', 1);
  context.restore();
}

export function drawBackground(context, state) {
  context.clearRect(0, 0, VIEW.width, VIEW.height);
  context.fillStyle = COLORS.paper;
  context.fillRect(0, 0, VIEW.width, VIEW.height);
  const light = context.createRadialGradient(520, 280, 100, 600, 350, 850);
  light.addColorStop(0, '#fffef500'); light.addColorStop(1, '#e2d7b92b');
  context.fillStyle = light; context.fillRect(0, 0, 1280, 800);
  context.fillStyle = '#a59c7820';
  for (let row = 12; row < 800; row += 19) {
    for (let col = 8; col < 1280; col += 23) context.fillRect(col + row % 7, row, 0.7, 0.7);
  }
  line(context, [{ x: 30, y: 65 }, { x: 1250, y: 65 }], '#d9d9c7');
  for (let mote = 0; mote < 18; mote++) {
    const drawX = (mote * 137.3 + Math.sin(state.visualTime * 0.17 + mote) * 18) % 1280;
    const drawY = (mote * 93.7 + state.visualTime * 3) % 800;
    context.save(); context.translate(drawX, drawY); context.rotate(mote + state.visualTime * 0.1);
    context.fillStyle = '#9cab6f28'; context.beginPath(); context.ellipse(0, 0, 3.2, 1.3, 0, 0, 7); context.fill(); context.restore();
  }
}

function drawHedge(context, drawX, drawY, tile, seen, col, row) {
  rounded(context, drawX + 1, drawY + 3, tile - 1, tile - 1, 5, seen ? '#264e3d24' : '#667d5a0d');
  rounded(context, drawX + 0.7, drawY + 0.5, tile - 1.4, tile - 2, 5, seen ? COLORS.hedge : '#c8d5c1');
  rounded(context, drawX + 2.5, drawY + 1.5, tile - 5, tile - 7, 4, seen ? COLORS.hedgeTop : '#d1dcc8');
  for (let leaf = 0; leaf < 5; leaf++) {
    const hash = ((col + 13) * 177 + (row + 7) * 137 + leaf * 83) % 997;
    const px = drawX + 5 + hash % Math.max(1, tile - 10);
    const py = drawY + 5 + (hash * 17 % Math.max(1, tile - 12));
    context.fillStyle = seen ? (leaf % 2 ? '#75a777' : '#4b8b6e') : '#b7c9af';
    context.beginPath(); context.ellipse(px, py, tile * 0.067, tile * 0.032, hash, 0, 7); context.fill();
  }
}

function drawSun(context, drawX, drawY, tile, time) {
  context.save(); context.translate(drawX, drawY);
  context.shadowColor = '#f5c34c'; context.shadowBlur = 18;
  context.fillStyle = '#f2c664'; context.beginPath(); context.arc(0, 0, tile * 0.35, 0, 7); context.fill();
  context.shadowBlur = 0;
  context.strokeStyle = '#b98026'; context.lineWidth = 1.5;
  context.beginPath(); context.arc(0, 0, tile * 0.25, 0, 7); context.stroke();
  for (let ray = 0; ray < 8; ray++) {
    const angle = ray * Math.PI / 4 + Math.sin(time * 0.2) * 0.05;
    line(context, [{ x: Math.cos(angle) * tile * 0.4, y: Math.sin(angle) * tile * 0.4 }, { x: Math.cos(angle) * tile * 0.48, y: Math.sin(angle) * tile * 0.48 }], '#c69336', 2);
  }
  diamond(context, 0, 0, tile * 0.13, '#fff5c7');
  context.restore();
}

function drawBeam(context, state, layout) {
  const { tile, x: baseX, y: baseY } = layout;
  const points = state.beam.points.map(point => ({ x: baseX + (point.x + 0.5) * tile, y: baseY + (point.y + 0.5) * tile }));
  context.save();
  context.globalAlpha = 0.23;
  context.shadowColor = '#f2ba6a'; context.shadowBlur = 12;
  line(context, points, '#ffcf8f', tile * 0.52);
  context.globalAlpha = 1; context.shadowBlur = 0;
  const spectrum = ['#ed806b', '#f2c450', '#75c5af', '#a28cd6'];
  for (let index = 0; index < points.length - 1; index++) {
    const from = points[index]; const to = points[index + 1];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    if (!length) continue;
    const nx = -(to.y - from.y) / length; const ny = (to.x - from.x) / length;
    spectrum.forEach((color, band) => {
      const offset = (band - 1.5) * tile * 0.064;
      line(context, [{ x: from.x + nx * offset, y: from.y + ny * offset }, { x: to.x + nx * offset, y: to.y + ny * offset }], color, tile * 0.072);
    });
    context.setLineDash([3, 17]); context.lineDashOffset = -state.visualTime * 23;
    line(context, [from, to], '#fffce5', 1.3);
    context.setLineDash([]);
    for (let sparkle = 0; sparkle < Math.floor(length / 65); sparkle++) {
      const fraction = (sparkle * 0.217 + state.visualTime * 0.04) % 1;
      const px = from.x + (to.x - from.x) * fraction; const py = from.y + (to.y - from.y) * fraction;
      line(context, [{ x: px - 3, y: py }, { x: px + 3, y: py }], '#fffae7', 1.4);
      line(context, [{ x: px, y: py - 3 }, { x: px, y: py + 3 }], '#fffae7', 1.4);
    }
  }
  context.restore();
}

function drawGate(context, state, drawX, drawY, tile) {
  const open = state.gateOpen;
  const lit = state.beam.hitGate;
  context.save(); context.translate(drawX, drawY);
  if (lit) {
    const pulse = 1.15 + Math.sin(state.visualTime * 2.7) * 0.12;
    const glow = context.createRadialGradient(0, 0, 2, 0, 0, tile * pulse);
    glow.addColorStop(0, '#ffe8a2b0'); glow.addColorStop(1, '#ffe8a200');
    context.fillStyle = glow; context.fillRect(-tile * 1.3, -tile * 1.3, tile * 2.6, tile * 2.6);
  }
  context.fillStyle = open ? '#fffbe0' : '#f6d5b9';
  context.beginPath(); context.arc(0, -tile * 0.1, tile * 0.34, Math.PI, 0); context.lineTo(tile * 0.34, tile * 0.38); context.lineTo(-tile * 0.34, tile * 0.38); context.fill();
  context.strokeStyle = COLORS.coral; context.lineWidth = tile * 0.12;
  context.beginPath(); context.moveTo(-tile * 0.42, tile * 0.4); context.lineTo(-tile * 0.42, -tile * 0.1); context.arc(0, -tile * 0.1, tile * 0.42, Math.PI, 0); context.lineTo(tile * 0.42, tile * 0.4); context.stroke();
  if (open) {
    line(context, [{ x: -tile * 0.36, y: 0 }, { x: -tile * 0.56, y: tile * 0.3 }], '#bf7861', 2);
    line(context, [{ x: tile * 0.36, y: 0 }, { x: tile * 0.56, y: tile * 0.3 }], '#bf7861', 2);
  } else {
    line(context, [{ x: -tile * 0.22, y: tile * 0.32 }, { x: -tile * 0.22, y: -tile * 0.1 }], '#d2a78b', 2);
    line(context, [{ x: tile * 0.22, y: tile * 0.32 }, { x: tile * 0.22, y: -tile * 0.1 }], '#d2a78b', 2);
  }
  context.fillStyle = '#f1bd55'; context.beginPath(); context.arc(0, -tile * 0.55, tile * 0.19, 0, 7); context.fill();
  diamond(context, 0, -tile * 0.06, tile * 0.2, lit ? '#fff9cd' : '#b99cd8', lit ? '#e8b954' : '#8b6eb0');
  rounded(context, -62, -tile * 0.83 - 15, 124, 22, 7, COLORS.ivory, '#e3d5b8');
  text(context, 'DAWN GATE', 0, -tile * 0.83 + 0.5, 12, '#a35142', 'bold', 'center');
  context.restore();
}

function drawThorns(context, drawX, drawY, tile, time) {
  context.save(); context.translate(drawX, drawY);
  context.fillStyle = '#edc5b861'; context.beginPath(); context.ellipse(0, 2, tile * 0.4, tile * 0.28, 0, 0, 7); context.fill();
  for (let index = 0; index < 4; index++) {
    const offset = (index - 1.5) * tile * 0.16;
    line(context, [{ x: offset - 3, y: tile * 0.19 }, { x: offset + 2, y: -tile * 0.16 }, { x: offset - 2, y: -tile * 0.28 }], '#9d6b73', 2);
    line(context, [{ x: offset + 1, y: -tile * 0.06 }, { x: offset + 6, y: -tile * 0.1 }], '#b47a81', 2);
  }
  text(context, '+5s', 0, tile * 0.47, 9, '#ac6b68', 'bold', 'center');
  context.restore();
}

export function drawWorld(context, state) {
  const layout = mazeLayout(state.maze);
  state.layout = layout;
  const { tile, x: baseX, y: baseY } = layout;
  rounded(context, 27, 174, 884, 546, 17, '#f0ead8', '#d7d8c2');
  rounded(context, baseX - 4, baseY - 4, state.maze.width * tile + 8, state.maze.height * tile + 8, 8, '#dedfcb');
  for (let row = 0; row < state.maze.height; row++) {
    for (let col = 0; col < state.maze.width; col++) {
      const drawX = baseX + col * tile; const drawY = baseY + row * tile;
      const seen = state.maze.seen.has(cellKey(col, row));
      context.fillStyle = seen ? '#fff9e8' : '#eeeedd'; context.fillRect(drawX, drawY, tile, tile);
      if (state.maze.grid[row][col] === '#') drawHedge(context, drawX, drawY, tile, seen, col, row);
      else {
        context.fillStyle = seen ? '#d7c89b55' : '#c7cebd33';
        context.beginPath(); context.arc(drawX + tile * 0.5, drawY + tile * 0.5, 0.75, 0, 7); context.fill();
      }
    }
  }
  const center = point => ({ x: baseX + (point.x + 0.5) * tile, y: baseY + (point.y + 0.5) * tile });
  for (const mark of state.player.trail) {
    const point = center(mark);
    point.y += tile * 0.22;
    context.save(); context.globalAlpha = Math.min(0.62, mark.life / 3.5 * 0.62);
    context.fillStyle = '#b18355';
    context.beginPath(); context.ellipse(point.x - 3, point.y + 2, 2.3, 3, 0.3, 0, 7); context.ellipse(point.x + 3, point.y - 2, 2.3, 3, 0.3, 0, 7); context.fill();
    context.beginPath(); context.arc(point.x - 5, point.y - 1.5, 1, 0, 7); context.arc(point.x - 2, point.y - 2, 1, 0, 7); context.arc(point.x + 1, point.y - 5, 1, 0, 7); context.arc(point.x + 4, point.y - 5.5, 1, 0, 7); context.fill();
    context.restore();
  }
  for (const mark of state.player.chalk) {
    const point = center(mark);
    context.strokeStyle = '#af8bcb'; context.lineWidth = 2.6; context.lineCap = 'round';
    context.beginPath(); context.arc(point.x, point.y, tile * 0.2, 0.2, Math.PI * 1.8); context.stroke();
    line(context, [{ x: point.x - 3, y: point.y - 2 }, { x: point.x + 3, y: point.y + 3 }], '#af8bcb', 2);
  }
  for (const thorn of state.maze.thorns) {
    const point = center(thorn); drawThorns(context, point.x, point.y, tile, state.visualTime);
  }
  for (const flag of state.maze.checkpoints) {
    const point = center(flag);
    line(context, [{ x: point.x - 4, y: point.y + 8 }, { x: point.x - 4, y: point.y - 10 }], '#9b915c', 2);
    context.beginPath(); context.moveTo(point.x - 3, point.y - 10); context.lineTo(point.x + 9, point.y - 7); context.lineTo(point.x - 3, point.y - 2); context.fillStyle = COLORS.aqua; context.fill();
  }
  for (const vine of state.maze.vines) {
    const point = center(vine);
    rounded(context, point.x - tile * 0.4, point.y - tile * 0.35, tile * 0.8, tile * 0.7, 4, state.hasKey ? '#d7e0b585' : '#97ac76');
    for (let index = -1; index <= 1; index++) line(context, [{ x: point.x + index * 7, y: point.y - 9 }, { x: point.x + index * 7 - 3, y: point.y + 9 }], '#4b7956', 2.5);
    if (!state.hasKey) diamond(context, point.x, point.y, 5, '#d3a444');
  }
  if (state.maze.key && !state.hasKey) {
    const point = center(state.maze.key);
    context.shadowColor = '#e8b946'; context.shadowBlur = 10;
    context.strokeStyle = '#bd8b2c'; context.lineWidth = 3;
    context.beginPath(); context.arc(point.x - 4, point.y - 3, 5, 0, 7); context.stroke();
    line(context, [{ x: point.x, y: point.y + 1 }, { x: point.x + 8, y: point.y + 8 }, { x: point.x + 11, y: point.y + 5 }], '#bd8b2c', 3);
    context.shadowBlur = 0;
  }
  drawBeam(context, state, layout);
  for (const mirror of state.maze.mirrors) {
    const point = center(mirror);
    context.save(); context.translate(point.x, point.y);
    context.fillStyle = '#2c655930'; context.beginPath(); context.ellipse(0, 6, tile * 0.38, tile * 0.23, 0, 0, 7); context.fill();
    context.fillStyle = '#e2c887'; context.beginPath(); context.arc(0, 0, tile * 0.36, 0, 7); context.fill();
    context.strokeStyle = '#b7964f'; context.lineWidth = 1; context.stroke();
    context.rotate(mirror.angle * Math.PI / 4);
    rounded(context, -tile * 0.35, -tile * 0.1, tile * 0.7, tile * 0.2, 3, '#e9f9ef', '#497b75');
    line(context, [{ x: -tile * 0.24, y: -tile * 0.03 }, { x: tile * 0.22, y: -tile * 0.03 }], '#72b8ae', 2);
    context.restore();
    text(context, `${mirror.angle * 45}°`, point.x, point.y + tile * 0.64, 10, '#4e7161', 'bold', 'center');
  }
  const sun = center(state.maze.sun); drawSun(context, sun.x, sun.y, tile, state.visualTime);
  for (const shard of state.maze.shards) {
    if (shard.collected) continue;
    const point = center(shard); point.y += Math.sin(state.visualTime * 2.4 + shard.x) * 2;
    context.save();
    const glow = context.createRadialGradient(point.x, point.y, 2, point.x, point.y, tile * 0.8);
    glow.addColorStop(0, '#f8c85f88'); glow.addColorStop(1, '#f8c85f00'); context.fillStyle = glow;
    context.fillRect(point.x - tile, point.y - tile, tile * 2, tile * 2);
    context.shadowColor = '#eab443'; context.shadowBlur = 13;
    diamond(context, point.x, point.y, tile * 0.3, '#eab745', '#bc8b2f');
    context.shadowBlur = 0;
    text(context, '✦', point.x + tile * 0.34, point.y - tile * 0.28, 14, '#d8aa39', 'bold');
    context.restore();
  }
  const gate = center(state.maze.gate); drawGate(context, state, gate.x, gate.y, tile);
  for (const shade of state.shades) {
    const point = center(shade); const bob = Math.sin(state.visualTime * 3 + shade.phase) * 2;
    context.save(); context.translate(point.x, point.y + bob);
    context.fillStyle = '#6f628433'; context.beginPath(); context.ellipse(0, tile * 0.3, tile * 0.34, tile * 0.13, 0, 0, 7); context.fill();
    context.beginPath(); context.moveTo(-tile * 0.32, tile * 0.22); context.bezierCurveTo(-tile * 0.4, -tile * 0.5, tile * 0.36, -tile * 0.5, tile * 0.32, tile * 0.22);
    context.lineTo(tile * 0.14, tile * 0.12); context.lineTo(0, tile * 0.25); context.lineTo(-tile * 0.16, tile * 0.13); context.closePath();
    context.fillStyle = '#a48fc2'; context.fill(); context.strokeStyle = '#80699e'; context.lineWidth = 1.5; context.stroke();
    context.fillStyle = '#fff7dc'; context.beginPath(); context.ellipse(-tile * 0.1, -tile * 0.05, 2, 3, 0, 0, 7); context.ellipse(tile * 0.11, -tile * 0.05, 2, 3, 0, 0, 7); context.fill();
    context.restore();
  }
  const preview = state.hintSeconds > 0 ? state.hintPath : state.hoverPath;
  if (preview?.length > 1 && state.mode === 'playing') {
    context.save(); context.setLineDash([1, tile * 0.26]);
    line(context, preview.map(center), state.hintSeconds > 0 ? '#e49d3d' : '#569f98a6', 3);
    context.restore();
  }
  const player = center({ x: state.player.drawX, y: state.player.drawY });
  context.save();
  if (state.player.flash > 0) {
    context.shadowColor = COLORS.coral; context.shadowBlur = 22;
    context.fillStyle = '#ee8d7144'; context.beginPath(); context.arc(player.x, player.y, tile * 0.65, 0, 7); context.fill();
  }
  context.strokeStyle = '#fff9e6'; context.lineWidth = 3;
  context.beginPath(); context.arc(player.x, player.y + 3, tile * 0.45, 0, 7); context.stroke();
  drawFox(context, player.x, player.y, tile * 1.12, state.player.facing, state.visualTime);
  context.restore();
  for (const particle of state.particles) {
    const point = center(particle);
    context.save(); context.globalAlpha = Math.min(1, particle.life / particle.maxLife);
    context.translate(point.x, point.y); context.rotate(particle.life * 2);
    if (particle.kind === 'leaf') rounded(context, -3, -1.5, 6, 3, 2, particle.color);
    else diamond(context, 0, 0, particle.size, particle.color);
    context.restore();
  }
}
