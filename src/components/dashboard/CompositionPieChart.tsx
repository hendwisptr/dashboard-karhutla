"use client";

import { useMemo } from "react";
import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { Pie } from "react-chartjs-2";
import { GlassCard } from "@/components/ui/GlassCard";
import { formatNumber, formatPercent } from "@/lib/format";
import type { PieSlice, RegionName } from "@/types/hotspot";

ChartJS.register(ArcElement, Tooltip, Legend);

interface CompositionPieChartProps {
  mode: "regions" | "confidence";
  slices: PieSlice[];
  total: number;
  contextLabel: string;
  onSelectRegion: (region: RegionName) => void;
  onResetFilters: () => void;
}

export function CompositionPieChart({
  mode,
  slices,
  total,
  contextLabel,
  onSelectRegion,
  onResetFilters,
}: CompositionPieChartProps) {
  const hasData = total > 0;

  const chartData = useMemo<ChartData<"pie">>(() => {
    return {
      labels: slices.map((s) => s.label),
      datasets: [
        {
          data: slices.map((s) => s.value),
          backgroundColor: slices.map((s) => s.color),
          borderColor: "#14100e",
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    };
  }, [slices]);

  const options = useMemo<ChartOptions<"pie">>(() => {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 240,
      },
      onClick: (_event, elements) => {
        if (mode !== "regions" || elements.length === 0) return;
        const idx = elements[0].index;
        const slice = slices[idx];
        if (slice?.region) {
          onSelectRegion(slice.region);
        }
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: "rgba(20, 16, 14, 0.94)",
          borderColor: "rgba(249, 115, 22, 0.45)",
          borderWidth: 1,
          titleColor: "#f5f5f4",
          bodyColor: "#d6d3d1",
          padding: 10,
          cornerRadius: 10,
          callbacks: {
            label: (ctx) => {
              const val = Number(ctx.parsed ?? 0);
              const pct = total > 0 ? (val / total) * 100 : 0;
              return ` ${formatNumber(val)} titik (${formatPercent(pct)})`;
            },
          },
        },
      },
    };
  }, [mode, slices, total, onSelectRegion]);

  return (
    <GlassCard className="flex h-full flex-col p-4 sm:p-5">
      <div className="mb-3">
        <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#f5f5f4] sm:text-[17px]">
          {mode === "regions"
            ? "Proporsi Titik Api per Wilayah"
            : "Tingkat Kepercayaan Deteksi"}
        </h2>
        <p className="mt-0.5 text-xs text-[#a8a29e]">
          {mode === "regions"
            ? `${contextLabel} · Klik irisan untuk filter wilayah`
            : `${contextLabel} · High Confidence vs Nominal/Rendah`}
        </p>
      </div>

      {hasData ? (
        <div className="flex flex-1 flex-col justify-between gap-4">
          <div className="relative mx-auto h-[190px] w-full max-w-[230px] sm:h-[205px]">
            <Pie data={chartData} options={options} />
          </div>

          <ul className="space-y-1.5 border-t border-white/10 pt-3">
            {slices.map((slice) => {
              const clickable = mode === "regions" && Boolean(slice.region);
              return (
                <li key={slice.label}>
                  <button
                    type="button"
                    disabled={!clickable}
                    onClick={() => {
                      if (slice.region) onSelectRegion(slice.region);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-xs transition-colors ${
                      clickable
                        ? "hover:bg-white/[0.06] cursor-pointer"
                        : "cursor-default"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: slice.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate text-[#d6d3d1]">
                        {slice.label}
                      </span>
                    </span>
                    <span className="tabular-nums shrink-0 font-medium text-[#f5f5f4]">
                      {formatPercent(slice.percentage)}{" "}
                      <span className="text-[11px] font-normal text-[#948d88]">
                        ({formatNumber(slice.value)})
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-white/8 bg-white/[0.02] p-4 text-center">
          <p className="text-sm font-medium text-[#d6d3d1]">
            Data proporsi kosong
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
