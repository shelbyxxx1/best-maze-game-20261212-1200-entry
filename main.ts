import { cpSync, lstatSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repository = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
if (output === repository || ['game', 'screenshots', 'vendor'].some(directory => output === join(repository, directory) || output.startsWith(`${join(repository, directory)}/`))) {
  throw new Error('The output directory must not overwrite entry source files.');
}
mkdirSync(output, { recursive: true });
for (const directory of ['game', 'screenshots']) {
  cpSync(join(repository, directory), join(output, directory), {
    recursive: true,
    filter: source => {
      const stat = lstatSync(source);
      if (!stat.isFile() && !stat.isDirectory()) throw new Error('Only plain entry files and directories may be copied.');
      return true;
    },
  });
}
const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(output, 'dossier.json'), dossier);
console.log(`PRISM GARDEN: game, four scenes, and deterministic dossier (${dossier.byteLength} bytes) written.`);
