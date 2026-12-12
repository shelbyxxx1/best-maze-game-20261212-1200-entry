# PRISM GARDEN — Bend the Dawn
[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/shelbyxxx1/best-maze-game-20261212-1200-entry/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/shelbyxxx1/best-maze-game-20261212-1200-entry/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

A little glass fox restores dawn to five sunlit hedge mazes: gather three Sun Shards, turn the garden mirrors, and bend a rainbow into the Dawn Gate. Explore an unfolding map, trade time for a compass hint, and choose between thorny detours, a brass-key shortcut, and patrolling Shades. Everything is drawn and synthesized locally, with no assets, dependencies, or network requests.

## How to play
- **Move:** WASD or arrow keys; hold Shift to dash. Click a reachable tile to walk there; hover for a dotted route.
- **Mirrors:** stand beside one and press Q / E, or click an adjacent mirror, to rotate it 45°.
- **Chalk:** C or right-click leaves a limited route marker. H reveals the nearest objective's route and adds 15 seconds.
- **Hazards:** thorns cost 5 seconds and knock you back; Shades cost 10 seconds and return you to your last checkpoint flag. A brass key opens vine-gate shortcuts; every garden is also solvable without them.
- **Finish:** collect all three shards, light the gate crystal with the beam, then walk through the coral Dawn Gate.
- **Other:** P / Escape pauses, R restarts the garden, M mutes. Help and all menus work with the mouse; Enter starts or continues.

## Run it
Serve the static game with `python3 -m http.server 8123 --directory game`, then open `http://localhost:8123/` (the served `game/index.html`) in desktop Chrome. No build or package installation is needed.

Build the submission with `MAKEFUN_OUTPUT_DIR=out node main.ts`. Node 22 with built-in TypeScript support or newer is required; the output defaults to `/output` when the environment variable is unset. The program writes inside that directory without deleting the directory itself.

The fixed-seed, playable demonstration scenes are `?scene=garden`, `?scene=title`, `?scene=deep`, and `?scene=dawn`. Their clocks and animation frames hold still until the first gameplay input; the normal page starts at the title. The read-only `window.__prism` snapshot exposes gameplay state for browser checks.
