import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Vite 8'in varsayılanı 2023 öncesi telefonları bırakıyor: @media kurallarını
  // onların anlamadığı biçimde yazıyor ve mobil görünüm bozuluyor.
  build: {
    // "assets" idi. O adreste bozuk kopya saklamış tarayıcılar olduğu için değişti.
    assetsDir: "static",
    target: ["es2020", "edge88", "firefox78", "chrome87", "safari14"],
  },
  // Fotoğraf ve videolar R2'de; yerelde de yayındaki siteden gelsin.
  server: {
    proxy: {
      "/media": {
        target: "https://archivo.universomafin.workers.dev",
        changeOrigin: true,
      },
    },
  },
  /*
   * Dosya izleme Vite'ın varsayılanına (işletim sisteminin kendi bildirimleri)
   * bırakıldı. Eskiden `usePolling: true` ile 300 ms'de bir tüm dosya sistemi
   * taranıyordu — bağlı bir klasörden düzenleme yapılıyorsa gerekli, ama
   * yerelde düzenlerken sadece boşuna CPU yakıyor.
   *
   * Kaydettiğin değişiklikler tarayıcıya yansımazsa (ağ sürücüsü, Docker,
   * sanal makine) `server: { watch: { usePolling: true, interval: 300 } }`
   * satırını geri ekle.
   */
});
