import { ExternalLink, Flame } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-10 border-t border-white/10 py-6 text-xs text-[#948d88]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-[#a8a29e]">
          <Flame className="h-3.5 w-3.5 shrink-0 text-orange-500" aria-hidden="true" />
          <span>
            Dashboard Titik Api Karhutla Indonesia (2012–2026) · Visualisasi
            Data Berbasis Web
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <a
            href="https://firms.modaps.eosdis.nasa.gov/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#a8a29e] transition-colors hover:text-orange-400"
          >
            <span>NASA FIRMS (VIIRS 375m Suomi NPP)</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <span aria-hidden="true" className="text-white/20">
            ·
          </span>
          <a
            href="https://www.geoboundaries.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#a8a29e] transition-colors hover:text-orange-400"
          >
            <span>geoBoundaries IDN ADM1 (CC BY 4.0)</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
