import styles from "./Pager.module.css";
import { useLang } from "../../i18n.js";

const L = {
  prev: { es: "Anterior", en: "Previous" },
  next: { es: "Siguiente", en: "Next" },
  goto: { es: "Ir a la página", en: "Go to page" },
};

/* İki yön düğmesi EŞİT enli olmalı. Boşluklar simetrikken bile
   "Siguiente" (73px) "Anterior"dan (69px) uzun olduğu için şeridin
   sağ yarısı 4px daha uzağa taşıyor ve sayı dizisi sağa kaymış gibi
   duruyordu (ölçüldü). Yuva dört etiketi birden taşıyor — iki yön ×
   iki dil — ve en genişine göre şekilleniyor, yani dil değişince de
   kaymıyor. Görünmeyen kopyalar `visibility: hidden` ile
   erişilebilirlik ağacından da çıkıyor. */
const STEP_LABELS = ["es", "en"].flatMap((code) => [L.prev[code], L.next[code]]);

function StepLabel({ shown }) {
  return (
    <span className={styles.stepSlot}>
      {STEP_LABELS.map((text) => (
        <span key={text} className={text === shown ? undefined : styles.stepOff}>
          {text}
        </span>
      ))}
    </span>
  );
}

/**
 * Folio pager. The running foot of a book: PREVIOUS on the left, NEXT on
 * the right, and in the middle the page numbers — first and last always
 * shown, a window around the current page, "…" for the stretches between.
 */
function buildRange(current, total, sibling = 1) {
  const pages = new Set([1, total]);
  for (let i = current - sibling; i <= current + sibling; i++) {
    if (i >= 1 && i <= total) pages.add(i);
  }
  const sorted = [...pages].sort((a, b) => a - b);

  const out = [];
  let prev = 0;
  for (const p of sorted) {
    if (p - prev > 1) out.push(`gap-${prev}`); // ellipsis marker
    out.push(p);
    prev = p;
  }
  return out;
}

export default function Pager({ currentPage, totalPages, onPageChange, label }) {
  const { t } = useLang();
  if (totalPages <= 1) return null;

  const items = buildRange(currentPage, totalPages, 2);

  // Phones have room for one neighbour on each side, not two. The outer
  // pair is hidden there, or turned into "…" when none is next to it.
  const phoneClass = (item, i) => {
    if (Math.abs(item - currentPage) !== 2) return undefined;
    if (item === 1 || item === totalPages) return undefined;
    const outer = items[item < currentPage ? i - 1 : i + 1];
    return typeof outer === "string" ? styles.phoneHidden : styles.phoneGap;
  };

  return (
    <nav className={styles.pager} aria-label={label}>
      <button
        className={styles.step}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        <StepLabel shown={t(L.prev)} />
      </button>

      <ul className={styles.pages}>
        {items.map((item, i) =>
          typeof item === "string" ? (
            <li key={item} className={styles.gap} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item} className={phoneClass(item, i)}>
              <button
                className={`${styles.folio} ${
                  item === currentPage ? styles.current : ""
                }`}
                onClick={() => onPageChange(item)}
                aria-label={`${t(L.goto)} ${item}`}
                aria-current={item === currentPage ? "page" : undefined}
              >
                {item}
              </button>
            </li>
          )
        )}
      </ul>

      <button
        className={styles.step}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        <StepLabel shown={t(L.next)} />
      </button>
    </nav>
  );
}
