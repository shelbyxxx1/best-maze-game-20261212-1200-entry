export const VIEW = Object.freeze({ width: 1280, height: 800, maze: { x: 34, y: 179, width: 864, height: 530 } });

export const PALETTE = Object.freeze({
  paper: '#faf6e9', ink: '#153f3d', teal: '#17645b', hedge: '#216b5d', hedgeTop: '#367e68',
  leaf: '#82b78b', ivory: '#fffcef', line: '#d9decd', muted: '#72877d', pale: '#cad8c6',
  coral: '#e77660', amber: '#e8ad3f', violet: '#9c7ac8', path: '#f3eddb', aqua: '#68bdb1',
});

export const TUNING = Object.freeze({ walkSeconds: 0.145, dashSeconds: 0.075, revealRadius: 2.65, maxStamina: 100, chalk: 6 });

export const DIRECTIONS = Object.freeze([
  { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: -1, y: 1 },
  { x: -1, y: 0 }, { x: -1, y: -1 }, { x: 0, y: -1 }, { x: 1, y: -1 },
]);

export function mazeLayout(maze) {
  const tile = Math.floor(Math.min(VIEW.maze.width / maze.width, VIEW.maze.height / maze.height));
  return { tile, x: VIEW.maze.x + (VIEW.maze.width - maze.width * tile) / 2, y: VIEW.maze.y + (VIEW.maze.height - maze.height * tile) / 2 };
}

export function clockText(seconds) {
  const whole = Math.floor(seconds);
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
}
