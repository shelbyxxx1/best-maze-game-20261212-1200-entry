import { findPath } from './maze.js';
import { rotateMirror } from './beam.js';

export function installInput(canvas, state) {
  const wake = () => { state.sound.unlock(); state.demo = false; canvas.focus({ preventScroll: true }); };
  const position = event => {
    const bounds = canvas.getBoundingClientRect();
    return { x: (event.clientX - bounds.left) * 1280 / bounds.width, y: (event.clientY - bounds.top) * 800 / bounds.height };
  };
  window.addEventListener('keydown', event => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(key) && key !== 'Tab') event.preventDefault();
    wake();
    if (key === 'm' && !event.repeat) { state.sound.toggle(); return; }
    if (state.mode === 'help') {
      if (['Escape', 'Enter', 'p'].includes(key)) state.closeHelp();
      return;
    }
    if (['p', 'Escape'].includes(key) && !event.repeat) { state.togglePause(); return; }
    if (key === 'Enter' && !event.repeat) {
      if (state.mode === 'title' || state.mode === 'campaign') state.startCampaign();
      else if (state.mode === 'complete') state.nextLevel();
      else if (state.mode === 'paused') state.togglePause();
      return;
    }
    if (state.mode !== 'playing') return;
    state.keys.add(key);
    if (event.repeat) return;
    if (key === 'q' || key === 'e') rotateMirror(state, key === 'q' ? -1 : 1);
    if (key === 'c') state.chalk();
    if (key === 'h') state.useHint();
    if (key === 'r') state.startLevel(state.levelIndex);
  });
  window.addEventListener('keyup', event => {
    state.keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
  });
  window.addEventListener('blur', () => {
    state.keys.clear();
    if (state.mode === 'playing' && !state.demo) state.togglePause();
  });
  canvas.addEventListener('pointermove', event => {
    state.pointer = position(event);
    if (state.mode !== 'playing' || !state.layout) return;
    const tile = { x: Math.floor((state.pointer.x - state.layout.x) / state.layout.tile), y: Math.floor((state.pointer.y - state.layout.y) / state.layout.tile) };
    state.hoverPath = findPath(state.maze, state.player, tile, state.hasKey);
  });
  canvas.addEventListener('pointerleave', () => { state.hoverPath = []; state.pointer = { x: -1, y: -1 }; });
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    wake();
    const point = position(event);
    const button = [...state.buttons].reverse().find(item => point.x >= item.x && point.x <= item.x + item.width && point.y >= item.y && point.y <= item.y + item.height);
    if (button) { button.action(); return; }
    if (state.mode !== 'playing') return;
    const tile = { x: Math.floor((point.x - state.layout.x) / state.layout.tile), y: Math.floor((point.y - state.layout.y) / state.layout.tile) };
    const mirror = state.maze.mirrors.find(item => item.x === tile.x && item.y === tile.y);
    if (mirror && rotateMirror(state, 1, mirror)) return;
    if (!state.player.moving) state.route = findPath(state.maze, state.player, tile, state.hasKey).slice(1);
  });
  canvas.addEventListener('contextmenu', event => {
    event.preventDefault(); wake();
    if (state.mode === 'playing') state.chalk();
  });
}
