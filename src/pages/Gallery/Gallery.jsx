import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./Gallery.module.css";
import useKept from "../../lib/useKept.js";
import SeasonFilter from "../../components/SeasonFilter/SeasonFilter.jsx";
import Modal from "../../components/Modal/Modal.jsx";
import PhotoNav from "../../components/PhotoNav/PhotoNav.jsx";
import ListToolbar from "../../components/ListToolbar/ListToolbar.jsx";
import Pager from "../../components/Pager/Pager.jsx";
import galleries from "../../data/gallery.js";
import { photoUrl } from "../../lib/photos.js";
import { useLang } from "../../i18n.js";

const L = {
  title: { es: "Galería", en: "Gallery" },
  subtitle: {
    es: "Imágenes de rodaje, temporada a temporada, con una nitidez que la emisión nunca dio. Marta y Fina, sin cortes.",
    en: "Behind-the-scenes photographs, season by season, with a sharpness the broadcast never gave. Marta and Fina, uncut.",
  },
  photo: { es: "foto", en: "photo" },
  photos: { es: "fotos", en: "photos" },
  emptyAll: {
    es: "El álbum aún está vacío. Pronto llegarán las primeras fotografías.",
    en: "The album is still empty. The first photographs will arrive soon.",
  },
  pagerAria: { es: "Paginación de fotos", en: "Photo pagination" },
  open: { es: "Ampliar la fotografía", en: "Open the photograph" },
};

const PAGE_SIZE = 36; // fills whole rows at 2, 3 and 4 columns
const THUMB_WIDTH = 640; // grid thumbnail width when resizing is on
const SEASONS = galleries.map((g) => g.season);

export default function Gallery() {
  const { t } = useLang();

  const [activeSeason, setActiveSeason] = useKept("gallery-season", SEASONS[0] ?? null);
  const [page, setPage] = useKept("gallery-page", 1);
  const topRef = useRef(null);

  const photos = useMemo(
    () => galleries.find((g) => g.season === activeSeason)?.photos ?? [],
    [activeSeason],
  );

  const changeSeason = (season) => {
    setActiveSeason(season);
    setPage(1);
  };

  const goToPage = (next) => {
    setPage(next);
    topRef.current?.scrollIntoView();
  };

  const start = (page - 1) * PAGE_SIZE;

  // Lightbox: index of the open photo, null when closed.
  const [box, setBox] = useState(null);
  // The arrows cross page borders, so the grid follows the last photo seen.
  const close = useCallback(() => {
    if (box !== null) setPage(Math.floor(box / PAGE_SIZE) + 1);
    setBox(null);
  }, [box]);
  const step = useCallback(
    (d) =>
      setBox((i) =>
        i === null ? i : (i + d + photos.length) % photos.length,
      ),
    [photos],
  );

  // Arrow keys page through the season (Modal already owns Escape).
  useEffect(() => {
    if (box === null) return;
    const onKey = (e) => {
      if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [box, step]);

  const count = (n) => `${n} ${n === 1 ? t(L.photo) : t(L.photos)}`;

  return (
    <div
      className="page"
      style={{ "--page-art": "url(/img/silhouettes/silhouette-ep145.webp)" }}
    >
      <h1 className="page-title">{t(L.title)}</h1>
      <p className="page-subtitle">{t(L.subtitle)}</p>

      {galleries.length === 0 && (
        <p className="empty-note">{t(L.emptyAll)}</p>
      )}

      {galleries.length > 0 && (
        <>
          <div ref={topRef} className={styles.top} />
          <ListToolbar className={styles.toolbar} count={count(photos.length)}>
            <SeasonFilter
              seasons={SEASONS}
              activeSeason={activeSeason}
              onSeasonChange={changeSeason}
            />
          </ListToolbar>

          <ul className={styles.grid}>
            {photos.slice(start, start + PAGE_SIZE).map((p, i) => (
              <li key={p}>
                <button
                  className={styles.thumbButton}
                  onClick={() => setBox(start + i)}
                  aria-label={`${t(L.open)} ${start + i + 1}`}
                >
                  <img
                    className={styles.thumb}
                    src={photoUrl(p, THUMB_WIDTH)}
                    alt=""
                    loading="lazy"
                  />
                </button>
              </li>
            ))}
          </ul>

          <Pager
            currentPage={page}
            totalPages={Math.ceil(photos.length / PAGE_SIZE)}
            onPageChange={goToPage}
            label={t(L.pagerAria)}
          />
        </>
      )}

      <Modal open={box !== null} onClose={close} photo label={t(L.title)}>
        {box !== null && (
          <figure className={styles.viewer}>
            <img
              className={styles.viewerImg}
              src={photoUrl(photos[box])}
              alt=""
            />
            <PhotoNav onStep={photos.length > 1 ? step : null}>
              {box + 1} / {photos.length}
            </PhotoNav>
          </figure>
        )}
      </Modal>
    </div>
  );
}
