"use client";

import { useState } from "react";
import { Info, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface HeaderProps {
  rowCount: number;
}

export function Header({ rowCount }: HeaderProps) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <header className="relative pt-8 pb-6 sm:pt-11 sm:pb-8 lg:pt-14 lg:pb-9">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-2.5">
          <h1 className="text-[26px] font-bold leading-[1.1] tracking-[-0.03em] text-[#f5f5f4] sm:text-[34px] lg:text-[38px]">
            Titik Api Karhutla Indonesia
          </h1>
          <p className="max-w-xl text-[13px] leading-relaxed text-[#a8a29e] sm:text-[15px]">
            34 provinsi, Januari 2012 – November 2026 · NASA FIRMS Suomi NPP
          </p>
        </div>

        <div className="flex items-center gap-3 sm:shrink-0 sm:pb-0.5">
          <button
            type="button"
            onClick={() => setShowInfo((prev) => !prev)}
            aria-expanded={showInfo}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#a8a29e] transition-colors hover:bg-white/[0.06] hover:text-[#f5f5f4]"
          >
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tentang data</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="mt-5 rounded-2xl border border-white/10 bg-[#14100e]/95 p-5 text-xs leading-relaxed text-[#d6d3d1] shadow-2xl backdrop-blur-xl sm:p-6 sm:text-[13px]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="max-w-3xl space-y-2">
                <p className="font-semibold text-[#f5f5f4]">
                  Catatan Metodologi & Cakupan Dataset
                </p>
                <p className="text-[#a8a29e]">
                  Data berasal dari sensor{" "}
                  <span className="font-medium text-[#f5f5f4]">
                    VIIRS 375 m Suomi NPP (VNP14IMG)
                  </span>{" "}
                  NASA FIRMS yang diagregasi bulanan ke batas administrasi 34
                  provinsi{" "}
                  <span className="font-medium text-[#f5f5f4]">
                    geoBoundaries
                  </span>{" "}
                  ({rowCount.toLocaleString("id-ID")} baris, 0 nilai kosong,
                  periode Jan 2012 – Nov 2026). Hanya satu satelit (Suomi NPP)
                  yang digunakan untuk mencegah penghitungan ganda (
                  <em>double counting</em>) dengan NOAA-20.
                </p>
                <p className="text-[#a8a29e]">
                  <span className="font-medium text-[#f5f5f4]">FRP (MW)</span>{" "}
                  adalah <em>Fire Radiative Power</em> dalam megawatt yang
                  mengukur laju pelepasan energi panas api dari citra satelit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInfo(false)}
                aria-label="Tutup panel informasi data"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#a8a29e] transition-colors hover:bg-white/10 hover:text-[#f5f5f4]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
