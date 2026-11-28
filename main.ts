// Gobble Escape — the hand-in program for the make.fun turkey escape bounty.
// Node 22, standard library only. It copies this repository's game/ and
// screenshots/ beside this file into the output directory and writes the
// dossier the judge reads, using the vendored make.fun library.

import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const gameSource = join(repoRoot, 'game');
const shotsSource = join(repoRoot, 'screenshots');
const gameTarget = join(outDir, 'game');
const shotsTarget = join(outDir, 'screenshots');

mkdirSync(outDir, { recursive: true });
if (existsSync(gameTarget)) rmSync(gameTarget, { recursive: true, force: true });
if (existsSync(shotsTarget)) rmSync(shotsTarget, { recursive: true, force: true });
cpSync(gameSource, gameTarget, { recursive: true });
mkdirSync(shotsTarget, { recursive: true });
if (existsSync(shotsSource)) cpSync(shotsSource, shotsTarget, { recursive: true });

// The dossier is rebuilt from the copied files, so what the scorer checks
// is exactly what this program wrote. Caps match the gate's own limits.
import { writeFileSync } from 'node:fs';

writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
