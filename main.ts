// Ember Tide — Dawn Pier: hand-in program for best-fishing-game-20261213-1200.
//
// The entry is a static browser game. This program copies game/ and
// screenshots/ from beside itself into the output directory (/output in the
// grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json there with
// buildDossier from the vendored make.fun library, byte for byte the way the
// scorer rebuilds it. Node 22 standard library only, no network, and the
// same bytes on every run: copies are sorted and nothing embeds a timestamp.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps: only text_max_bytes shapes the dossier bytes; the rest
// refuse an entry the scorer would refuse, so passing them fails loudly here
// instead of silently there.
const gateCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTreeSorted(from: string, to: string): number {
  mkdirSync(to, { recursive: true });
  let files = 0;
  for (const entry of readdirSync(from, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) files += copyTreeSorted(src, dst);
    else if (entry.isFile()) {
      cpSync(src, dst);
      files++;
    }
  }
  return files;
}

function treeBytes(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    total += entry.isDirectory() ? treeBytes(path) : statSync(path).size;
  }
  return total;
}

mkdirSync(outputDir, { recursive: true });
const gameFiles = copyTreeSorted(join(repoRoot, "game"), join(outputDir, "game"));
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
const shotFiles = existsSync(join(repoRoot, "screenshots"))
  ? copyTreeSorted(join(repoRoot, "screenshots"), join(outputDir, "screenshots"))
  : 0;

try {
  const dossier = buildDossier(outputDir, gateCaps);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log(
    `ember-tide: ${gameFiles} game files (${treeBytes(join(outputDir, "game"))} bytes), ` +
      `${shotFiles} screenshots, dossier.json ${dossier.length} bytes -> ${outputDir}`,
  );
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`ember-tide: dossier refused (${err.limit ?? "rule"}): ${err.message}`);
    console.error("Check screenshot count/size and game/ limits, then run again.");
  }
  throw err;
}
