/*
 * Kaynak JSON'lardan iki hafif indeks üretir.
 *
 * NEDEN: Home sayfası "günün sözü" ve "tal día como hoy" için episodes.js
 * (408 KB) ve quotes.js (96 KB) dosyalarının TAMAMINI import ediyordu — ama
 * içlerinden sadece birkaç alanı kullanıyor. Bu 504 KB ana bundle'a giriyor,
 * yani ana sayfaya giren herkes indiriyor ve JS parse edilene kadar sayfadaki
 * hiçbir resim yüklenmeye başlamıyor.
 *
 * Bu script aynı veriden sadece gerekli kısmı çıkarıyor (~87 KB).
 *
 * Kaynak JSON'lardan türetilir — elle düzenlenmez. package.json'daki
 * "prebuild" / "predev" kancalarıyla otomatik çalışır.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { seasonOf } from "../src/data/seasonInfo.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
/* Dosya adına göre sırala: readdirSync'in sırası işletim sistemine bağlı,
   sıralamazsak indeks her makinede aynı çıkmayabilir. */
const readAll = (dir) =>
  readdirSync(join(root, dir))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(root, dir, f), "utf8")));

const episodes = readAll("src/data/episodes");
const quotes = readAll("src/data/quotes");

/* ── "Tal día como hoy" ──────────────────────────────────────────────
 * Yılda 366 gün var, yani her gün için cevap önceden hesaplanabilir.
 * Aynı ay-güne düşen bölümlerden EN ESKİSİ kazanır (en büyük yıldönümü).
 * Tarayıcı artık kataloğu taramıyor, tek anahtarla tabloya bakıyor. */
/* `noMafin` işaretli bölümler bu tabloya GİRMEZ. Ana sayfadaki
   "tal día como hoy" o günün Mafin anını kutluyor; Mafin'in geçmediği
   bir bölümü oraya koymak amacına ters.
   Rehberde duruyorlar — oradan silmek 96'dan 98'e atlamak olurdu. */
const hasMafin = (e) => e.noMafin !== true;

const days = {};
for (const e of episodes) {
  if (!e.airDate || !hasMafin(e)) continue;
  const mmdd = e.airDate.slice(5);
  const prev = days[mmdd];
  if (!prev || e.airDate < prev.d) {
    days[mmdd] = { d: e.airDate, n: e.number, t: e.title };
  }
}
// `d` sadece "en eski"yi seçmek içindi; dışarıya yıl olarak veriyoruz
for (const k of Object.keys(days)) {
  days[k] = { n: days[k].n, y: Number(days[k].d.slice(0, 4)), t: days[k].t };
}

/* ── Günün sözü havuzu ───────────────────────────────────────────────
 * Tek kişilik replikler (diyaloglar quotes sayfasının script düzenini
 * gerektiriyor) ve karta sığacak kadar kısa olanlar. İspanyolca metin
 * referans uzunluk. Süzme build'de yapılıyor; hangi alıntının seçileceği
 * tarihe bağlı olduğu için o karar tarayıcıda kalıyor. */
const DAILY_MAX_LENGTH = 160;
const quotePool = quotes
  .filter((q) => q.speaker !== "Mafin" && (q.text?.es ?? "").length <= DAILY_MAX_LENGTH)
  .sort((a, b) => a.episode - b.episode)
  .map((q) => ({ speaker: q.speaker, episode: q.episode, text: q.text }));

/* ── Bölüm meta indeksi (Vídeos) ─────────────────────────────────────
 * Vídeos yalnızca başlık ve mood kullanıyor; açıklamalar verinin dörtte
 * üçü ve onlara sadece Guía'nın ihtiyacı var. Sezon seasonOf() ile
 * türediği için saklanmıyor. */
const episodeMeta = {};
for (const e of episodes) {
  episodeMeta[e.number] = { t: e.title, m: e.moods ?? [] };
}

/* ── Guía: sezon başına bir dosya ────────────────────────────────────
 * Sayfa aynı anda tek sezon gösteriyor; hepsini indirmek yavaş telefonda
 * bekletiyordu. Sayfanın bütün sezonlar hakkında bilmesi gerekenler
 * (bölüm numaraları, temalar) küçük bir indekste. */
const byNumber = [...episodes].sort((a, b) => a.number - b.number);
const guideIndex = {
  numbers: byNumber.map((e) => e.number),
  moods: [...new Set(byNumber.flatMap((e) => e.moods ?? []))],
};
const seasons = {};
for (const e of byNumber) (seasons[seasonOf(e.number)] ??= []).push(e);

const kb = (n) => (n / 1024).toFixed(1);

const homeJson = JSON.stringify({ days, quotePool });
mkdirSync(join(root, "public/data"), { recursive: true });
writeFileSync(join(root, "public/data/home.json"), homeJson);

const metaJson = JSON.stringify(episodeMeta);
mkdirSync(join(root, "src/data/generated"), { recursive: true });
writeFileSync(join(root, "src/data/generated/episodeMeta.json"), metaJson);
writeFileSync(join(root, "src/data/generated/guideIndex.json"), JSON.stringify(guideIndex));
for (const [s, list] of Object.entries(seasons)) {
  writeFileSync(join(root, `src/data/generated/guide-s${s}.json`), JSON.stringify(list));
}

console.log(
  `home.json         ${kb(homeJson.length).padStart(6)} KB  ` +
    `(${Object.keys(days).length} gün · ${quotePool.length} alıntı)\n` +
    `episodeMeta.json  ${kb(metaJson.length).padStart(6)} KB  ` +
    `(${episodes.length} bölüm · başlık + mood)`
);
