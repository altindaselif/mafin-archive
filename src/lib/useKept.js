import { useEffect, useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const kept = new Map(); // geçmiş kaydı + ad -> değer

/* useState gibi; ama geri tuşuyla dönülünce sayfa kaldığı sezon, sayfa ve
   aramayla açılıyor. Yoksa kaydırma yeri başka bir listeye denk geliyordu. */
export default function useKept(name, initial) {
  const { key } = useLocation();
  const back = useNavigationType() === "POP";
  const id = `${key}/${name}`;
  const [value, setValue] = useState(() =>
    back && kept.has(id) ? kept.get(id) : initial,
  );
  useEffect(() => {
    kept.set(id, value);
  }, [id, value]);
  return [value, setValue];
}
