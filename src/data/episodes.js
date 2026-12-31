/*
 * Guía'nın bölümleri, sezon sezon. Dosyaları scripts/build-indexes.mjs
 * src/data/episodes/ klasöründen üretiyor.
 *
 * Sayfa 1. sezonla açıldığı için o doğrudan geliyor, diğerleri istenince.
 * Sezon veride yazmıyor, bölüm numarasından türüyor (seasonInfo.js).
 */
import first from "./generated/guide-s1.json";
import index from "./generated/guideIndex.json";

/* Modül değil düz dosya olarak iniyor: tarayıcı inmeyen modülü bir daha
   denemiyor, düz dosyayı deniyor. */
const files = import.meta.glob(["./generated/guide-s*.json", "!./generated/guide-s1.json"], {
  query: "?url",
  import: "default",
  eager: true,
});

async function fetchSeason(season) {
  const res = await fetch(files[`./generated/guide-s${season}.json`]);
  if (!res.ok) throw Object.assign(new Error(`guide ${res.status}`), { gone: res.status === 404 });
  return res.json();
}

const withSeason = (list, season) => list.map((e) => ({ ...e, moods: e.moods ?? [], season }));

/* Yüklenmiş sezonlar: { 1: [...], 2: [...] } */
export const loaded = { 1: withSeason(first, 1) };

export async function loadSeason(season) {
  loaded[season] ??= withSeason(await fetchSeason(season), season);
  return loaded[season];
}

export const episodeNumbers = index.numbers;
export const episodeMoods = index.moods;
