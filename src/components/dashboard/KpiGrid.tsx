"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import {
  formatCompactNumber,
  formatDecimal,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import type { DashboardFilterState, KpiSummary } from "@/types/hotspot";

interface KpiGridProps {
  kpi: KpiSummary;
  filter: DashboardFilterState;
  onSelectProvince: (provKey: string) => void;
}

function MiniSparkBars({
  values,
  accentColor,
  peakColor,
  label,
}: {
  values: number[];
  accentColor: string;
  peakColor: string;
  label: string;
}) {
  const safeValues = values.length > 0 ? values : [0];
  const maxVal = Math.max(...safeValues, 1);

  return (
    <svg
      viewBox={`0 0 ${safeValues.length * 8} 34`}
      className="h-9 w-[86px] shrink-0 sm:w-[104px]"
      role="img"
      aria-label={label}
    >
      {safeValues.map((val, idx) => {
        const ratio = val / maxVal;
        const barH = Math.max(3, Math.round(ratio * 28));
        const isPeak = val > 0 && val === maxVal;
        return (
          <rect
            key={idx}
            x={idx * 8 + 1}
            y={32 - barH}
            width={5}
            height={barH}
            rx={2}
            fill={isPeak ? peakColor : accentColor}
            fillOpacity={isPeak ? 1 : 0.45 + ratio * 0.45}
          />
        );
      })}
    </svg>
  );
}

function MiniRadialArc({ percentage }: { percentage: number }) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
      <svg viewBox="0 0 42 42" className="h-11 w-11 -rotate-90" aria-hidden="true">
        <circle
          cx="21"
          cy="21"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="4"
        />
        <circle
          cx="21"
          cy="21"
          r={radius}
          fill="none"
          stroke="#f97316"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <span className="tabular-nums absolute text-[10px] font-semibold text-[#f5f5f4]">
        {clamped < 10 ? formatDecimal(clamped) : Math.round(clamped)}%
      </span>
    </div>
  );
}

export function KpiGrid({ kpi, filter, onSelectProvince }: KpiGridProps) {
  const scopeDesc =
    filter.year === "all"
      ? `${kpi.activeMonthsCount} bulan aktif (2012–2026)`
      : `Tahun ${filter.year} · ${kpi.activeMonthsCount} bulan`;

  return (
    <section aria-label="Ringkasan Indikator Utama" className="mb-4 sm:mb-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {/* KPI 1: Total Titik Api */}
        <GlassCard interactive className="p-3 sm:p-4">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-medium text-[#a8a29e] sm:text-xs">
              Total Titik Api
            </span>
            <span className="hidden whitespace-nowrap rounded-full border border-orange-500/30 bg-orange-500/12 px-2 py-0.5 text-[10px] font-semibold text-orange-300 sm:inline-flex">
              VIIRS 375m
            </span>
          </div>

          <div className="mt-2 flex flex-col gap-2 sm:mt-2.5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="tabular-nums text-[20px] font-bold leading-none tracking-[-0.03em] text-[#f5f5f4] sm:text-[26px] xl:text-[28px]">
                {formatNumber(kpi.totalHotspots)}
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-[#948d88] sm:text-xs">
                {scopeDesc}
              </p>
            </div>
            <MiniSparkBars
              values={kpi.sparkHotspots}
              accentColor="#ea580c"
              peakColor="#fb923c"
              label="Grafik batang mini tren titik api"
            />
          </div>
        </GlassCard>

        {/* KPI 2: High Confidence */}
        <GlassCard interactive className="p-3 sm:p-4">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-medium text-[#a8a29e] sm:text-xs">
              Kepercayaan Tinggi
            </span>
            <span className="tabular-nums whitespace-nowrap rounded-full border border-amber-500/30 bg-amber-500/12 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
              {formatPercent(kpi.highConfPct)}
            </span>
          </div>

          <div className="mt-2 flex items-end justify-between gap-2 sm:mt-2.5">
            <div className="min-w-0">
              <p className="tabular-nums text-[20px] font-bold leading-none tracking-[-0.03em] text-[#f5f5f4] sm:text-[26px] xl:text-[28px]">
                {formatNumber(kpi.totalHighConf)}
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-[#948d88] sm:text-xs">
                {formatPercent(kpi.highConfPct)} dari total
              </p>
            </div>
            <MiniRadialArc percentage={kpi.highConfPct} />
          </div>
        </GlassCard>

        {/* KPI 3: Total FRP (MW) */}
        <GlassCard interactive className="p-3 sm:p-4">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-medium text-[#a8a29e] sm:text-xs">
              Total FRP (MW)
            </span>
            <span className="hidden whitespace-nowrap rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 sm:inline-flex">
              Energi Panas
            </span>
          </div>

          <div className="mt-2 flex flex-col gap-2 sm:mt-2.5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p
                className="tabular-nums text-[20px] font-bold leading-none tracking-[-0.03em] text-[#f5f5f4] sm:text-[26px] xl:text-[28px]"
                title={`${formatNumber(kpi.totalFrp)} MW`}
              >
                {kpi.totalFrp >= 1_000_000
                  ? `${formatCompactNumber(kpi.totalFrp)} MW`
                  : `${formatNumber(kpi.totalFrp)} MW`}
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-[#948d88] sm:text-xs">
                Rata-rata {formatDecimal(kpi.avgFrpPerHotspot)} MW/titik
              </p>
            </div>
            <MiniSparkBars
              values={kpi.sparkFrp}
              accentColor="#10b981"
              peakColor="#4ade80"
              label="Grafik batang mini tren intensitas panas FRP"
            />
          </div>
        </GlassCard>

        {/* KPI 4: Provinsi Tertinggi */}
        <GlassCard interactive className="p-3 sm:p-4">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-medium text-[#a8a29e] sm:text-xs">
              Provinsi Tertinggi
            </span>
            <span className="tabular-nums whitespace-nowrap rounded-full border border-orange-500/35 bg-orange-500/15 px-2 py-0.5 text-[10px] font-semibold text-orange-200">
              {kpi.topProvince
                ? `#${kpi.topProvince.rank} · ${formatPercent(kpi.topSharePct)}`
                : "Nihil"}
            </span>
          </div>

          {kpi.topProvince ? (
            <div className="mt-2 flex flex-col gap-2 sm:mt-2.5 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => onSelectProvince(kpi.topProvince!.key)}
                  className="block w-full text-left text-[15px] font-bold leading-snug tracking-[-0.02em] text-[#f5f5f4] transition-colors hover:text-orange-300 sm:truncate sm:text-[19px]"
                  title={`Filter ke ${kpi.topProvince.label}`}
                >
                  {kpi.topProvince.label}
                </button>
                <p className="tabular-nums mt-1 text-[11px] text-[#948d88] sm:text-xs">
                  {formatNumber(kpi.topProvince.hotspots)} titik api
                </p>
              </div>

              <div
                className="flex h-6 w-full flex-col justify-end gap-1 sm:h-9 sm:w-16 sm:shrink-0"
                aria-hidden="true"
              >
                {kpi.topThreeProvinces.map((p, i) => {
                  const pct =
                    kpi.topProvince && kpi.topProvince.hotspots > 0
                      ? Math.max(
                          14,
                          Math.round((p.hotspots / kpi.topProvince.hotspots) * 100),
                        )
                      : 0;
                  return (
                    <div
                      key={p.key}
                      className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor:
                            i === 0 ? "#fb923c" : i === 1 ? "#ea580c" : "#9a3412",
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-3">
              <p className="text-sm font-semibold text-[#d6d3d1]">
                Tidak ada data
              </p>
              <p className="mt-1 text-xs text-[#948d88]">
                Ubah filter untuk melihat hasil
              </p>
            </div>
          )}
        </GlassCard>
      </div>
    </section>
  );
}
