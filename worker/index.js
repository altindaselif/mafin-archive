/*
 * Sitenin sunucu tarafı: R2'deki medyayı servis ediyor ve
 * Fandom haritası için ülkeleri sayıyor. Statik
 * dosyalar buraya uğramıyor, yalnızca eşleşmeyen yollar düşüyor
 * (/media/* ve sayfa adresleri).
 *
 * Medya neden Worker üzerinden: kovalar doğrudan bağlı olduğu için
 * dosyalar sitenin kendi adresinden geliyor. Eskiden `pub-*.r2.dev` kullanılıyordu — hız sınırlı,
 * önbeleksiz, Türkiye'den kararsız.
 */

import { countVisit, listCountries } from "./visits.js";

const BUCKETS = {
  videos: "VIDEOS",
  photos: "PHOTOS",
};

/* Videolar aynı adla değişmiyor, uzun önbellek güvenli.

   Fotoğraflarda öyle olmadı: var olan bir dosyanın üstüne yenisi yazıldı
   ve sayfayı daha önce açmış olanlar günlerce eskisini gördü (2026-11,
   Fina'nın kıyafetleri). Bir gün sonra tarayıcı tekrar soruyor; dosya
   değişmediyse aşağıdaki etag sayesinde 304 alıp yeniden indirmiyor,
   yani maliyeti küçük bir soru. Asıl çözüm config.js'teki PHOTO_VERSION,
   bu onun emniyet kemeri. */
const MEDIA_CACHE = {
  videos: "public, max-age=604800",
  photos: "public, max-age=86400",
};

async function serveMedia(request, env, url) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405 });
  }

  // /media/<tür>/<dosya yolu>
  const [, , kind, ...rest] = url.pathname.split("/");
  const bucket = env[BUCKETS[kind] ?? ""];
  if (!bucket || rest.length === 0) {
    return new Response("Not found", { status: 404 });
  }

  let key;
  try {
    key = decodeURIComponent(rest.join("/"));
  } catch {
    return new Response("Not found", { status: 404 }); // bozuk % kodlaması
  }

  // `range`: video oynatma parça parça istek atar, bu olmadan sarma çalışmaz.
  // `onlyIf`: tarayıcı elindeki sürümü sorarsa 304 dönebilelim.
  let object;
  try {
    object = await bucket.get(key, {
      range: request.headers,
      onlyIf: request.headers,
    });
  } catch (err) {
    // Dosyanın sonundan ötesi istendiğinde R2 hata fırlatıyor
    const file = request.headers.has("range") ? await bucket.head(key) : null;
    if (!file) throw err;
    return new Response(null, {
      status: 416,
      headers: { "content-range": `bytes */${file.size}` },
    });
  }

  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers); // content-type, content-encoding…
  headers.set("etag", object.httpEtag);
  headers.set("accept-ranges", "bytes");
  headers.set("x-content-type-options", "nosniff");
  // Depoya resim yerine HTML/SVG yüklenirse içindeki kod sitede çalışmasın
  if (kind === "photos") headers.set("content-security-policy", "sandbox");
  headers.set("cache-control", MEDIA_CACHE[kind] ?? MEDIA_CACHE.photos);

  // Gövde yoksa koşullu istek eşleşmiş demektir: içerik değişmemiş.
  if (!("body" in object) || object.body === null) {
    return new Response(null, { status: 304, headers });
  }

  /* Parça istendiyse hangi aralığı verdiğimizi söylemek zorundayız.
   *
   * `object.range`e bakmak YETMİYOR: R2 aralık istenmese de bu alanı dosyanın
   * tamamıyla dolduruyor, o yüzden düz bir istek de 206 alıyordu. 206 yalnızca
   * gerçek bir Range isteğine verilmeli — istemcinin ne sorduğuna bakıyoruz. */
  const range = request.headers.has("range") ? object.range : null;
  if (range) {
    const start = "offset" in range ? (range.offset ?? 0) : object.size - (range.suffix ?? 0);
    const length = "length" in range && range.length != null
      ? range.length
      : object.size - start;
    headers.set("content-range", `bytes ${start}-${start + length - 1}/${object.size}`);
    return new Response(object.body, { status: 206, headers });
  }

  return new Response(object.body, { status: 200, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/media/")) {
      return serveMedia(request, env, url);
    }

    if (url.pathname === "/api/visit") return countVisit(request, env);
    if (url.pathname === "/api/countries") return listCountries(env);

    // Uzantılı adres olmayan bir dosyadır. Yayın sırasında yeni sürümün
    // dosyası henüz gelmemiş olabilir, o yüzden cevap saklanmasın.
    if (/\.[a-z0-9]+$/i.test(url.pathname)) {
      return new Response("Not found", {
        status: 404,
        headers: { "cache-control": "no-store" },
      });
    }

    // Kalanlar sayfa adresi (/guide, /videos…), gerisi React Router'da
    return env.ASSETS.fetch(new Request(new URL("/", url), request));
  },
};
