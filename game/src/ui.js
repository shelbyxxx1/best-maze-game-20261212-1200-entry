import { PALETTE as COLORS, clockText } from './config.js';
import { mappedPercent } from './maze.js';
import { drawMinimap } from './minimap.js';
import { diamond, drawFox, drawStar, line, rounded, text } from './render.js';

export function drawButton(context, state, label, drawX, drawY, width, height, action, style = 'primary') {
  const hovered = state.pointer.x >= drawX && state.pointer.x <= drawX + width && state.pointer.y >= drawY && state.pointer.y <= drawY + height;
  const primary = style === 'primary';
  const fill = primary ? (hovered ? '#27796c' : COLORS.teal) : (hovered ? '#eee9d7' : '#fffbed');
  rounded(context, drawX, drawY + 3, width, height, 10, '#345b3f10');
  rounded(context, drawX, drawY, width, height, 10, fill, primary ? null : '#d4d8c4');
  text(context, label, drawX + width / 2, drawY + height / 2 + 5, height > 42 ? 17 : 13, primary ? '#fffbee' : COLORS.ink, 'bold', 'center');
  state.buttons.push({ x: drawX, y: drawY, width, height, action, label });
}

function drawHeader(context, state) {
  diamond(context, 45, 32, 15, COLORS.aqua);
  line(context, [{ x: 45, y: 17 }, { x: 45, y: 47 }], '#f8ce71', 2);
  text(context, 'PRISM GARDEN', 73, 40, 25, COLORS.ink, 'bold');
  text(context, 'B E N D   T H E   D A W N', 309, 39, 11, '#7b8e78', 'bold');
  text(context, 'A DAYLIGHT MAZE ADVENTURE', 1046, 38, 11, COLORS.muted, 'bold', 'right');
  drawButton(context, state, state.mode === 'help' ? 'CLOSE' : '?  HELP', 1074, 20, 78, 30, () => state.mode === 'help' ? state.closeHelp() : state.showHelp(), 'secondary');
  drawButton(context, state, state.sound.muted ? 'M  OFF' : 'M  ON', 1164, 20, 84, 30, () => state.sound.toggle(), 'secondary');
}

function hudStat(context, label, value, drawX, color = COLORS.ink) {
  text(context, label, drawX, 96, 10, '#77877b', 'bold');
  text(context, value, drawX, 126, 26, color, 'bold');
}

function drawHUD(context, state) {
  rounded(context, 29, 76, 1220, 68, 12, '#fffcef', '#dedfcb');
  [166, 295, 417, 545, 719, 870, 1024].forEach(drawX => line(context, [{ x: drawX, y: 88 }, { x: drawX, y: 132 }], '#e3e4d3'));
  hudStat(context, 'LEVEL', `${String(state.levelIndex + 1).padStart(2, '0')} / 05`, 48);
  hudStat(context, 'TIME', clockText(state.seconds), 187);
  hudStat(context, 'PAR', clockText(state.level.par), 317, '#7b8975');
  hudStat(context, 'STEPS', String(state.steps).padStart(3, '0'), 440);
  text(context, 'SUN SHARDS', 566, 96, 10, '#77877b', 'bold');
  for (let shard = 0; shard < 3; shard++) diamond(context, 578 + shard * 30, 117, 11, shard < state.shards ? COLORS.amber : '#e1e3d2', shard < state.shards ? '#c69130' : '#cbd2bf');
  text(context, `${state.shards}/3`, 666, 124, 17, COLORS.ink, 'bold');
  hudStat(context, 'SCORE', String(state.score).padStart(5, '0'), 741);
  hudStat(context, 'CHALK', `${state.player.chalkLeft} / 6`, 893);
  text(context, 'DASH / SHIFT', 1046, 96, 10, '#77877b', 'bold');
  rounded(context, 1046, 111, 99, 9, 4, '#e1e6d3');
  rounded(context, 1046, 111, Math.max(1, state.player.stamina * 0.99), 9, 4, COLORS.aqua);
  if (['playing', 'paused'].includes(state.mode)) drawButton(context, state, state.mode === 'paused' ? '▶' : 'Ⅱ', 1170, 94, 52, 32, () => state.togglePause(), 'secondary');
  else text(context, state.mode === 'help' ? 'HELP' : 'DAWN', 1196, 117, 11, '#89977b', 'bold', 'center');
  text(context, `GARDEN ${String(state.levelIndex + 1).padStart(2, '0')}  /  ${state.level.name.toUpperCase()}`, 34, 166, 12, COLORS.ink, 'bold');
  text(context, 'EXPLORE  ·  REFLECT  ·  RESTORE', 901, 166, 10, '#82917a', 'bold', 'right');
}

function drawSidebar(context, state) {
  rounded(context, 933, 179, 316, 230, 13, '#fffcef', '#dcdccb');
  text(context, 'MINIMAP', 954, 207, 15, COLORS.ink, 'bold');
  text(context, 'A map made by you', 1227, 207, 11, '#86917e', 'normal', 'right');
  const mapped = drawMinimap(context, state);
  text(context, `${mapped}% MAPPED`, 954, 399, 12, COLORS.teal, 'bold');
  text(context, '● you   ◆ shard   ● gate', 1227, 399, 10, '#7d8f77', 'normal', 'right');
  rounded(context, 933, 422, 316, 125, 13, '#f3ecd7', '#e1d8bc');
  text(context, 'YOUR NEXT LITTLE MIRACLE', 953, 444, 10, '#9a8653', 'bold');
  const heading = state.gateOpen ? 'The dawn is yours.' : state.shards === 2 ? 'One shard to sunrise.' : state.shards === 3 ? 'Let the light through.' : 'Gather the sunlight.';
  text(context, heading, 953, 473, 22, COLORS.ink, 'bold');
  const status = state.gateOpen ? '✓  Gate open — walk into the arch' : state.beam.hitGate ? '✓  Rainbow aligned · gate crystal lit' : `↻  Align ${state.maze.mirrors.length} garden mirror${state.maze.mirrors.length > 1 ? 's' : ''}`;
  text(context, status, 953, 498, 13, COLORS.teal, 'bold');
  text(context, state.shards < 3 ? `${3 - state.shards} Sun Shard${state.shards < 2 ? 's' : ''} left. Leave no light behind.` : 'Three shards gathered. Follow your beam.', 953, 524, 12, '#7d866c');
  text(context, 'PACK LIGHT. GO FAR.', 939, 575, 11, '#7d8c75', 'bold');
  if (state.mode === 'playing') {
    drawButton(context, state, `C   CHALK  ·  ${state.player.chalkLeft}`, 934, 588, 151, 39, () => state.chalk(), 'secondary');
    drawButton(context, state, 'H   HINT  +15s', 1097, 588, 151, 39, () => state.useHint(), 'secondary');
  } else {
    text(context, `CHALK  ·  ${state.player.chalkLeft} LEFT`, 939, 611, 12, '#8d977f', 'bold');
    text(context, 'COMPASS  ·  +15s', 1100, 611, 12, '#8d977f', 'bold');
  }
  if (state.maze.key) {
    rounded(context, 934, 638, 314, 31, 8, '#f0e8cf');
    text(context, state.hasKey ? '⚿  BRASS KEY FOUND · shortcut open' : '⚿  BRASS KEY · opens the vine shortcut', 950, 658, 12, '#a17a31', 'bold');
  } else {
    text(context, state.levelIndex >= 2 ? 'Thorns +5s. A chalk mark remembers.' : 'Turn a mirror. Change your way.', 940, 657, 12, '#8a927b', 'italic', 'left', 'Georgia, serif');
  }
  line(context, [{ x: 935, y: 684 }, { x: 1247, y: 684 }], '#d8ddc8');
  text(context, 'WASD / ↑↓←→   move     SHIFT   dash', 938, 705, 12, COLORS.ink, 'bold');
  text(context, 'Q / E   rotate    CLICK   travel    P   pause', 938, 727, 12, '#7d8b77');
  const legend = [{ color: COLORS.amber, title: 'SUN SHARD', x: 46 }, { color: '#72aca0', title: 'TURN MIRRORS', x: 221 }, { color: COLORS.coral, title: 'DAWN GATE', x: 424 }, { color: COLORS.violet, title: 'CHALK MARKS', x: 614 }];
  for (const item of legend) {
    diamond(context, item.x, 746, 6, item.color);
    text(context, item.title, item.x + 15, 750, 10, '#6f826d', 'bold');
  }
  if (state.toast.seconds > 0) {
    rounded(context, 162, 674, 618, 33, 9, '#fff9e9ed', '#e1d5b7');
    text(context, state.toast.text, 471, 696, 14, '#876d43', 'bold', 'center');
  }
  text(context, 'A little courage. A different way home.', 34, 782, 13, '#8c967f', 'italic', 'left', 'Georgia, serif');
  text(context, state.demo ? 'FIXED MOMENT  /  PRESS A KEY TO PLAY' : 'FIVE GARDENS  /  ONE NEW DAWN', 1247, 781, 10, '#98a087', 'bold', 'right');
}

function drawTitle(context, state) {
  text(context, 'A MAZE. A FOX. A LITTLE MORNING MAGIC.', 77, 153, 12, '#7a927a', 'bold');
  text(context, 'PRISM', 70, 257, 97, COLORS.ink, 'bold');
  text(context, 'GARDEN', 70, 350, 97, COLORS.ink, 'bold');
  text(context, 'Bend the Dawn', 78, 408, 39, COLORS.coral, 'italic', 'left', 'Georgia, serif');
  text(context, 'Find the shards. Turn the mirrors.', 79, 457, 19, '#697e6b');
  text(context, 'Leave the garden brighter than you found it.', 79, 485, 19, '#697e6b');
  drawButton(context, state, 'PLAY THE GARDEN   →', 79, 530, 242, 58, () => state.startCampaign());
  drawButton(context, state, 'How to play', 335, 530, 177, 58, () => state.showHelp(), 'secondary');
  text(context, `YOUR BEST  ${String(state.best).padStart(5, '0')}`, 82, 629, 12, '#8b916e', 'bold');
  text(context, '5 handcrafted gardens  /  3 shards to sunrise', 82, 654, 13, '#929a80');
  rounded(context, 666, 128, 546, 567, 27, '#eae8d2', '#d9dcc5');
  rounded(context, 678, 140, 522, 543, 21, '#f4f0dc');
  const motif = [
    '#############', '#...#.......#', '#.#.#.#####.#', '#.#...#.....#', '#.#####.###.#',
    '#.....#...#.#', '#####.###.#.#', '#...#.....#.#', '#.#.#######.#', '#...........#',
    '#.###.#####.#', '#...#.......#', '#############',
  ];
  const tile = 37; const baseX = 699; const baseY = 159;
  motif.forEach((row, rowIndex) => [...row].forEach((symbol, colIndex) => {
    const drawX = baseX + colIndex * tile; const drawY = baseY + rowIndex * tile;
    if (symbol === '#') {
      rounded(context, drawX + 1, drawY + 3, tile - 2, tile - 1, 6, '#1b4f3f24');
      rounded(context, drawX + 1, drawY, tile - 2, tile - 3, 6, COLORS.hedge);
      rounded(context, drawX + 4, drawY + 2, tile - 8, tile - 11, 4, '#3e8268');
      line(context, [{ x: drawX + 9, y: drawY + 9 }, { x: drawX + 12, y: drawY + 7 }], '#85ad7c', 2);
      line(context, [{ x: drawX + 22, y: drawY + 21 }, { x: drawX + 25, y: drawY + 19 }], '#68a077', 2);
    }
  }));
  const spectrum = [COLORS.coral, COLORS.amber, COLORS.aqua, COLORS.violet];
  spectrum.forEach((color, index) => {
    const offset = (index - 1.5) * 3;
    line(context, [{ x: 755, y: 510 + offset }, { x: 1124 + offset, y: 510 + offset }, { x: 1124 + offset, y: 214 }, { x: 976, y: 214 + offset }], color, 3.6);
  });
  context.fillStyle = '#f8d581'; context.beginPath(); context.arc(754, 510, 14, 0, 7); context.fill();
  diamond(context, 976, 214, 16, '#f4c65c', '#c59839');
  diamond(context, 904, 363, 13, COLORS.amber, '#b98d3d');
  diamond(context, 1124, 585, 12, COLORS.amber, '#b98d3d');
  context.save(); context.shadowColor = '#716b3633'; context.shadowBlur = 16;
  context.fillStyle = '#fff9e8'; context.beginPath(); context.arc(946, 480, 81, 0, 7); context.fill(); context.restore();
  drawFox(context, 948, 493, 112, 1, state.visualTime);
  rounded(context, 856, 566, 192, 34, 17, '#fff8e7', '#d8cfaa');
  text(context, 'MEET YOUR LITTLE LIGHT', 952, 588, 11, '#9d8955', 'bold', 'center');
  text(context, 'Follow your curiosity.', 946, 735, 24, '#8b9779', 'italic', 'center', 'Georgia, serif');
  text(context, 'A SUNNY LITTLE ESCAPE', 79, 760, 11, '#a1a388', 'bold');
  text(context, 'KEYBOARD + MOUSE  /  SOUND ON', 1240, 780, 10, '#a1a388', 'bold', 'right');
}

function overlayCard(context, drawX, drawY, width, height) {
  context.fillStyle = '#f5f0d959'; context.fillRect(20, 151, 1238, 612);
  context.save(); context.shadowColor = '#345d4430'; context.shadowBlur = 36; context.shadowOffsetY = 12;
  rounded(context, drawX, drawY, width, height, 22, '#fffbed', '#d9d7bc'); context.restore();
}

function drawComplete(context, state) {
  overlayCard(context, 160, 280, 632, 370);
  text(context, 'G A R D E N   R E S T O R E D', 476, 314, 11, '#8a9a73', 'bold', 'center');
  text(context, 'You bent the dawn.', 476, 360, 38, COLORS.ink, 'bold', 'center');
  for (let index = 0; index < 3; index++) drawStar(context, 414 + index * 62, 404, index === 1 ? 26 : 22, index < state.result.stars);
  text(context, 'THREE SHARDS. ONE BEAUTIFUL WAY OUT.', 476, 450, 11, '#9a986f', 'bold', 'center');
  const stats = [{ label: 'TIME', value: clockText(state.result.seconds) }, { label: 'STEPS', value: String(state.result.steps) }, { label: 'MAPPED', value: `${state.result.mapped}%` }, { label: 'SCORE', value: `+${state.result.score}` }];
  stats.forEach((stat, index) => {
    const drawX = 245 + index * 151;
    text(context, stat.label, drawX, 489, 10, '#8b977d', 'bold', 'center');
    text(context, stat.value, drawX, 519, 26, index === 3 ? '#c29535' : COLORS.ink, 'bold', 'center');
  });
  drawButton(context, state, state.levelIndex === 4 ? 'SEE THE DAWN   →' : 'NEXT GARDEN   →', 481, 560, 270, 53, () => state.nextLevel());
  drawButton(context, state, 'Play this garden again', 200, 560, 265, 53, () => state.replayLevel(), 'secondary');
}

function drawHelp(context, state) {
  overlayCard(context, 232, 136, 816, 582);
  text(context, 'A LITTLE FIELD GUIDE', 276, 179, 11, '#a29260', 'bold');
  text(context, 'Good morning, little fox.', 276, 223, 34, COLORS.ink, 'bold');
  text(context, 'Gather 3 Sun Shards. Bend the beam into the gate crystal.', 276, 260, 17, '#6c866e');
  text(context, 'When the coral Dawn Gate opens, walk through it.', 276, 285, 17, '#6c866e');
  const controls = [
    ['WASD / ARROWS', 'Move through the hedges'], ['CLICK / HOVER', 'Walk a route / preview it'], ['SHIFT', 'Dash; stamina refills at rest'], ['Q / E · MIRROR CLICK', 'Rotate an adjacent mirror 45°'],
    ['C / RIGHT-CLICK', 'Leave a chalk mark (6 per garden)'], ['H', 'Compass path to an objective · +15s'], ['R', 'Restart this garden'], ['P / ESC · M', 'Pause or resume · mute or unmute'],
  ];
  controls.forEach(([key, action], index) => {
    const drawY = 328 + index * 31;
    text(context, key, 278, drawY, 12, COLORS.teal, 'bold'); text(context, action, 490, drawY, 14, COLORS.ink);
  });
  text(context, 'THORNS +5s + knockback   /   SHADES +10s + return to flag', 277, 599, 12, '#b27565', 'bold');
  text(context, 'Brass keys open shortcuts. A long way around always exists.', 277, 625, 13, '#8a9278');
  drawButton(context, state, 'GOT IT — LET’S FIND THE LIGHT', 277, 650, 726, 43, () => state.closeHelp());
}

function drawPause(context, state) {
  overlayCard(context, 330, 265, 620, 305);
  text(context, 'LET THE GARDEN BREATHE', 640, 310, 11, '#a39870', 'bold', 'center');
  text(context, 'A moment in the sun.', 640, 363, 36, COLORS.ink, 'bold', 'center');
  text(context, 'Your clock is resting. Your light is safe.', 640, 398, 17, '#829279', 'normal', 'center');
  drawButton(context, state, 'KEEP EXPLORING', 374, 434, 532, 50, () => state.togglePause());
  drawButton(context, state, 'Restart garden', 374, 499, 259, 38, () => state.startLevel(state.levelIndex), 'secondary');
  drawButton(context, state, 'Field guide', 648, 499, 258, 38, () => state.showHelp(), 'secondary');
}

function drawCampaign(context, state) {
  overlayCard(context, 250, 200, 780, 464);
  text(context, 'FIVE GARDENS. ONE NEW DAWN.', 640, 245, 12, '#a59a67', 'bold', 'center');
  text(context, 'You brought morning home.', 640, 309, 39, COLORS.ink, 'bold', 'center');
  for (let index = 0; index < 5; index++) drawStar(context, 532 + index * 54, 356, 18, true);
  text(context, 'TOTAL SCORE', 473, 409, 12, '#8b987e', 'bold', 'center');
  text(context, String(state.totalScore).padStart(5, '0'), 473, 453, 39, '#c1983d', 'bold', 'center');
  text(context, 'TOTAL TIME', 804, 409, 12, '#8b987e', 'bold', 'center');
  text(context, clockText(state.totalTime), 804, 453, 39, COLORS.ink, 'bold', 'center');
  text(context, 'Every wrong turn was part of the way.', 640, 502, 20, '#8f9b7b', 'italic', 'center', 'Georgia, serif');
  drawButton(context, state, 'PLAY AGAIN   →', 315, 546, 650, 57, () => state.startCampaign());
  text(context, `YOUR BEST  ${String(state.best).padStart(5, '0')}`, 640, 637, 12, '#8b987e', 'bold', 'center');
}

export function drawUI(context, state) {
  state.buttons = [];
  drawHeader(context, state);
  const titleUnderneath = state.mode === 'title' || state.mode === 'help' && state.previousMode === 'title';
  if (titleUnderneath) drawTitle(context, state);
  else { drawHUD(context, state); drawSidebar(context, state); }
  if (['complete', 'help', 'paused', 'campaign'].includes(state.mode)) state.buttons = state.buttons.filter(button => button.y < 151);
  if (state.mode === 'complete') drawComplete(context, state);
  if (state.mode === 'help') drawHelp(context, state);
  if (state.mode === 'paused') drawPause(context, state);
  if (state.mode === 'campaign') drawCampaign(context, state);
  const hover = state.buttons.some(button => state.pointer.x >= button.x && state.pointer.x <= button.x + button.width && state.pointer.y >= button.y && state.pointer.y <= button.y + button.height);
  context.canvas.style.cursor = hover ? 'pointer' : 'default';
}
