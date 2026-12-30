/*
 * Fandom haritasının sayacı: ülke başına bir sayı, başka hiçbir şey.
 * Ülkeyi Cloudflare söylüyor; IP, tarih ya da kimlik kaydedilmiyor.
 */

/* XX: bilinmiyor (Tor'un T1'i zaten kalıba uymuyor). IL: haritada yer
   almıyor, sayılmıyor da. */
const EXCLUDED = new Set(["XX", "IL"]);
const isCountry = (code) =>
  /^[A-Z]{2}$/.test(code ?? "") && !EXCLUDED.has(code);

export async function countVisit(request, env) {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  // Yalnızca sitenin kendi sayfasından gelen istek sayılıyor
  const sameOrigin =
    request.headers.get("origin") === new URL(request.url).origin;
  const country = request.cf?.country;

  if (sameOrigin && isCountry(country)) {
    await env.VISITS.prepare(
      `INSERT INTO visits (country, count) VALUES (?, 1)
       ON CONFLICT (country) DO UPDATE SET count = count + 1`,
    )
      .bind(country)
      .run();
  }
  return new Response(null, { status: 204 });
}

/* En çok girilen ülkeye oranla: büyük 3, orta 2, küçük 1 */
function sizeOf(ratio) {
  if (ratio >= 0.3) return 3;
  if (ratio >= 0.05) return 2;
  return 1;
}

/*
 * { "ES": 3, "IT": 2, … } — ülke ve nokta boyu. Sayının kendisi
 * verilmiyor: giriş sayısı, kişi sayısı değil.
 */
export async function listCountries(env) {
  const { results } = await env.VISITS.prepare(
    "SELECT country, count FROM visits",
  ).all();
  const max = Math.max(...results.map((r) => r.count));
  return Response.json(
    Object.fromEntries(results.map((r) => [r.country, sizeOf(r.count / max)])),
    { headers: { "cache-control": "public, max-age=300" } },
  );
}
