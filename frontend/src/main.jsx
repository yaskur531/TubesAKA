import { createRoot } from "react-dom/client";
import { ChartNoAxesCombined } from "lucide-react";
import Analysis from "./pages/Analysis";
import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";

createRoot(document.getElementById("root")).render(
  <>
    <header>
      <div className="wrap">
        <span className="brand">
          <ChartNoAxesCombined />
          Analisis Algoritma
        </span>
        <a className="link" href="#tentang">
          Waktu dan ruang
        </a>
      </div>
    </header>
    <main>
      <Analysis />
    </main>
  </>,
);
