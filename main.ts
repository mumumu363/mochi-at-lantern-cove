// Mochi at Lantern Cove — hand-in program (Node 22, standard library
// only). The game is this directory's game/ folder: plain static
// files a desktop browser loads fully offline (game/index.html and
// its ES modules, no library, no network request). This program
// copies game/ and screenshots/ to /output and writes
// /output/dossier.json with the vendored make.fun library, after a
// pier-side pre-flight that names every plank of the cove and refuses
// to hand in a day with a missing rod, fish, log or shop.
//
// The screenshots show the fight, the spot choice, the catch card
// and the shop — water, line, fish, counted catch and log in frame.
// Serve the game locally with `node serve.ts`, then open
// http://localhost:8080. Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The parts of the cove, in the order a reader meets them: the page,
// the spots and gear, the dice, the fish table, the day's rules, the
// fish portraits, the scenery, the counted HUD and log, the renderer,
// the screenshot scenes, the blips, the input and the loop.
const COVE_PARTS: [string, string][] = [
  ['page', 'game/index.html'],
  ['spots', 'game/src/config.js'],
  ['dice', 'game/src/random.js'],
  ['fish', 'game/src/fish-table.js'],
  ['day', 'game/src/world.js'],
  ['portraits', 'game/src/fish-art.js'],
  ['scenery', 'game/src/scenery.js'],
  ['hud-log', 'game/src/hud.js'],
  ['renderer', 'game/src/render.js'],
  ['scenes', 'game/src/shots.js'],
  ['blips', 'game/src/sound.js'],
  ['input', 'game/src/input.js'],
  ['loop', 'game/src/main.js'],
  ['dossier', 'vendor/makefun-game.ts'],
];

function pierGate(root: string): string[] {
  const lines = COVE_PARTS.map(([label, rel]) => {
    const path = join(root, rel);
    if (!existsSync(path)) {
      throw new Error(`pier gate: ${rel} is missing — the cove cannot open without its ${label}`);
    }
    return `  ${label.padEnd(10)} ${rel} (${lstatSync(path).size.toLocaleString('en-US')} bytes)`;
  });
  const shotsDir = join(root, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort()
    : [];
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`pier gate: screenshots/ holds ${shots.length} image(s), the entry needs 3 or 4`);
  }
  for (const name of shots) {
    const bytes = lstatSync(join(shotsDir, name)).size;
    if (bytes > 262144) throw new Error(`pier gate: screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
    lines.push(`  ${'shot'.padEnd(10)} screenshots/${name} (${bytes.toLocaleString('en-US')} bytes)`);
  }
  return lines;
}

console.log('Mochi at Lantern Cove — pier gate:');
for (const line of pierGate(here)) console.log(line);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written — the day is ready to hand in.');
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
