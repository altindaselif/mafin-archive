/* Listede ülkeler kıtaya göre gruplanıyor. Bölünüş BM'ninkiyle aynı,
   tek istisna Kıbrıs (Avrupa'da). */
const codes = (s) => new Set(s.trim().split(/\s+/));

export default [
  {
    name: { es: "América", en: "Americas" },
    codes: codes(`AG AI AR AW BB BL BM BO BQ BR BS BZ CA CL CO CR CU CW DM DO
      EC FK GD GF GL GP GT GY HN HT JM KN KY LC MF MQ MS MX NI PA PE PM PR PY
      SR SV SX TC TT US UY VC VE VG VI`),
  },
  {
    name: { es: "Europa", en: "Europe" },
    codes: codes(`AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG
      GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS
      RU SE SI SJ SK SM UA VA XK`),
  },
  {
    name: { es: "Asia", en: "Asia" },
    codes: codes(`AE AF AM AZ BD BH BN BT CN GE HK ID IN IQ IR JO JP KG KH
      KP KR KW KZ LA LB LK MM MN MO MV MY NP OM PH PK PS QA SA SG SY TH TJ TL
      TM TR TW UZ VN YE`),
  },
  {
    name: { es: "África", en: "Africa" },
    codes: codes(`AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM
      GN GQ GW KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RE RW SC SD SH SL
      SN SO SS ST SZ TD TG TN TZ UG YT ZA ZM ZW`),
  },
  {
    name: { es: "Oceanía", en: "Oceania" },
    codes: codes(`AS AU CK FJ FM GU KI MH MP NC NF NR NU NZ PF PG PN PW SB TK
      TO TV VU WF WS`),
  },
];
