"use client";

import { useState } from "react";
import { ChevronDown, Filter, RotateCcw, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { REGIONS, YEARS } from "@/lib/constants";
import { getProvinceLabel } from "@/lib/data";
import type { DashboardFilterState, RegionName } from "@/types/hotspot";

interface FilterBarProps {
  filter: DashboardFilterState;
  onYearChange: (year: "all" | number) => void;
  onRegionChange: (region: "all" | RegionName) => void;
  onClearProvince: () => void;
  onResetAll: () => void;
  totalMatchingRows: number;
}

export function FilterBar({
  filter,
  onYearChange,
  onRegionChange,
  onClearProvince,
  onResetAll,
  totalMatchingRows,
}: FilterBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCount =
    (filter.year !== "all" ? 1 : 0) +
    (filter.region !== "all" ? 1 : 0) +
    (filter.province !== null ? 1 : 0);

  const provinceLabel = filter.province
    ? getProvinceLabel(filter.province)
    : null;

  return (
    <div className="sticky top-2 z-30 mb-4 sm:mb-5">
      <div className="glass-card-strong px-3 py-2.5 sm:px-4 sm:py-3">
        {/* Desktop & Tablet inline bar */}
        <div className="hidden sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <label
                htmlFor="filter-year-desktop"
                className="text-xs font-medium text-[#a8a29e]"
              >
                Tahun
              </label>
              <div className="relative">
                <select
                  id="filter-year-desktop"
                  value={filter.year === "all" ? "all" : String(filter.year)}
                  onChange={(e) => {
                    const val = e.target.value;
                    onYearChange(val === "all" ? "all" : Number(val));
                  }}
                  className="h-9 appearance-none rounded-[10px] border border-white/12 bg-[#1a1412] pr-9 pl-3 text-xs font-medium text-[#f5f5f4] transition-colors hover:border-orange-500/45 focus:border-orange-500 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/60"
                >
                  <option value="all">Semua Tahun (2012–2026)</option>
                  {YEARS.slice()
                    .reverse()
                    .map((y) => (
                      <option key={y} value={y}>
                        {y === 2026 ? "2026 (Jan–Nov)" : String(y)}
                      </option>
                    ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-[#a8a29e]"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="filter-region-desktop"
                className="text-xs font-medium text-[#a8a29e]"
              >
                Wilayah
              </label>
              <div className="relative">
                <select
                  id="filter-region-desktop"
                  value={filter.region}
                  onChange={(e) => {
                    const val = e.target.value;
                    onRegionChange(val === "all" ? "all" : (val as RegionName));
                  }}
                  className="h-9 appearance-none rounded-[10px] border border-white/12 bg-[#1a1412] pr-9 pl-3 text-xs font-medium text-[#f5f5f4] transition-colors hover:border-orange-500/45 focus:border-orange-500 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/60"
                >
                  <option value="all">Semua Wilayah (6 Pulau)</option>
                  {REGIONS.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-[#a8a29e]"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Active filter chips */}
            {activeCount > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pl-1">
                {filter.year !== "all" && (
                  <button
                    type="button"
                    onClick={() => onYearChange("all")}
                    className="inline-flex h-7 items-center gap-1 rounded-full border border-orange-500/40 bg-orange-500/15 px-2.5 text-xs font-medium text-orange-200 transition-colors hover:bg-orange-500/25"
                  >
                    <span>Tahun {filter.year}</span>
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
                {filter.region !== "all" && (
                  <button
                    type="button"
                    onClick={() => onRegionChange("all")}
                    className="inline-flex h-7 items-center gap-1 rounded-full border border-orange-500/40 bg-orange-500/15 px-2.5 text-xs font-medium text-orange-200 transition-colors hover:bg-orange-500/25"
                  >
                    <span>{filter.region}</span>
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
                {provinceLabel && (
                  <button
                    type="button"
                    onClick={onClearProvince}
                    className="inline-flex h-7 items-center gap-1 rounded-full border border-orange-400/60 bg-orange-600/25 px-2.5 text-xs font-semibold text-orange-100 transition-colors hover:bg-orange-600/35"
                  >
                    <span>{provinceLabel}</span>
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="tabular-nums text-xs text-[#948d88]">
              {totalMatchingRows.toLocaleString("id-ID")} rekaman aktif
            </span>
            <button
              type="button"
              onClick={onResetAll}
              disabled={activeCount === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-white/12 bg-white/[0.04] px-3 text-xs font-medium text-[#f5f5f4] transition-colors hover:border-orange-500/45 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Mobile compact bar + collapsible drawer */}
        <div className="sm:hidden">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              className="inline-flex min-h-[40px] flex-1 items-center justify-between gap-2 rounded-[10px] border border-white/12 bg-white/[0.04] px-3 text-xs font-semibold text-[#f5f5f4]"
            >
              <span className="inline-flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                <span>
                  Filter {activeCount > 0 ? `(${activeCount} aktif)` : "Data"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-normal text-[#a8a29e]">
                <span className="max-w-[125px] truncate">
                  {provinceLabel ??
                    (filter.region !== "all"
                      ? filter.region
                      : filter.year !== "all"
                        ? `Tahun ${filter.year}`
                        : "Nasional · 2012–2026")}
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    mobileOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </span>
            </button>

            {activeCount > 0 && (
              <button
                type="button"
                onClick={onResetAll}
                aria-label="Reset semua filter"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-[10px] border border-orange-500/40 bg-orange-500/15 px-3 text-xs font-semibold text-orange-200"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <AnimatePresence initial={false}>
            {mobileOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <div className="mt-3 grid grid-cols-1 gap-3 border-t border-white/10 p-0.5 pt-3 pb-1">
                  <div className="grid grid-cols-1 gap-3">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="filter-year-mobile"
                        className="block text-xs font-medium text-[#a8a29e]"
                      >
                        Tahun
                      </label>
                      <div className="relative">
                        <select
                          id="filter-year-mobile"
                          value={
                            filter.year === "all" ? "all" : String(filter.year)
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            onYearChange(val === "all" ? "all" : Number(val));
                          }}
                          className="h-11 w-full appearance-none rounded-[10px] border border-white/12 bg-[#1a1412] pr-10 pl-3.5 text-xs font-medium text-[#f5f5f4] focus:border-orange-500 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/60"
                        >
                          <option value="all">Semua (2012–2026)</option>
                          {YEARS.slice()
                            .reverse()
                            .map((y) => (
                              <option key={y} value={y}>
                                {y === 2026 ? "2026 (Jan–Nov)" : String(y)}
                              </option>
                            ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#a8a29e]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="filter-region-mobile"
                        className="block text-xs font-medium text-[#a8a29e]"
                      >
                        Wilayah Pulau
                      </label>
                      <div className="relative">
                        <select
                          id="filter-region-mobile"
                          value={filter.region}
                          onChange={(e) => {
                            const val = e.target.value;
                            onRegionChange(
                              val === "all" ? "all" : (val as RegionName),
                            );
                          }}
                          className="h-11 w-full appearance-none rounded-[10px] border border-white/12 bg-[#1a1412] pr-10 pl-3.5 text-xs font-medium text-[#f5f5f4] focus:border-orange-500 focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/60"
                        >
                          <option value="all">Semua Wilayah</option>
                          {REGIONS.map((reg) => (
                            <option key={reg} value={reg}>
                              {reg}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#a8a29e]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>

                  {provinceLabel && (
                    <div className="flex items-center justify-between rounded-[10px] border border-orange-500/35 bg-orange-500/12 px-3 py-2 text-xs">
                      <span className="text-[#d6d3d1]">
                        Provinsi terpilih:{" "}
                        <strong className="text-orange-200">
                          {provinceLabel}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={onClearProvince}
                        className="inline-flex items-center gap-1 font-semibold text-orange-300"
                      >
                        <span>Hapus</span>
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
