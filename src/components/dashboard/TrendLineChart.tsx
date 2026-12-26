"use client";

import { useMemo } from "react";
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
  type ScriptableContext,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { motion } from "motion/react";
import { GlassCard } from "@/components/ui/GlassCard";
import { formatCompactNumber, formatNumber } from "@/lib/format";
import type { LineMetric, TrendPoint } from "@/types/hotspot";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
);

interface TrendLineChartProps {
  series: TrendPoint[];
  metric: LineMetric;
  year: "all" | number;
  contextLabel: string;
  onMetricChange: (metric: LineMetric) => void;
  onResetFilters: () => void;
}

export function TrendLineChart({
  series,
  metric,
  year,
  contextLabel,
  onMetricChange,
  onResetFilters,
}: TrendLineChartProps) {
  const isFrp = metric === "frp";
  const hasData = series.some((pt) =>
    isFrp ? pt.frp > 0 : pt.hotspots > 0,
  );

  const chartData = useMemo<ChartData<"line">>(() => {
    const strokeColor = isFrp ? "#22c55e" : "#f97316";
    return {
      labels: series.map((pt) => pt.shortLabel),
      datasets: [
        {
          label: isFrp ? "Total FRP (MW)" : "Jumlah Titik Api",
          data: series.map((pt) => (isFrp ? pt.frp : pt.hotspots)),
          borderColor: strokeColor,
          borderWidth: 2.5,
          pointRadius: year === "all" ? 3 : 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: strokeColor,
          pointBorderColor: "#14100e",
          pointBorderWidth: 1.5,
          tension: 0.32,
          fill: true,
          backgroundColor: (ctx: ScriptableContext<"line">) => {
            const chart = ctx.chart;
            const { ctx: canvasCtx, chartArea } = chart;
            if (!chartArea) {
              return isFrp
                ? "rgba(34, 197, 94, 0.16)"
                : "rgba(234, 88, 12, 0.18)";
            }
            const gradient = canvasCtx.createLinearGradient(
              0,
              chartArea.top,
              0,
              chartArea.bottom,
            );
            if (isFrp) {
              gradient.addColorStop(0, "rgba(34, 197, 94, 0.26)");
              gradient.addColorStop(1, "rgba(34, 197, 94, 0.0)");
            } else {
              gradient.addColorStop(0, "rgba(234, 88, 12, 0.28)");
              gradient.addColorStop(1, "rgba(234, 88, 12, 0.0)");
            }
            return gradient;
          },
        },
      ],
    };
  }, [series, isFrp, year]);

  const options = useMemo<ChartOptions<"line">>(() => {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 240,
      },
      interaction: {
        mode: "index",
        intersect: false,
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: "rgba(20, 16, 14, 0.94)",
          borderColor: isFrp
            ? "rgba(34, 197, 94, 0.45)"
            : "rgba(249, 115, 22, 0.45)",
          borderWidth: 1,
          titleColor: "#f5f5f4",
          bodyColor: "#d6d3d1",
          padding: 10,
          cornerRadius: 10,
          displayColors: true,
          callbacks: {
            title: (items) => {
              const idx = items[0]?.dataIndex ?? 0;
              return series[idx]?.label ?? "";
            },
            label: (ctx) => {
              const val = Number(ctx.parsed.y ?? 0);
              return isFrp
                ? ` FRP: ${formatNumber(val)} MW`
                : ` Titik Api: ${formatNumber(val)}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          border: {
            color: "rgba(255, 255, 255, 0.08)",
          },
          ticks: {
            color: "#a8a29e",
            font: {
              size: 11,
            },
            maxRotation: 0,
            autoSkip: true,
            maxTicksLimit: year === "all" ? 8 : 12,
          },
        },
        y: {
          beginAtZero: true,
          border: {
            display: false,
          },
          grid: {
            color: "rgba(255, 255, 255, 0.06)",
          },
          ticks: {
            color: "#a8a29e",
            font: {
              size: 11,
            },
            callback: (value) => formatCompactNumber(Number(value)),
          },
        },
      },
    };
  }, [isFrp, series, year]);

  return (
    <GlassCard className="flex h-full flex-col p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#f5f5f4] sm:text-[17px]">
            {year === "all"
              ? "Tren Tahunan Karhutla (2012–2026)"
              : `Tren Bulanan Tahun ${year}`}
          </h2>
          <p className="mt-0.5 text-xs text-[#a8a29e]">
            {contextLabel} ·{" "}
            {isFrp
              ? "Total intensitas panas api (MW)"
              : "Jumlah deteksi titik api"}
          </p>
        </div>

        {/* Segmented metric toggle with Motion layoutId */}
        <div
          role="group"
          aria-label="Pilih metrik grafik tren"
          className="inline-flex self-start rounded-full border border-white/10 bg-[#14100e] p-1"
        >
          {(
            [
              { id: "hotspots", label: "Titik Api" },
              { id: "frp", label: "FRP (MW)" },
            ] as const
          ).map((tab) => {
            const active = metric === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onMetricChange(tab.id)}
                aria-pressed={active}
                className={`relative rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active ? "text-[#f5f5f4]" : "text-[#a8a29e] hover:text-[#f5f5f4]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="trendMetricPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 rounded-full ${
                      tab.id === "frp"
                        ? "border border-emerald-500/50 bg-emerald-500/20"
                        : "border border-orange-500/50 bg-orange-500/25"
                    }`}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {hasData ? (
        <div className="relative h-[260px] w-full sm:h-[300px] lg:h-[320px]">
          <Line data={chartData} options={options} />
        </div>
      ) : (
        <div className="flex h-[260px] flex-col items-center justify-center rounded-xl border border-white/8 bg-white/[0.02] p-4 text-center sm:h-[300px] lg:h-[320px]">
          <p className="text-sm font-medium text-[#d6d3d1]">
            Tidak ada data tren pada filter ini
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-3 rounded-[10px] border border-orange-500/45 bg-orange-600/20 px-3.5 py-1.5 text-xs font-semibold text-orange-100 hover:bg-orange-600/35"
          >
            Reset Filter
          </button>
        </div>
      )}
    </GlassCard>
  );
}
