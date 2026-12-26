import {
  CONFIDENCE_COLORS,
  MONTH_NAMES_ID,
  MONTH_SHORT_ID,
  PROVINCE_META,
  REGION_COLORS,
  REGIONS,
  YEARS,
} from "@/lib/constants";
import type {
  DashboardFilterState,
  HotspotDataset,
  KpiSummary,
  PieSlice,
  ProvinceStat,
  RawHotspotRow,
  RegionName,
  TrendPoint,
} from "@/types/hotspot";

export function getProvinceLabel(geoKey: string): string {
  return PROVINCE_META[geoKey]?.labelId ?? geoKey;
}

export function getProvinceShortLabel(geoKey: string): string {
  return PROVINCE_META[geoKey]?.shortId ?? geoKey;
}

export function getProvinceRegion(geoKey: string): RegionName {
  return PROVINCE_META[geoKey]?.region ?? "Sumatra";
}

export function filterHotspotRows(
  dataset: HotspotDataset,
  filter: DashboardFilterState,
): RawHotspotRow[] {
  const { year, region, province } = filter;
  const provIdxTarget =
    province !== null ? dataset.provinces.indexOf(province) : -1;
  const regIdxTarget =
    region !== "all" ? dataset.regions.indexOf(region) : -1;

  if (province !== null && provIdxTarget === -1) {
    return [];
  }

  return dataset.rows.filter((row) => {
    if (year !== "all" && row[0] !== year) return false;
    if (regIdxTarget !== -1 && row[3] !== regIdxTarget) return false;
    if (provIdxTarget !== -1 && row[2] !== provIdxTarget) return false;
    return true;
  });
}

/**
 * Compute per-province statistics for the active filter.
 * When `ignoreProvinceFilter` is true, keeps year + region filters so the map
 * and bar chart can still display sibling provinces while highlighting the active province.
 */
export function computeProvinceStats(
  dataset: HotspotDataset,
  filter: DashboardFilterState,
  options?: { ignoreProvinceFilter?: boolean },
): ProvinceStat[] {
  const effectiveFilter = options?.ignoreProvinceFilter
    ? { ...filter, province: null }
    : filter;

  const rows = filterHotspotRows(dataset, effectiveFilter);
  const acc = new Map<
    string,
    { hotspots: number; highConf: number; frp: number; region: RegionName }
  >();

  for (const provKey of dataset.provinces) {
    const region = getProvinceRegion(provKey);
    if (
      effectiveFilter.region !== "all" &&
      region !== effectiveFilter.region
    ) {
      continue;
    }
    if (
      effectiveFilter.province !== null &&
      provKey !== effectiveFilter.province
    ) {
      continue;
    }
    acc.set(provKey, { hotspots: 0, highConf: 0, frp: 0, region });
  }

  for (const row of rows) {
    const provKey = dataset.provinces[row[2]];
    const entry = acc.get(provKey);
    if (!entry) continue;
    entry.hotspots += row[4];
    entry.highConf += row[5];
    entry.frp += row[6];
  }

  const list: ProvinceStat[] = [];
  for (const [key, val] of acc.entries()) {
    list.push({
      key,
      label: getProvinceLabel(key),
      region: val.region,
      hotspots: val.hotspots,
      highConf: val.highConf,
      highConfPct:
        val.hotspots > 0 ? (val.highConf / val.hotspots) * 100 : 0,
      frp: val.frp,
      rank: 0,
    });
  }

  list.sort((a, b) => b.hotspots - a.hotspots || b.frp - a.frp);
  list.forEach((item, index) => {
    item.rank = index + 1;
  });

  return list;
}

export function computeTrendSeries(
  dataset: HotspotDataset,
  filter: DashboardFilterState,
): TrendPoint[] {
  const rows = filterHotspotRows(dataset, filter);

  if (filter.year === "all") {
    const byYear = new Map<
      number,
      { hotspots: number; highConf: number; frp: number }
    >();
    for (const y of YEARS) {
      byYear.set(y, { hotspots: 0, highConf: 0, frp: 0 });
    }
    for (const row of rows) {
      const bucket = byYear.get(row[0]);
      if (!bucket) continue;
      bucket.hotspots += row[4];
      bucket.highConf += row[5];
      bucket.frp += row[6];
    }

    return YEARS.map((y) => {
      const val = byYear.get(y)!;
      return {
        label: String(y),
        shortLabel: String(y),
        hotspots: val.hotspots,
        highConf: val.highConf,
        frp: Number(val.frp.toFixed(2)),
      };
    });
  }

  const maxMonth = filter.year === 2026 ? 11 : 12;
  const byMonth = new Map<
    number,
    { hotspots: number; highConf: number; frp: number }
  >();
  for (let m = 1; m <= maxMonth; m++) {
    byMonth.set(m, { hotspots: 0, highConf: 0, frp: 0 });
  }
  for (const row of rows) {
    const bucket = byMonth.get(row[1]);
    if (!bucket) continue;
    bucket.hotspots += row[4];
    bucket.highConf += row[5];
    bucket.frp += row[6];
  }

  return Array.from({ length: maxMonth }, (_, idx) => {
    const monthNum = idx + 1;
    const val = byMonth.get(monthNum)!;
    return {
      label: `${MONTH_NAMES_ID[idx]} ${filter.year}`,
      shortLabel: MONTH_SHORT_ID[idx],
      hotspots: val.hotspots,
      highConf: val.highConf,
      frp: Number(val.frp.toFixed(2)),
    };
  });
}

export function computePieBreakdown(
  dataset: HotspotDataset,
  filter: DashboardFilterState,
): { mode: "regions" | "confidence"; slices: PieSlice[]; total: number } {
  const rows = filterHotspotRows(dataset, filter);

  if (filter.region === "all" && filter.province === null) {
    const byRegion = new Map<RegionName, number>();
    for (const r of REGIONS) {
      byRegion.set(r, 0);
    }

    let total = 0;
    for (const row of rows) {
      const reg = dataset.regions[row[3]];
      byRegion.set(reg, (byRegion.get(reg) ?? 0) + row[4]);
      total += row[4];
    }

    const slices: PieSlice[] = REGIONS.map((reg) => {
      const value = byRegion.get(reg) ?? 0;
      return {
        label: reg,
        value,
        percentage: total > 0 ? (value / total) * 100 : 0,
        color: REGION_COLORS[reg],
        region: reg,
      };
    }).sort((a, b) => b.value - a.value);

    return { mode: "regions", slices, total };
  }

  let total = 0;
  let highConf = 0;
  for (const row of rows) {
    total += row[4];
    highConf += row[5];
  }
  const nominalLow = Math.max(0, total - highConf);

  const slices: PieSlice[] = [
    {
      label: "Kepercayaan Tinggi",
      value: highConf,
      percentage: total > 0 ? (highConf / total) * 100 : 0,
      color: CONFIDENCE_COLORS.high,
    },
    {
      label: "Nominal / Rendah",
      value: nominalLow,
      percentage: total > 0 ? (nominalLow / total) * 100 : 0,
      color: CONFIDENCE_COLORS.nominalLow,
    },
  ];

  return { mode: "confidence", slices, total };
}

export function computeKpiSummary(
  dataset: HotspotDataset,
  filter: DashboardFilterState,
  provinceStats: ProvinceStat[],
  trendSeries: TrendPoint[],
): KpiSummary {
  const rows = filterHotspotRows(dataset, filter);
  let totalHotspots = 0;
  let totalHighConf = 0;
  let totalFrp = 0;
  const activeMonths = new Set<string>();

  for (const row of rows) {
    totalHotspots += row[4];
    totalHighConf += row[5];
    totalFrp += row[6];
    activeMonths.add(`${row[0]}-${row[1]}`);
  }

  const topProvince =
    provinceStats.length > 0 && provinceStats[0].hotspots > 0
      ? provinceStats[0]
      : null;

  const topSharePct =
    topProvince && totalHotspots > 0
      ? (topProvince.hotspots / totalHotspots) * 100
      : 0;

  return {
    totalHotspots,
    totalHighConf,
    highConfPct:
      totalHotspots > 0 ? (totalHighConf / totalHotspots) * 100 : 0,
    totalFrp,
    avgFrpPerHotspot: totalHotspots > 0 ? totalFrp / totalHotspots : 0,
    activeMonthsCount: activeMonths.size,
    topProvince,
    topSharePct,
    sparkHotspots: trendSeries.map((pt) => pt.hotspots),
    sparkFrp: trendSeries.map((pt) => pt.frp),
    topThreeProvinces: provinceStats.filter((p) => p.hotspots > 0).slice(0, 3),
  };
}
