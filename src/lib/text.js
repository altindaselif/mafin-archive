/* Aramada aksan farkı olmasın: "damian" yazan "Damián"ı bulsun. */
export const fold = (s) =>
  String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
