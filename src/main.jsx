import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { countVisit } from "./data/visitors.js";
import "./styles/fonts.css";
import "./styles/global.css";

countVisit();

/* Site güncellenince açık kalmış sekme eski dosyaları arıyor. Bir kez
   yenileyip yeni sürümü alıyoruz; yine olmazsa hata sayfası görünüyor. */
window.addEventListener("vite:preloadError", (event) => {
  if (!navigator.onLine) return; // çevrimdışıyken yenilemek siteyi kapatıyor
  const KEY = "reloaded-at";
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY)) < 60_000) return;
    sessionStorage.setItem(KEY, Date.now());
  } catch {
    return;
  }
  event.preventDefault();
  window.location.reload();
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
