import { useMemo, useState } from "react";
import styles from "./Fandom.module.css";
import FanMap from "./FanMap.jsx";
import { useVisitors } from "../../data/visitors.js";
import continents from "../../data/continents.js";
import { useLang } from "../../i18n.js";

const L = {
  title: { es: "El Fandom", en: "The Fandom" },
  subtitle: {
    es: "Cada punto es un país desde el que alguien sigue la historia de Marta y Fina.",
    en: "Every dot is a country where someone follows the story of Marta and Fina.",
  },
  sourceStart: { es: "Mapa iniciado con datos de ", en: "Map started with data from " },
  and: { es: " y ", en: " and " },
  sourceEnd: {
    es: ". Desde entonces se suman las visitas a este archivo. Cuanto más grande el punto, más visitas.",
    en: ". Visits to this archive have been added since. The bigger the dot, the more visits.",
  },
  empty: {
    es: "El mapa todavía está en blanco.",
    en: "The map is still blank.",
  },
};

const countLabel = (n) => ({
  es: `${n} ${n === 1 ? "país" : "países"}`,
  en: `${n} ${n === 1 ? "country" : "countries"}`,
});

const GameLink = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

export default function Fandom() {
  const { t, lang } = useLang();
  const [active, setActive] = useState(null);
  const visitors = useVisitors();

  const countries = useMemo(() => {
    const names = new Intl.DisplayNames([lang], { type: "region" });
    // Uzun hâli "RAE de Hong Kong (China)" gibi resmî adlar veriyor
    const short = new Intl.DisplayNames([lang], { type: "region", style: "short" });
    const nameOf = (code) => (code === "HK" || code === "MO" ? short : names).of(code);
    return Object.entries(visitors ?? {}).map(([code, size]) => ({
      code,
      size,
      name: nameOf(code),
    }));
  }, [lang, visitors]);

  // Ziyaret sayısı yazmıyor, sıralama alfabetik
  const groups = continents
    .map((c) => ({
      ...c,
      countries: countries
        .filter((x) => c.codes.has(x.code))
        .sort((a, b) => a.name.localeCompare(b.name, lang)),
    }))
    .filter((c) => c.countries.length > 0);

  const n = countries.length;
  const sentence =
    n === 0
      ? L.empty
      : {
          es: `Mafin se ve en ${countLabel(n).es}.`,
          en: `Mafin is watched in ${countLabel(n).en}.`,
        };

  return (
    <div
      className="page"
      style={{ "--page-art": "url(/img/silhouettes/silhouette-ep566.webp)" }}
    >
      <h1 className="page-title">{t(L.title)}</h1>
      <p className="page-subtitle">{t(L.subtitle)}</p>

      <div className={styles.map}>
        <FanMap
          countries={countries}
          active={active}
          onActive={setActive}
          label={t(sentence)}
        />
        {/* \u00a0: veri gelirken satırın yeri boş dursun, sayfa zıplamasın */}
        <p className={styles.sentence}>{visitors ? t(sentence) : "\u00a0"}</p>
      </div>

      {/* Liste gelene kadar yeri dursun, sayfanın altı zıplamasın */}
      <div
        className={styles.groups}
        style={visitors ? undefined : { minHeight: "100vh" }}
      >
        {groups.map((g) => (
          <section key={g.name.en} className={styles.group}>
            <h2 className={styles.continent}>
              {t(g.name)}
              <span className={styles.count}>({t(countLabel(g.countries.length))})</span>
            </h2>
            <ul className={styles.list}>
              {g.countries.map((c) => (
                <li
                  key={c.code}
                  className={`${styles.country} ${active === c.code ? styles.active : ""}`}
                  onPointerEnter={() => setActive(c.code)}
                  onPointerLeave={(e) =>
                    e.pointerType === "mouse" && setActive(null)
                  }
                >
                  {c.name}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {n > 0 && (
        <p className={styles.source}>
          {t(L.sourceStart)}
          <GameLink href="https://mafinslappelayo.netlify.app/">Slap Pelayo</GameLink>
          {", "}
          <GameLink href="https://mafinclowncloe.netlify.app/">Clown Cloe</GameLink>
          {t(L.and)}
          <GameLink href="https://mafinesabianca.netlify.app/">Whack-a-Bianca</GameLink>
          {t(L.sourceEnd)}
        </p>
      )}
    </div>
  );
}
