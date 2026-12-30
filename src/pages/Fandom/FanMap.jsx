import { useEffect, useRef, useState } from "react";
import styles from "./FanMap.module.css";
import world from "../../data/worldMap.json";

/*
 * Ülke başına bir nokta, üç boyda. worldMap.json: Natural Earth sınırları
 * (world-atlas, 110m), kıyı çizgisi ve ülke merkezleri önceden hesaplanmış.
 */
const RADIUS = { 1: 3.6, 2: 5.6, 3: 8 };

export default function FanMap({ countries, active, onActive, label }) {
  const [shown, setShown] = useState(false);
  const box = useRef(null);

  // Noktalar, veri geldikten sonra harita ekrana girince beliriyor
  const ready = countries.length > 0;
  useEffect(() => {
    if (!ready) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, [ready]);

  const dots = countries
    .filter((c) => world.points[c.code])
    .map((c) => {
      const [x, y] = world.points[c.code];
      return { ...c, x, y };
    })
    .sort((a, b) => a.x - b.x); // soldan sağa beliriyorlar
  const current = dots.find((d) => d.code === active);

  /* Avrupa'da noktalar dip dibe: tam üstüne denk getirmek yerine
     işaretçiye en yakın nokta seçiliyor. */
  function pick(e) {
    const rect = box.current.getBoundingClientRect();
    const k = world.width / rect.width;
    const x = (e.clientX - rect.left) * k;
    const y = (e.clientY - rect.top) * k;
    let best = null;
    let min = 22 * k;
    for (const d of dots) {
      const dist = Math.hypot(d.x - x, d.y - y);
      if (dist < min) [best, min] = [d, dist];
    }
    onActive(best?.code ?? null);
  }

  return (
    <div
      ref={box}
      className={styles.map}
      onPointerMove={pick}
      onPointerDown={pick}
      onPointerLeave={(e) => e.pointerType === "mouse" && onActive(null)}
    >
      <svg
        viewBox={`0 0 ${world.width} ${world.height}`}
        role="img"
        aria-label={label}
        className={shown ? styles.shown : undefined}
      >
        <path className={styles.land} d={world.land} />
        {dots.map((d, i) => (
          <circle
            key={d.code}
            className={`${styles.dot} ${d === current ? styles.active : ""}`}
            cx={d.x}
            cy={d.y}
            r={RADIUS[d.size]}
            style={{ transitionDelay: active ? "0ms" : `${i * 25}ms` }}
          />
        ))}
      </svg>
      {current && (
        <span
          className={styles.tip}
          style={{
            left: `${(current.x / world.width) * 100}%`,
            top: `${(current.y / world.height) * 100}%`,
          }}
        >
          {current.name}
        </span>
      )}
    </div>
  );
}
