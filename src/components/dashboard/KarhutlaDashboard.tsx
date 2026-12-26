"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FilterBar } from "@/components/dashboard/FilterBar";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import {
  IndonesiaHeroMap,
  type IndonesiaTopology,
} from "@/components/dashboard/IndonesiaHeroMap";
import { TrendLineChart } from "@/components/dashboard/TrendLineChart";
import { CompositionPieChart } from "@/components/dashboard/CompositionPieChart";
import { ProvinceBarChart } from "@/components/dashboard/ProvinceBarChart";
import { ProvinceTable } from "@/components/dashboard/ProvinceTable";
import { AnimatedSection } from "@/components/ui/AnimatedSection";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  computeKpiSummary,
  computePieBreakdown,
  computeProvinceStats,
  computeTrendSeries,
  filterHotspotRows,
  getProvinceLabel,
  getProvinceRegion,
} from "@/lib/data";
import type {
  DashboardFilterState,
  HotspotDataset,
  LineMetric,
  RegionName,
} from "@/types/hotspot";

const INITIAL_FILTER: DashboardFilterState = {
  year: "all",
  region: "all",
  province: null,
  lineMetric: "hotspots",
};

function DashboardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pb-12 sm:px-6 lg:px-8">
      <div className="pt-8 pb-6 sm:pt-11 sm:pb-8 lg:pt-14 lg:pb-9">
        <div className="h-9 w-80 max-w-full animate-pulse rounded-lg bg-white/[0.08]" />
        <div className="mt-2.5 h-4 w-[420px] max-w-full animate-pulse rounded bg-white/[0.05]" />
      </div>

      <div className="mb-5 h-14 w-full animate-pulse rounded-2xl border border-white/8 bg-white/[0.04]" />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-[108px] animate-pulse rounded-2xl border border-white/8 bg-white/[0.04]"
          />
        ))}
      </div>

      <div className="mb-6 h-[360px] animate-pulse rounded-2xl border border-white/8 bg-white/[0.04] sm:h-[480px] lg:h-[570px]" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="h-[360px] animate-pulse rounded-2xl border border-white/8 bg-white/[0.04] lg:col-span-8" />
        <div className="h-[360px] animate-pulse rounded-2xl border border-white/8 bg-white/[0.04] lg:col-span-4" />
      </div>
    </div>
  );
}

export function KarhutlaDashboard() {
  const [dataset, setDataset] = useState<HotspotDataset | null>(null);
  const [topology, setTopology] = useState<IndonesiaTopology | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [filter, setFilter] = useState<DashboardFilterState>(INITIAL_FILTER);

  useEffect(() => {
    let cancelled = false;

    async function fetchStaticAssets() {
      try {
        const [hotspotsRes, topoRes] = await Promise.all([
          fetch("/data/hotspots.json"),
          fetch("/data/indonesia-provinces.topo.json"),
        ]);

        if (!hotspotsRes.ok) {
          throw new Error(
            `Gagal memuat data titik api (HTTP ${hotspotsRes.status}).`,
          );
        }
        if (!topoRes.ok) {
          throw new Error(
            `Gagal memuat geometri peta provinsi (HTTP ${topoRes.status}).`,
          );
        }

        const [hotspotsJson, topoJson] = (await Promise.all([
          hotspotsRes.json(),
          topoRes.json(),
        ])) as [HotspotDataset, IndonesiaTopology];

        if (!cancelled) {
          setDataset(hotspotsJson);
          setTopology(topoJson);
          setErrorMsg(null);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "Terjadi kesalahan saat memuat berkas data statis.",
          );
          setLoading(false);
        }
      }
    }

    void fetchStaticAssets();
    return () => {
      cancelled = true;
    };
  }, [reloadNonce]);

  const handleRetryLoad = useCallback(() => {
    setLoading(true);
    setErrorMsg(null);
    setReloadNonce((n) => n + 1);
  }, []);

  const handleYearChange = useCallback((year: "all" | number) => {
    setFilter((prev) => ({ ...prev, year }));
  }, []);

  const handleRegionChange = useCallback((region: "all" | RegionName) => {
    setFilter((prev) => {
      const keepProvince =
        prev.province &&
        (region === "all" || getProvinceRegion(prev.province) === region)
          ? prev.province
          : null;
      return { ...prev, region, province: keepProvince };
    });
  }, []);

  const handleToggleProvince = useCallback((provKey: string) => {
    setFilter((prev) => ({
      ...prev,
      province: prev.province === provKey ? null : provKey,
    }));
  }, []);

  const handleClearProvince = useCallback(() => {
    setFilter((prev) => ({ ...prev, province: null }));
  }, []);

  const handleMetricChange = useCallback((lineMetric: LineMetric) => {
    setFilter((prev) => ({ ...prev, lineMetric }));
  }, []);

  const handleResetAll = useCallback(() => {
    setFilter((prev) => ({
      ...INITIAL_FILTER,
      lineMetric: prev.lineMetric,
    }));
  }, []);

  const derived = useMemo(() => {
    if (!dataset) return null;

    const matchingRows = filterHotspotRows(dataset, filter);
    const provinceStatsAllInScope = computeProvinceStats(dataset, filter, {
      ignoreProvinceFilter: true,
    });
    const provinceStatsStrict = computeProvinceStats(dataset, filter);
    const trendSeries = computeTrendSeries(dataset, filter);
    const pie = computePieBreakdown(dataset, filter);
    const kpi = computeKpiSummary(
      dataset,
      filter,
      provinceStatsStrict,
      trendSeries,
    );

    return {
      matchingRowsCount: matchingRows.length,
      provinceStatsForMapAndBar: provinceStatsAllInScope,
      provinceStatsForTable: provinceStatsAllInScope,
      trendSeries,
      pie,
      kpi,
    };
  }, [dataset, filter]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (errorMsg || !dataset || !topology || !derived) {
    return (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-xl items-center justify-center px-4">
        <GlassCard className="w-full p-6 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-orange-500/40 bg-orange-500/15 text-orange-400">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-[#f5f5f4]">
            Data Dashboard Gagal Dimuat
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#a8a29e] sm:text-sm">
            {errorMsg ??
              "Berkas data hotspots.json atau peta provinsi tidak tersedia."}
          </p>
          <button
            type="button"
            onClick={handleRetryLoad}
            className="mt-5 inline-flex items-center gap-2 rounded-[10px] border border-orange-500/50 bg-orange-600/25 px-4 py-2 text-xs font-semibold text-orange-100 transition-colors hover:bg-orange-600/40"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Muat Ulang Data</span>
          </button>
        </GlassCard>
      </div>
    );
  }

  const contextParts: string[] = [];
  if (filter.province) {
    contextParts.push(getProvinceLabel(filter.province));
  } else if (filter.region !== "all") {
    contextParts.push(`Wilayah ${filter.region}`);
  } else {
    contextParts.push("Nasional (34 Provinsi)");
  }
  contextParts.push(
    filter.year === "all" ? "2012–2026" : `Tahun ${filter.year}`,
  );
  const contextLabel = contextParts.join(" · ");

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-4 sm:px-6 lg:px-8">
      <Header rowCount={dataset.meta.rowCount} />

      <FilterBar
        filter={filter}
        onYearChange={handleYearChange}
        onRegionChange={handleRegionChange}
        onClearProvince={handleClearProvince}
        onResetAll={handleResetAll}
        totalMatchingRows={derived.matchingRowsCount}
      />

      <main className="flex-1">
        <AnimatedSection immediate>
          <KpiGrid
            kpi={derived.kpi}
            filter={filter}
            onSelectProvince={handleToggleProvince}
          />
        </AnimatedSection>

        <AnimatedSection immediate delay={0.05}>
          <IndonesiaHeroMap
            topology={topology}
            provinceStats={derived.provinceStatsForMapAndBar}
            selectedProvince={filter.province}
            selectedRegion={filter.region}
            selectedYear={filter.year}
            onSelectProvince={handleToggleProvince}
            onResetFilters={handleResetAll}
          />
        </AnimatedSection>

        {/* Row 1: Line Chart (8 col) + Pie Chart (4 col) */}
        <AnimatedSection className="mb-4 grid grid-cols-1 gap-4 sm:mb-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <TrendLineChart
              series={derived.trendSeries}
              metric={filter.lineMetric}
              year={filter.year}
              contextLabel={contextLabel}
              onMetricChange={handleMetricChange}
              onResetFilters={handleResetAll}
            />
          </div>
          <div className="lg:col-span-4">
            <CompositionPieChart
              mode={derived.pie.mode}
              slices={derived.pie.slices}
              total={derived.pie.total}
              contextLabel={contextLabel}
              onSelectRegion={handleRegionChange}
              onResetFilters={handleResetAll}
            />
          </div>
        </AnimatedSection>

        {/* Row 2: Horizontal Bar Chart (12 col) */}
        <AnimatedSection className="mb-4 sm:mb-6">
          <ProvinceBarChart
            provinceStats={derived.provinceStatsForMapAndBar}
            selectedProvince={filter.province}
            selectedRegion={filter.region}
            contextLabel={contextLabel}
            onSelectProvince={handleToggleProvince}
            onResetFilters={handleResetAll}
          />
        </AnimatedSection>

        {/* Row 3: Sortable Province Table */}
        <AnimatedSection>
          <ProvinceTable
            provinceStats={derived.provinceStatsForTable}
            selectedProvince={filter.province}
            contextLabel={contextLabel}
            onSelectProvince={handleToggleProvince}
            onResetFilters={handleResetAll}
          />
        </AnimatedSection>
      </main>

      <Footer />
    </div>
  );
}
