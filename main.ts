// Point-and-click entry packager: mkdir the output dir, copy game/ and
// screenshots/ into it, build the dossier with buildDossier and save it
// as dossier.json, then print one summary line. Only mkdir / copy /
// write — nothing is ever deleted, moved, or re-permissioned, and a
// buildDossier error is left to propagate.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
function tallyFiles(folder: string): number {
  let total = 0;
  for (const item of readdirSync(folder, { withFileTypes: true })) {
    total += item.isDirectory() ? tallyFiles(join(folder, item.name)) : 1;
  }
  return total;
}
const gameOut = join(outDir, 'game');
const shotsOut = join(outDir, 'screenshots');

mkdirSync(outDir, { recursive: true });
mkdirSync(gameOut, { recursive: true });
cpSync(join(repoRoot, 'game'), gameOut, { recursive: true });

mkdirSync(shotsOut, { recursive: true });
const shotsIn = join(repoRoot, 'screenshots');
if (existsSync(shotsIn)) {
  cpSync(shotsIn, shotsOut, { recursive: true });
}

const dossierBytes = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossierBytes);
console.log(`done output=${outDir} game_files=${tallyFiles(gameOut)} screenshots=${tallyFiles(shotsOut)} dossier_bytes=${dossierBytes.length}`);
