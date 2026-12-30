/*
 * One record per season under ./gallery/ — { season, photos: [...] }.
 * Seasons without photos are dropped, so an empty tab never shows.
 */
const modules = import.meta.glob("./gallery/*.json", { eager: true });

const galleries = Object.values(modules)
  .map((m) => m.default)
  .filter((g) => Array.isArray(g.photos) && g.photos.length > 0)
  .sort((a, b) => a.season - b.season);

export default galleries;
