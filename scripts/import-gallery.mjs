/*
 * Sezon klasörlerinden Galería kayıtlarını yazar:
 *   node scripts/import-gallery.mjs "/yol/BTS Sezonlar"
 *
 * Klasörde "1. Sezon", "2. Sezon", "3. Sezon" beklenir. Fotoğrafı başka
 * sezona taşıyınca yeniden çalıştırmak yeterli; kayıtları baştan yazar.
 *
 * R2'deki kopyalar webp (cwebp -q 85) ve gallery/s1, s2, s3 altında.
 */
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = "https://archivo.universomafin.workers.dev/media/photos/gallery";
const src = process.argv[2];
if (!src) {
  console.error('Kullanım: node scripts/import-gallery.mjs "<klasör>"');
  process.exit(1);
}

for (const season of [1, 2, 3]) {
  const photos = readdirSync(join(src, `${season}. Sezon`))
    .filter((f) => /\.jpe?g$/i.test(f) && !f.startsWith("._"))
    .sort()
    .map((f) => `${BASE}/s${season}/${f.replace(/\.jpe?g$/i, ".webp")}`);
  writeFileSync(
    new URL(`../src/data/gallery/s${season}.json`, import.meta.url),
    JSON.stringify({ season, photos }, null, 2) + "\n",
  );
  console.log(`sezon ${season}: ${photos.length} fotoğraf`);
}
