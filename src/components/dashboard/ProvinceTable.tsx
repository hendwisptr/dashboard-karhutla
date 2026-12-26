"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  formatDecimal,
  formatFrpExact,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import type { ProvinceStat, SortDirection, SortKey } from "@/types/hotspot";

interface ProvinceTableProps {
  provinceStats: ProvinceStat[];
  selectedProvince: string | null;
  contextLabel: string;
  onSelectProvince: (provKey: string) => void;
  onResetFilters: () => void;
}

export function ProvinceTable({
  provinceStats,
  selectedProvince,
  contextLabel,
  onSelectProvince,
  onResetFilters,
}: ProvinceTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("hotspots");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "province" || key === "region" || key === "rank" ? "asc" : "desc");
    }
  };

  const rows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? provinceStats.filter(
          (p) =>
            p.label.toLowerCase().includes(q) ||
            p.region.toLowerCase().includes(q),
        )
      : provinceStats;

    return [...filtered].sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      switch (sortKey) {
        case "province":
          return a.label.localeCompare(b.label, "id-ID") * mul;
        case "region":
          return a.region.localeCompare(b.region, "id-ID") * mul;
        case "highConf":
          return (a.highConf - b.highConf) * mul;
        case "highConfPct":
          return (a.highConfPct - b.highConfPct) * mul;
        case "frp":
          return (a.frp - b.frp) * mul;
        case "rank":
          return (a.rank - b.rank) * mul;
        case "hotspots":
        default:
          return (a.hotspots - b.hotspots) * mul;
      }
    });
  }, [provinceStats, searchQuery, sortKey, sortDir]);

  const maxHotspots = useMemo(
    () => Math.max(...provinceStats.map((p) => p.hotspots), 1),
    [provinceStats],
  );

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 opacity-45" aria-hidden="true" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
    );
  };

  return (
    <GlassCard className="p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#f5f5f4] sm:text-[17px]">
            Ringkasan Data per Provinsi
          </h2>
          <p className="mt-0.5 text-xs text-[#a8a29e]">
            {contextLabel} · Klik baris untuk menyaring peta & grafik
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#948d88]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari provinsi atau wilayah..."
            aria-label="Cari provinsi atau wilayah"
            className="h-9 w-full rounded-[10px] border border-white/12 bg-[#14100e] pr-3 pl-8 text-xs text-[#f5f5f4] placeholder:text-[#948d88] focus:border-orange-500"
          />
        </div>
      </div>

      {rows.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-white/8">
          <table className="w-full min-w-[660px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03] text-xs font-semibold text-[#a8a29e]">
                <th className="px-3.5 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("rank")}
                    className="inline-flex items-center gap-1 hover:text-[#f5f5f4]"
                  >
                    <span>#</span>
                    {renderSortIcon("rank")}
                  </button>
                </th>
                <th className="px-3.5 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("province")}
                    className="inline-flex items-center gap-1 hover:text-[#f5f5f4]"
                  >
                    <span>Provinsi</span>
                    {renderSortIcon("province")}
                  </button>
                </th>
                <th className="px-3.5 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("region")}
                    className="inline-flex items-center gap-1 hover:text-[#f5f5f4]"
                  >
                    <span>Wilayah</span>
                    {renderSortIcon("region")}
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("hotspots")}
                    className="inline-flex items-center justify-end gap-1 hover:text-[#f5f5f4]"
                  >
                    <span>Titik Api</span>
                    {renderSortIcon("hotspots")}
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("highConf")}
                    className="inline-flex items-center justify-end gap-1 hover:text-[#f5f5f4]"
                  >
                    <span>High Conf.</span>
                    {renderSortIcon("highConf")}
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("highConfPct")}
                    className="inline-flex items-center justify-end gap-1 hover:text-[#f5f5f4]"
                  >
                    <span>% High</span>
                    {renderSortIcon("highConfPct")}
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("frp")}
                    className="inline-flex items-center justify-end gap-1 hover:text-[#f5f5f4]"
                  >
                    <span>Total FRP (MW)</span>
                    {renderSortIcon("frp")}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {rows.map((row) => {
                const isSelected = selectedProvince === row.key;
                const barWidth =
                  row.hotspots > 0
                    ? Math.max(3, Math.round((row.hotspots / maxHotspots) * 100))
                    : 0;
                return (
                  <tr
                    key={row.key}
                    onClick={() => onSelectProvince(row.key)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-orange-500/14 hover:bg-orange-500/20"
                        : "hover:bg-white/[0.04]"
                    }`}
                  >
                    <td className="tabular-nums px-3.5 py-2.5 text-xs text-[#948d88]">
                      {row.rank}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <div className="font-medium text-[#f5f5f4]">
                        {row.label}
                      </div>
                      <div className="mt-1 h-1 w-24 overflow-hidden rounded-full bg-white/8">
                        <div
                          className="h-full rounded-full bg-orange-500"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5 text-xs text-[#a8a29e]">
                      {row.region}
                    </td>
                    <td className="tabular-nums px-3.5 py-2.5 text-right font-semibold text-[#f5f5f4]">
                      {formatNumber(row.hotspots)}
                    </td>
                    <td className="tabular-nums px-3.5 py-2.5 text-right text-[#d6d3d1]">
                      {formatNumber(row.highConf)}
                    </td>
                    <td className="tabular-nums px-3.5 py-2.5 text-right text-amber-300">
                      {formatPercent(row.highConfPct)}
                    </td>
                    <td
                      className="tabular-nums px-3.5 py-2.5 text-right text-emerald-300"
                      title={`${formatFrpExact(row.frp)} MW`}
                    >
                      {formatDecimal(row.frp)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-white/8 bg-white/[0.02] p-8 text-center">
          <p className="text-sm font-medium text-[#d6d3d1]">
            Tidak ada provinsi yang cocok dengan pencarian &ldquo;{searchQuery}
            &rdquo;
          </p>
          <div className="mt-3 flex gap-2">
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="rounded-[10px] border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-[#f5f5f4] hover:bg-white/[0.09]"
              >
                Hapus Pencarian
              </button>
            )}
            <button
              type="button"
              onClick={onResetFilters}
              className="rounded-[10px] border border-orange-500/45 bg-orange-600/20 px-3.5 py-1.5 text-xs font-semibold text-orange-100 hover:bg-orange-600/35"
            >
              Reset Filter
            </button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}
