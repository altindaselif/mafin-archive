import {
  Fragment,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import styles from "./Episodes.module.css";
import useKept from "../../lib/useKept.js";
import SearchInput from "../../components/SearchInput/SearchInput.jsx";
import MoodFilter from "../../components/MoodFilter/MoodFilter.jsx";
import SeasonFilter from "../../components/SeasonFilter/SeasonFilter.jsx";
import MoodTags from "../../components/MoodTags/MoodTags.jsx";
import Pager from "../../components/Pager/Pager.jsx";
import EpisodeGap from "../../components/EpisodeGap/EpisodeGap.jsx";
import ListToolbar from "../../components/ListToolbar/ListToolbar.jsx";
import {
  episodeMoods,
  episodeNumbers,
  loadSeason,
  loaded,
} from "../../data/episodes.js";
import episodeGaps from "../../data/episodeGaps.js";
import { formatDate, useLang } from "../../i18n.js";
import { seasonOf, seasonsIn } from "../../data/seasonInfo.js";
import {
  EXCLUSIONS,
  filterCollection,
  orderMoods,
  toggleMood as toggleMoodIn,
} from "../../lib/collection.js";

const L = {
  title: { es: "Guía de capítulos", en: "Episode Guide" },
  subtitle: {
    es: "Cada capítulo de la historia Mafin, resumido. Busca, o filtra por temática para encontrar los momentos que te apetece revivir.",
    en: "Every chapter of the Mafin story, summarized. Search, or filter by mood to find the moments you feel like reliving.",
  },
  searchPlaceholder: { es: "Busca por texto o número…", en: "Search by text or number…" },
  episode: { es: "capítulo", en: "episode" },
  episodes: { es: "capítulos", en: "episodes" },
  readAria: {
    es: "Leer la sinopsis completa del capítulo",
    en: "Read the full synopsis of episode",
  },
  failed: {
    es: "Esta temporada no se ha podido cargar. Comprueba tu conexión.",
    en: "This season could not be loaded. Check your connection.",
  },
  retry: { es: "Reintentar", en: "Try again" },
  pagerAria: { es: "Paginación de capítulos", en: "Episode pagination" },
  empty: {
    es: "Ningún capítulo coincide en esta temporada. Ajusta la búsqueda, las temáticas o cambia de volumen.",
    en: "No episode matches in this season. Adjust the search, the moods, or switch volumes.",
  },
  notHere: {
    es: (n) => `El capítulo ${n} no está en el archivo.`,
    en: (n) => `Episode ${n} is not in the archive.`,
  },
};

/* "544", "05", "ep 544", "capítulo 544": bölüm numarası aranıyor */
const numberIn = (query) => {
  const m = query.trim().match(/^(?:#|ep\.?|episode|episodio|cap\.?|cap[ií]tulo)?\s*(\d{1,3})$/i);
  return m ? Number(m[1]) : null;
};

/* Tarih rozeti: büyük gün numarası, altında kısaltılmış ay + yıl.
   UTC şart — yayın tarihleri gün hassasiyetinde, yerel saat dilimi
   bazı kullanıcılarda günü bir geri kaydırıyordu. */
const fmtDay = (iso) => new Date(iso).getUTCDate();
const fmtMonthYear = (iso, lang) =>
  formatDate(iso, lang, { month: "short", year: "numeric", timeZone: "UTC" });

const PAGE_SIZE = 30; // keeps each "page" of the guide a comfortable scroll

const ALL_MOODS = orderMoods(episodeMoods);
const SEASONS = seasonsIn(episodeNumbers, seasonOf);

/* Kasıtlı boşlukların listedeki yeri. Veri sabit olduğu için bir kez,
   modül seviyesinde hesaplanıyor.

   `after`: boşluğun ARDINDAN geleceği satır — atlanan aralıktan önceki
   son kataloglanmış bölüm. `to`: aralığın son bölümü, bir sonraki
   kataloglanmış bölümden türüyor; o bölüm henüz yoksa null kalıyor ve
   künye aralığı açık uçlu yazıyor. */
const GAPS = episodeGaps.map((gap) => {
  const before = episodeNumbers.filter((n) => n < gap.from).at(-1);
  const after = episodeNumbers.find((n) => n > gap.from);
  return {
    ...gap,
    after: before ?? null,
    to: after ? after - 1 : null,
  };
});

export default function Episodes() {
  const { lang, t } = useLang();
  const [activeSeason, setActiveSeason] = useKept("guide-season", 1);
  const [, setArrived] = useState(null); // sezon inince yeniden çizdirir
  const [loadError, setLoadError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const episodes = loaded[activeSeason]; // inene kadar undefined
  const [query, setQuery] = useKept("guide-query", "");
  const deferredQuery = useDeferredValue(query); // keeps typing responsive as the guide grows
  const [activeMoods, setActiveMoods] = useKept("guide-moods", new Set());
  const [expandedId, setExpandedId] = useKept("guide-open", null);
  const [page, setPage] = useKept("guide-page", 1);
  const [searchParams, setSearchParams] = useSearchParams();
  const skipPageReset = useRef(true); // ilk açılış ve doğrudan bağlantı kendi sayfasını biliyor
  const scrollTarget = useRef(null); // episode number to scroll to after paging

  useEffect(() => {
    setLoadError(null);
    if (loaded[activeSeason]) return;
    let current = true;
    loadSeason(activeSeason).then(
      () => current && setArrived(activeSeason),
      (err) => current && setLoadError(err),
    );
    return () => {
      current = false;
    };
  }, [activeSeason, attempt]);

  // Any change of season, search, or moods starts again at the first folio —
  // unless a deep link just set the season/page on purpose.
  useEffect(() => {
    if (skipPageReset.current) {
      skipPageReset.current = false;
      return;
    }
    setPage(1);
  }, [activeSeason, deferredQuery, activeMoods]);

  // Deep link from "On this day": /guide?ep=415 opens that chapter's summary.
  useEffect(() => {
    const ep = searchParams.get("ep");
    if (!ep) return;
    const number = Number(ep);
    if (episodeNumbers.includes(number)) {
      const season = seasonOf(number);
      const idx = episodeNumbers.filter((n) => seasonOf(n) === season).indexOf(number);
      skipPageReset.current = true; // keep the page we compute below
      setQuery("");
      setActiveMoods(new Set());
      setActiveSeason(season);
      setPage(Math.floor(idx / PAGE_SIZE) + 1);
      setExpandedId(number);
      scrollTarget.current = number;
    }
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  const toggleMood = (mood) =>
    setActiveMoods((prev) => toggleMoodIn(prev, mood));

  // Numara yazılınca bölüm hangi sezondaysa oraya geçiyor
  const search = (value) => {
    setQuery(value);
    const number = numberIn(value);
    if (number === null || !episodeNumbers.includes(number)) return;
    setActiveSeason(seasonOf(number));
    if (activeMoods.size) setActiveMoods(new Set());
  };

  const changeSeason = (season) => {
    if (numberIn(query) !== null) setQuery("");
    setActiveSeason(season);
  };

  const wanted = numberIn(deferredQuery);

  /* Guía açıklamalarda da arıyor — Vídeos'tan tek farkı bu. */
  const filtered = useMemo(
    () =>
      wanted !== null
        ? (episodes ?? []).filter((ep) => ep.number === wanted)
        : filterCollection(episodes ?? [], {
        query: deferredQuery,
        moods: activeMoods,
        season: activeSeason,
        searchText: (ep) => `${ep.number} ${t(ep.title)} ${t(ep.description)}`,
      }),
    [episodes, deferredQuery, wanted, activeMoods, activeSeason, t],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  /* Boşluk yalnızca liste arşivin kendi sırasını gösterirken anlamlı.
     Arama ya da tema süzgeci açıkken satırlar zaten eleniyor — orada
     "arada atlanan bölümler var" demek süzgecin yaptığını arşivin
     tercihi gibi gösterirdi. */
  const showGaps = !deferredQuery.trim() && activeMoods.size === 0;

  const goToPage = (next) => {
    setPage(next);
    setExpandedId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // After a deep link switches to the right page, scroll to that chapter.
  useEffect(() => {
    if (scrollTarget.current == null) return;
    const el = document.getElementById(`guide-ep-${scrollTarget.current}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      scrollTarget.current = null;
    }
  }, [episodes, currentPage, expandedId]);

  return (
    <div
      className="page"
      style={{ "--page-art": "url(/img/silhouettes/silhouette-ep61.webp)" }}
    >
      <h1 className="page-title">{t(L.title)}</h1>
      <p className="page-subtitle">{t(L.subtitle)}</p>

      <div className={styles.controls}>
        <SearchInput
          value={query}
          onChange={search}
          placeholder={t(L.searchPlaceholder)}
        />
        <MoodFilter
          moods={ALL_MOODS}
          active={activeMoods}
          onToggle={toggleMood}
          exclusions={EXCLUSIONS}
        />
      </div>

      <ListToolbar
        count={
          episodes
            ? `${filtered.length} ${
                filtered.length === 1 ? t(L.episode) : t(L.episodes)
              }`
            : loadError ? "" : "…"
        }
      >
        <SeasonFilter
          seasons={SEASONS}
          activeSeason={activeSeason}
          onSeasonChange={changeSeason}
        />
      </ListToolbar>

      <ul
        className={styles.list}
        aria-busy={!episodes && !loadError}
        style={episodes || loadError ? undefined : { minHeight: "100vh" }}
      >
        {paged.map((ep) => {
          const expanded = expandedId === ep.number;
          /* Boşluk kendi yerini bölüm numarasından buluyor, sıradan
             değil: sayfalama değişse de 611'in hemen ardında kalıyor. */
          const gap = showGaps ? GAPS.find((g) => g.after === ep.number) : null;
          return (
            <Fragment key={ep.number}>
              <li
                id={`guide-ep-${ep.number}`}
                className={`${styles.row} ${expanded ? styles.rowOpen : ""}`}
              >
                {/* Whole row toggles the accordion */}
                <div
                  className={styles.rowMain}
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpandedId(expanded ? null : ep.number)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setExpandedId(expanded ? null : ep.number);
                    }
                  }}
                  aria-expanded={expanded}
                  aria-label={`${t(L.readAria)} ${ep.number}: ${t(ep.title)}`}
                >
                  <span className={styles.number}>
                    {String(ep.number).padStart(2, "0")}
                  </span>

                  <div className={styles.middle}>
                    <MoodTags moods={ep.moods} />
                    <h2 className={styles.title}>{t(ep.title)}</h2>
                    {/* Clamped snippet hides while the accordion is open */}
                    {!expanded && (
                      <p className={styles.snippet}>{t(ep.description)}</p>
                    )}
                  </div>

                  {ep.airDate && (
                    <time className={styles.date} dateTime={ep.airDate}>
                      <span className={styles.dateDay}>
                        {fmtDay(ep.airDate)}
                      </span>
                      <span className={styles.dateMonth}>
                        {fmtMonthYear(ep.airDate, lang)}
                      </span>
                    </time>
                  )}
                </div>

                {/* Accordion: grid-rows 0fr → 1fr for a smooth height animation */}
                <div
                  className={`${styles.accordion} ${expanded ? styles.accordionOpen : ""}`}
                >
                  <div className={styles.accordionInner}>
                    <p className={styles.fullText}>{t(ep.description)}</p>
                  </div>
                </div>
              </li>
              {gap && <EpisodeGap item={gap} to={gap.to} />}
            </Fragment>
          );
        })}
      </ul>

      {loadError && !episodes && (
        <div className={styles.failed} role="alert">
          <p className="empty-note">{t(L.failed)}</p>
          <button
            className="pill-button"
            onClick={() =>
              /* Site bu arada güncellendiyse dosya artık yok, yenilemek gerek */
              loadError.gone ? window.location.reload() : setAttempt((n) => n + 1)
            }
          >
            {t(L.retry)}
          </button>
        </div>
      )}

      <Pager
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={goToPage}
        label={t(L.pagerAria)}
      />

      {episodes && filtered.length === 0 && (
        <p className="empty-note">
          {wanted !== null && !episodeNumbers.includes(wanted) ? t(L.notHere)(wanted) : t(L.empty)}
        </p>
      )}
    </div>
  );
}
