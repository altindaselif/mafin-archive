import styles from "./Stats.module.css";
import { useLang } from "../../i18n.js";

/*
 * "En cifras": the fandom's accounting of the story (compiled by a fan,
 * shared with permission). Arşiv 3. sezonun finalinde kapanıyor, sayılar
 * da orada duruyor.
 */
const TOTAL_CHAPTERS = 726;
const CHAPTERS_WITHOUT_FINA = 182;
/* Sevgili oldukları 34. bölümden sonra araya kimsenin girmediği bölümler:
   34-49, 148-185, 609-610, 704-726 */
const CHAPTERS_OF_CALM = 79;

/* The third parties who stood between them, and how long each lingered. */
const THIRD_PARTIES = [
  { name: "Jaime", chapters: 98 },
  { name: "Pelayo", chapters: 326 },
  { name: "Cloe", chapters: 180 },
  { name: "Bianca", chapters: 93 },
];

const L = {
  label: { es: "En cifras", en: "In Numbers" },
  tercerosLabel: { es: "Los terceros", en: "The Third Parties" },
  chaptersUnit: { es: "capítulos", en: "chapters" },
  verdict: {
    es: "Nadie ha podido destrozar a Mafin.",
    en: "Nobody has been able to destroy Mafin.",
  },
};

export default function Stats() {
  const { t } = useLang();

  const STATS = [
    {
      value: TOTAL_CHAPTERS,
      label: { es: "capítulos en total", en: "chapters in total" },
    },
    {
      value: TOTAL_CHAPTERS - CHAPTERS_WITHOUT_FINA,
      label: { es: "las dos en la serie", en: "both on the show" },
    },
    {
      value: CHAPTERS_WITHOUT_FINA,
      label: { es: "sin", en: "without" },
      short: true, // "Fina" telefonda alt satıra iner, diğer etiketler gibi
    },
  ];

  const turbulentChapters = TOTAL_CHAPTERS - CHAPTERS_OF_CALM;
  const lead = {
    es: `${CHAPTERS_OF_CALM} capítulos de calma y ${turbulentChapters} de curvas.`,
    en: `${CHAPTERS_OF_CALM} chapters of calm and ${turbulentChapters} of turbulence.`,
  };

  return (
    <section className={styles.stats}>
      <span className={styles.label}>{t(L.label)}</span>
      <dl className={styles.row}>
        {STATS.map((stat) => (
          <div key={stat.label.en} className={styles.item}>
            <dd className={styles.value}>{stat.value}</dd>
            <dt className={styles.name}>
              {t(stat.label)}
              {stat.short && <> <span className={styles.ownLine}>Fina</span></>}
            </dt>
          </div>
        ))}
      </dl>

      <div className={styles.terceros}>
        <span className={styles.tercerosLabel}>{t(L.tercerosLabel)}</span>
        <ul className={styles.tercerosList}>
          {THIRD_PARTIES.map((p) => (
            <li key={p.name} className={styles.tercero}>
              <span className={styles.terceroName}>{p.name}</span>
              <span className={styles.terceroChapters}>
                <span className={styles.terceroCount}>{p.chapters}</span>{" "}
                {t(L.chaptersUnit)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className={styles.lead}>{t(lead)}</p>
      <p className={styles.verdict}>{t(L.verdict)}</p>
    </section>
  );
}
