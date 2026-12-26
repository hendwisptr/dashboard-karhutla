"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { GlassCard } from "@/components/ui/GlassCard";
import { getProvinceShortLabel } from "@/lib/data";
import { formatCompactNumber, formatNumber, formatPercent } from "@/lib/format";
import type { ProvinceStat, RegionName } from "@/types/hotspot";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface ProvinceBarChartProps {
  provinceStats: ProvinceStat[];
  selectedProvince: string | null;
  selectedRegion: "all" | RegionName;
  contextLabel: string;
  onSelectProvince: (provKey: string) => void;
  onResetFilters: () => void;
}

const RANK_COLORS = [
  "#fb923c",
  "#ea580c",
  "#ea580c",
  "#c2410c",
  "#c2410c",
  "#9a3412",
  "#9a3412",
  "#7c2d12",
  "#7c2d12",
  "#6b2511",
];

export function ProvinceBarChart({
  provinceStats,
  selectedProvince,
  selectedRegion,
  contextLabel,
  onSelectProvince,
  onResetFilters,
}: ProvinceBarChartProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const topList = useMemo(() => {
    const positive = provinceStats.filter((p) => p.hotspots > 0);
    return selectedRegion === "all" ? positive.slice(0, 10) : positive;
  }, [provinceStats, selectedRegion]);

  const hasData = topList.length > 0;

  const chartData = useMemo<ChartData<"bar">>(() => {
    return {
      labels: topList.map((p) =>
        isMobile ? getProvinceShortLabel(p.key) : p.label,
      ),
      datasets: [
        {
          label: "Jumlah Titik Api",
          data: topList.map((p) => p.hotspots),
          backgroundColor: topList.map((p, idx) => {
            if (selectedProvince !== null) {
              return p.key === selectedProvince
                ? "#fb923c"
                : "rgba(194, 65, 12, 0.25)";
            }
            return RANK_COLORS[idx] ?? "#7c2d12";
          }),
          borderRadius: isMobile ? 4 : 6,
          borderSkipped: false,
          maxBarThickness: isMobile ? 12 : 18,
        },
      ],
    };
  }, [topList, selectedProvince, isMobile]);

  const options = useMemo<ChartOptions<"bar">>(() => {
    return {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 240,
      },
      onClick: (_event, elements) => {
        if (elements.length === 0) return;
        const idx = elements[0].index;
        const target = topList[idx];
        if (target) {
          onSelectProvince(target.key);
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
            title: (items) => {
              const idx = items[0]?.dataIndex ?? 0;
              return topList[idx]?.label ?? "";
            },
            afterLabel: (ctx) => {
              const item = topList[ctx.dataIndex];
              if (!item) return [];
              return [
                `High Confidence: ${formatNumber(item.highConf)} (${formatPercent(item.highConfPct)})`,
                `Total FRP: ${formatCompactNumber(item.frp)} MW`,
              ];
            },
            label: (ctx) => ` Titik Api: ${formatNumber(Number(ctx.parsed.x ?? 0))}`,
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          border: {
            display: false,
          },
          grid: {
            color: "rgba(255, 255, 255, 0.06)",
          },
          ticks: {
            color: "#a8a29e",
            font: { size: isMobile ? 10 : 11 },
            maxTicksLimit: isMobile ? 4 : 6,
            callback: (value) => formatCompactNumber(Number(value)),
          },
        },
        y: {
          border: {
            display: false,
          },
          grid: {
            display: false,
          },
          ticks: {
            color: "#e7e5e4",
            font: { size: isMobile ? 11 : 12 },
          },
        },
      },
    };
  }, [topList, onSelectProvince, isMobile]);

  const dynamicHeight = Math.max(
    isMobile ? 220 : 260,
    topList.length * (isMobile ? 28 : 32) + 40,
  );

  return (
    <GlassCard className="p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#f5f5f4] sm:text-[17px]">
            {selectedRegion === "all"
              ? "Perbandingan Top 10 Provinsi Titik Api Tertinggi"
              : `Perbandingan Provinsi di Wilayah ${selectedRegion}`}
          </h2>
          <p className="mt-0.5 text-xs text-[#a8a29e]">
            {contextLabel} · Klik batang grafik untuk memfokuskan provinsi
          </p>
        </div>

        {topList.length > 0 && (
          <span className="tabular-nums text-xs text-[#948d88]">
            Menampilkan {topList.length} provinsi
          </span>
        )}
      </div>

      {hasData ? (
        <div
          className="relative w-full"
          style={{ height: `${Math.min(dynamicHeight, 380)}px` }}
        >
          <Bar data={chartData} options={options} />
        </div>
      ) : (
        <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-white/8 bg-white/[0.02] p-4 text-center">
          <p className="text-sm font-medium text-[#d6d3d1]">
            Tidak ada provinsi yang cocok dengan filter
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
