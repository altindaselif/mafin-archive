/*
 * Sitenin tam yedeği: videolar, fotoğraflar, kod geçmişi, ülke sayacı.
 *
 *   node scripts/backup/backup.mjs [hedef klasör]
 *
 * Tekrar çalıştırınca yalnızca yeni ve değişen dosyalar iner. Sitede
 * silinen dosya yedekte kalır, değişenin eskisi "Old versions"e taşınır.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const REPO = path.resolve(import.meta.dirname, "../..");
const DEST = path.resolve(process.argv[2] ?? "/Volumes/Elif/Diziler/Mafin/Site Backup");
const SITE = "https://archivo.universomafin.workers.dev";
const PORT = 8799;
const p2 = (n) => String(n).padStart(2, "0");
const d = new Date();
const STAMP = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}_${p2(d.getHours())}${p2(d.getMinutes())}`;
const OLD = path.join(DEST, "Old versions", STAMP);
const problems = [];

function run(cmd, args, cwd = REPO) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd });
    let out = "";
    child.stdout.on("data", (c) => (out += c));
    child.stderr.on("data", (c) => (out += c));
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0 ? resolve(out) : reject(new Error(`${cmd} ${args[0]}: ${out.slice(-600)}`)),
    );
  });
}

async function photoList() {
  const wrangler = path.join(REPO, "node_modules/.bin/wrangler");
  const child = spawn(wrangler, ["dev", "--port", String(PORT)], {
    cwd: import.meta.dirname,
    stdio: "ignore",
  });
  try {
    for (let i = 0; i < 45; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      const res = await fetch(`http://localhost:${PORT}`).catch(() => null);
      if (res?.ok) return await res.json();
    }
    throw new Error("fotoğraf listesi alınamadı");
  } finally {
    child.kill();
  }
}

const matches = (buf, f) =>
  buf.length === f.size &&
  (f.etag.includes("-") || createHash("md5").update(buf).digest("hex") === f.etag);

async function photos() {
  // Panelden açılan klasörler 0 baytlık "gallery/" kaydı bırakıyor, dosya değil
  const files = (await photoList()).filter((f) => !(f.size === 0 && f.key.endsWith("/")));
  if (!files.length) throw new Error("fotoğraf listesi boş geldi");
  const sizeOnly = files.filter((f) => f.etag.includes("-")).length;
  const dir = path.join(DEST, "Photos");
  let fresh = 0;
  let verified = 0;
  const queue = [...files];

  async function worker() {
    for (let f; (f = queue.shift()); ) {
      const target = path.join(dir, f.key);
      try {
        if (!path.resolve(target).startsWith(dir + path.sep)) throw new Error("geçersiz ad");
        if (existsSync(target)) {
          if (matches(await readFile(target), f)) {
            verified++;
            continue;
          }
          const old = path.join(OLD, "Photos", f.key);
          await mkdir(path.dirname(old), { recursive: true });
          await rename(target, old);
        }
        const url = `${SITE}/media/photos/${f.key.split("/").map(encodeURIComponent).join("/")}`;
        let buf;
        for (let attempt = 1; ; attempt++) {
          const res = await fetch(url).catch(() => null);
          buf = res?.ok ? Buffer.from(await res.arrayBuffer()) : null;
          if (buf && matches(buf, f)) break;
          if (attempt === 3) throw new Error(`inmedi (${res?.status ?? "bağlantı yok"})`);
        }
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, buf);
        if (!matches(await readFile(target), f)) throw new Error("diske yanlış yazıldı");
        fresh++;
        verified++;
      } catch (e) {
        problems.push(`fotoğraf ${f.key}: ${e.message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  return `Fotoğraflar: ${verified}/${files.length} doğrulandı, ${fresh} yeni${sizeOnly ? ` (${sizeOnly} dosyada yalnızca boyut)` : ""}`;
}

async function videos() {
  const dir = path.join(DEST, "Videos");
  await run("rclone", ["copy", "r2:mafin-videos", dir, "--transfers", "4", "--backup-dir", path.join(OLD, "Videos")]);
  const out = await run("rclone", ["check", "r2:mafin-videos", dir, "--one-way"]);
  const matching = Number(out.match(/(\d+) matching files/)?.[1] ?? 0);
  if (!matching) throw new Error("video listesi boş");
  return `Videolar: ${matching} doğrulandı, ${out.match(/(\d+) differences/)?.[1] ?? "?"} fark${/hashes could not be checked/.test(out) ? ` (${out.match(/(\d+) hashes could not be checked/)[1]} dosyada yalnızca boyut)` : ""}`;
}

async function code() {
  const dir = path.join(DEST, "Code");
  await mkdir(dir, { recursive: true });
  const bundle = path.join(dir, `mafin-archive_${STAMP}.bundle`);
  await run("git", ["fetch", "-q", "origin"]);
  await run("git", ["bundle", "create", bundle, "--all"]);
  await run("git", ["bundle", "verify", bundle]);
  // git'e girmeyen notlar
  const notes = path.join(dir, `local-notes_${STAMP}`);
  await mkdir(notes, { recursive: true });
  for (const f of ["LAUNCH-CHECKLIST.md", "SECURITY-PLAN.md", "worker/seed.sql"]) {
    if (existsSync(path.join(REPO, f))) await copyFile(path.join(REPO, f), path.join(notes, path.basename(f)));
  }
  const dirty = (await run("git", ["status", "--short"])).trim();
  return `Kod: bütün geçmiş doğrulandı${dirty ? " (commitlenmemiş değişiklikler dahil DEĞİL)" : ""}`;
}

async function counter() {
  const dir = path.join(DEST, "Counter");
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, `mafin-visits_${STAMP}.sql`);
  await run(path.join(REPO, "node_modules/.bin/wrangler"), ["d1", "export", "mafin-visits", "--remote", "--output", file]);
  const rows = (await readFile(file, "utf8")).match(/INSERT INTO/g)?.length ?? 0;
  if (!rows) problems.push("sayaç dosyası boş");
  return `Sayaç: ${rows} ülke`;
}

await stat(path.dirname(DEST)).catch(() => {
  console.error("Disk takılı değil:", path.dirname(DEST));
  process.exit(1);
});
await mkdir(DEST, { recursive: true });

const results = await Promise.allSettled([photos(), videos(), code(), counter()]);
const lines = results.map((r) => (r.status === "fulfilled" ? r.value : `HATA: ${r.reason.message}`));
const ok = problems.length === 0 && results.every((r) => r.status === "fulfilled");
const report = [`${STAMP} — ${ok ? "TAMAM" : "EKSİK VAR"}`, ...lines, ...problems].join("\n");
await writeFile(path.join(DEST, `report_${STAMP}.txt`), report + "\n");
console.log(report);
process.exit(ok ? 0 : 1);
