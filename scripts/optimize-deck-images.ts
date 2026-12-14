/**
 * Converts card art into the small WebP files the game ships.
 *
 *   node scripts/optimize-deck-images.ts <source-dir> <deck-id>
 *
 * Every .gif, .png, .jpg or .webp in <source-dir> is written to
 * src/assets/decks/<deck-id>/<name>.webp, keeping animation. Cards show at
 * about 100–200 CSS px, so stills are capped at 400px (sharp on 2x screens) and
 * animations at 320px, where frame count makes every pixel expensive.
 */
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const MAX_STILL_SIZE = 400;
const MAX_ANIMATED_SIZE = 320;
const [sourceDir, deckId] = process.argv.slice(2);

if (!sourceDir || !deckId) {
  console.error("Usage: node scripts/optimize-deck-images.ts <source-dir> <deck-id>");
  process.exit(1);
}

const outDir = path.join(import.meta.dirname, "..", "src", "assets", "decks", deckId);
await mkdir(outDir, { recursive: true });

for (const file of (await readdir(sourceDir)).sort()) {
  if (!/\.(gif|png|jpe?g|webp)$/i.test(file)) continue;
  const input = path.join(sourceDir, file);
  const output = path.join(outDir, `${path.parse(file).name}.webp`);
  const { pages = 1 } = await sharp(input, { animated: true }).metadata();
  const maxSize = pages > 1 ? MAX_ANIMATED_SIZE : MAX_STILL_SIZE;
  const info = await sharp(input, { animated: true })
    .resize(maxSize, maxSize, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 75, effort: 4 })
    .toFile(output);
  console.log(
    `${file} -> ${path.relative(process.cwd(), output)} (${Math.round(info.size / 1024)} KB)`,
  );
}
