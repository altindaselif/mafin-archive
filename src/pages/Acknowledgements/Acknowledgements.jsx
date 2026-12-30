import styles from "./Acknowledgements.module.css";
import { useLang } from "../../i18n.js";

/*
 * Agradecimientos — arşive emeği geçenler.
 *
 * Ana sayfadaki ızgarada bilerek yok (orası tam 10 karo = 5x2), yalnızca
 * "Más" listesinden ve sayfa altından geçiliyor: kitabın sonundaki
 * teşekkür sayfası gibi.
 *
 * İşe göre değil kişiye göre gruplu. Önce işe göreydi, ama aynı kişi
 * birden fazla iş yapıyor — biri üç grupta birden geçiyordu ve liste
 * insanların değil işlerin listesine dönüşmüştü.
 *
 * Yeni kişi: PEOPLE dizisine bir satır, başka yere dokunma. Sıra
 * listedeki sıra, alfabetik değil. `url` isteğe bağlı.
 */

const PEOPLE = [
  {
    handle: "@gini__us",
    url: "https://x.com/gini__us",
    work: {
      es: "Fotos de rodaje y entrevistas",
      en: "Behind-the-scenes photos and interviews",
    },
  },
  {
    handle: "@mrscoulterr",
    url: "https://x.com/mrscoulterr",
    work: {
      es: "Pruebas del sitio y fe en él desde el principio",
      en: "Site testing, and faith in it from the start",
    },
  },
  {
    handle: "@hudriemd",
    url: "https://x.com/hudriemd",
    work: {
      es: "Sinopsis y citas · revisión del español",
      en: "Synopses and quotes · Spanish proofreading",
    },
  },
  {
    handle: "@luimeliaaeps",
    url: "https://x.com/luimeliaaeps",
    work: {
      es: "Citas y personajes · revisión del español",
      en: "Quotes and characters · Spanish proofreading",
    },
  },
  {
    handle: "@ay_ayno",
    url: "https://x.com/ay_ayno",
    work: {
      es: "Sinopsis · revisión del español",
      en: "Synopses · Spanish proofreading",
    },
  },
  {
    handle: "@reyizag",
    url: "https://x.com/reyizag",
    work: {
      es: "Revisión del español",
      en: "Spanish proofreading",
    },
  },
  {
    handle: "@iamsway88",
    url: "https://x.com/iamsway88",
    work: {
      es: "Fotografías del vestuario",
      en: "Outfit photographs",
    },
  },
  {
    handle: "@starryskyEN",
    url: "https://x.com/starryskyEN",
    work: {
      es: "Cortes de vídeo y subtítulos",
      en: "Video edits and subtitles",
    },
  },
  {
    handle: "@yvsunflower",
    url: "https://x.com/yvsunflower",
    work: {
      es: "Biografía y filmografía de Marta Belmonte",
      en: "Marta Belmonte's biography and filmography",
    },
  },
  {
    handle: "@PerfectlyEspos",
    url: "https://x.com/PerfectlyEspos",
    work: {
      es: "Biografía y filmografía de Alba Brunet",
      en: "Alba Brunet's biography and filmography",
    },
  },
  {
    handle: "@GuadaQuis",
    url: "https://x.com/GuadaQuis",
    work: {
      es: "Fotografías del vestuario de Fina",
      en: "Fina's outfit photographs",
    },
  },
  {
    handle: "@SeRechista",
    url: "https://x.com/SeRechista",
    work: {
      es: "Mafin en cifras",
      en: "Mafin in numbers",
    },
  },
];

const L = {
  title: { es: "Agradecimientos", en: "Acknowledgements" },
  /* Tek cümle, bilerek. Önce iki cümleydi ve ikincisi ("Estos son sus
     nombres") altındaki listeyi ilan etmekten başka bir iş yapmıyordu —
     isimler zaten orada. Yerine listenin NE TÜR işler içerdiğini söyleyen
     bir cümle kondu: okuyucu listeye hazırlıklı giriyor. Künyedeki
     "Nada de esto existiría sin ellas" bağlantısından gelindiği için
     cümle onu tekrar etmiyor, devam ediyor. */
  subtitle: {
    es: "Lo escribieron, lo tradujeron, lo fotografiaron y lo corrigieron. Todo lo que hay aquí se lo debe a ellas.",
    en: "They wrote it, translated it, photographed it and corrected it. Everything here owes itself to them.",
  },
  /* Kapanışın işi listenin yapamadığını yapmak: üstte on bir kişi adıyla
     sayılı, burada adı yazılmamış ya da yazılamayacak kadar küçük bir
     katkı yapmış olanlar ve okuyanlar içeri alınıyor. */
  closing: {
    es: "Y a quienes también ayudaron, y a quienes lo leen: gracias.",
    en: "And to everyone else who helped, and to everyone who reads it: thank you.",
  },
  /* Kolofon: teşekkür değil künye, arşivi kimin düşünüp kimin yaptığını
     kaydediyor. Hesap adları bağlantı olduğu için cümle parçalı. */
  colophonBefore: {
    es: "Este archivo lo idearon ",
    en: "This archive was dreamed up by ",
  },
  colophonAnd: { es: " y ", en: " and " },
  colophonMiddle: {
    es: "El diseño, el código y las sinopsis son de ",
    en: "The design, the code and the synopses are by ",
  },
};

/* Arşivi yapan kişi. PEOPLE'a girmiyor: kendine teşekkür etmiş olurdu. */
const AUTHOR = {
  handle: "@annadewitt125",
  url: "https://x.com/annadewitt125",
};

/* Fikrin ortağı, listenin ilk satırı. */
const PARTNER = PEOPLE[0];

function Handle({ person }) {
  return (
    <a
      className={styles.link}
      href={person.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {person.handle}
    </a>
  );
}

export default function Acknowledgements() {
  const { t } = useLang();

  return (
    /* Köşe çizimi: zincirin SONU. Silüet sırası gezinme sırasıyla
       birlikte artıyor (34 · 61 · 99 · 145 · 159 · 269 · 363 · 561 ·
       566) ve bu sayfa menüdeki son durak, o yüzden yedekte bekleyen
       574 buraya düşüyor.
       Actrices zincirin dışında: köşeyi kendi oyuncu seçicisi
       kullanıyor, bu yüzden `page-no-art` onda kalıyor. */
    <div
      className="page"
      style={{ "--page-art": "url(/img/silhouettes/silhouette-ep574.webp)" }}
    >
      <h1 className="page-title">{t(L.title)}</h1>
      <p className="page-subtitle">{t(L.subtitle)}</p>

      <dl className={styles.list}>
        {PEOPLE.map((p) => (
          <div key={p.handle} className={styles.entry}>
            <dt className={styles.person}>
              {p.url ? <Handle person={p} /> : p.handle}
            </dt>
            <dd className={styles.work}>{t(p.work)}</dd>
          </div>
        ))}
      </dl>

      <p className={styles.closing}>{t(L.closing)}</p>

      {/* Kolofon */}
      <p className={styles.colophon}>
        {t(L.colophonBefore)}
        <Handle person={PARTNER} />
        {t(L.colophonAnd)}
        <Handle person={AUTHOR} />.
        <br />
        {t(L.colophonMiddle)}
        <Handle person={AUTHOR} />.
      </p>
    </div>
  );
}
