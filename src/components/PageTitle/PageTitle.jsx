import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLang } from "../../i18n.js";

const SITE = "Archivo Mafin";

/* Menüdeki adlarla aynı. Yeni sayfa eklenince buraya da yazılmalı. */
const TITLES = {
  "/timeline": { es: "Su historia", en: "The Story" },
  "/guide": { es: "Guía", en: "Guide" },
  "/videos": { es: "Vídeos", en: "Videos" },
  "/gallery": { es: "Galería", en: "Gallery" },
  "/outfits": { es: "Vestuario", en: "The Outfits" },
  "/quotes": { es: "Citas", en: "Quotes" },
  "/characters": { es: "Personajes", en: "Characters" },
  "/actors": { es: "Actrices", en: "Actresses" },
  "/press": { es: "Prensa", en: "Press" },
  "/fandom": { es: "El Fandom", en: "The Fandom" },
  "/acknowledgements": { es: "Agradecimientos", en: "Acknowledgements" },
};

const NOT_FOUND = { es: "Página no encontrada", en: "Page not found" };

export default function PageTitle() {
  const { pathname } = useLocation();
  const { t } = useLang();
  const path = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  const title =
    path === "/" ? SITE : `${t(TITLES[path] ?? NOT_FOUND)} · ${SITE}`;

  useEffect(() => {
    document.title = title;
  }, [title]);

  return null;
}
