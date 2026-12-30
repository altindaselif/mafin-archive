import styles from "./PhotoNav.module.css";
import { useLang } from "../../i18n.js";

const L = {
  prev: { es: "Foto anterior", en: "Previous photo" },
  next: { es: "Foto siguiente", en: "Next photo" },
};

const Arrow = ({ d }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* Büyütülen fotoğrafın altındaki satır: ‹ künye › */
export default function PhotoNav({ onStep, children }) {
  const { t } = useLang();
  return (
    <figcaption className={styles.bar}>
      {onStep && (
        <button className={styles.nav} onClick={() => onStep(-1)} aria-label={t(L.prev)}>
          <Arrow d="M11 3L5 9l6 6" />
        </button>
      )}
      <span className={styles.label}>{children}</span>
      {onStep && (
        <button className={styles.nav} onClick={() => onStep(1)} aria-label={t(L.next)}>
          <Arrow d="M7 3l6 6-6 6" />
        </button>
      )}
    </figcaption>
  );
}
