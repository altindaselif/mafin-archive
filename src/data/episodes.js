/*
 * Guía'nın bölümleri, sezon sezon. Dosyaları scripts/build-indexes.mjs
 * src/data/episodes/ klasöründen üretiyor.
 *
 * Sayfa 1. sezonla açıldığı için o doğrudan geliyor, diğerleri istenince.
 * Sezon veride yazmıyor, bölüm numarasından türüyor (seasonInfo.js).
 */
import first from "./generated/guide-s1.json";
import index from "./generated/guideIndex.json";

const files = import.meta.glob(["./generated/guide-s*.json", "!./generated/guide-s1.json"], {
  import: "default",
});

const withSeason = (list, season) => list.map((e) => ({ ...e, season }));

/* Yüklenmiş sezonlar: { 1: [...], 2: [...] } */
export const loaded = { 1: withSeason(first, 1) };

export async function loadSeason(season) {
  loaded[season] ??= withSeason(await files[`./generated/guide-s${season}.json`](), season);
  return loaded[season];
}

export const episodeNumbers = index.numbers;
export const episodeMoods = index.moods;
