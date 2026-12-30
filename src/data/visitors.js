/*
 * Fandom haritasının verisi: ülke kodu → nokta boyu (1-3).
 * Yayında worker/visits.js'ten geliyor. Yerelde sayaç yok, başlangıç
 * verisi gösteriliyor ve ziyaret sayılmıyor.
 */
import { useEffect, useState } from "react";

const SAMPLE = {
  AD: 1, AE: 1, AR: 2, AT: 1, AU: 1, AZ: 1, BA: 1, BE: 1, BO: 1, BR: 2,
  BY: 1, CA: 1, CH: 1, CL: 2, CO: 2, CR: 1, CU: 1, CY: 1, CZ: 1, DE: 1, DK: 1,
  DO: 1, DZ: 1, EC: 1, ES: 3, FI: 1, FR: 1, GB: 2, GF: 1, GR: 1, GT: 1,
  HK: 1, HN: 1, HR: 1, HU: 1, ID: 1, IE: 1, IN: 1, IT: 2, JP: 1,
  KW: 1, KZ: 1, LU: 1, LV: 1, MA: 1, MK: 1, MT: 1, MX: 3, MY: 1, NI: 1,
  NL: 1, NO: 1, NZ: 1, PA: 1, PE: 2, PH: 1, PL: 1, PR: 1, PT: 1, PY: 1,
  RO: 1, RS: 1, RU: 1, SA: 1, SE: 1, SG: 1, SK: 1, SM: 1, SV: 1, TH: 1,
  TN: 1, TR: 1, US: 3, UY: 2, VE: 1, ZA: 1, ZM: 1, ZW: 1,
};

/* Site açılışında bir kez; sayfalar arası gezinme yeniden saymıyor. */
export function countVisit() {
  if (import.meta.env.DEV) return;
  fetch("/api/visit", { method: "POST", keepalive: true }).catch(() => {});
}

/** Veri gelene kadar (ya da gelmezse) null. */
export function useVisitors() {
  const [sizes, setSizes] = useState(import.meta.env.DEV ? SAMPLE : null);

  useEffect(() => {
    if (import.meta.env.DEV) return;
    let alive = true;
    fetch("/api/countries")
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) => alive && setSizes(data))
      .catch(() => {}); // harita noktasız kalır, sayfa bozulmaz
    return () => {
      alive = false;
    };
  }, []);

  return sizes;
}
