export type RegionName =
  | "Kalimantan"
  | "Sumatra"
  | "Sulawesi"
  | "Bali & Nusa Tenggara"
  | "Maluku & Papua"
  | "Jawa";

export type LineMetric = "hotspots" | "frp";

export type SortKey =
  | "province"
  | "region"
  | "hotspots"
  | "highConf"
  | "highConfPct"
  | "frp"
  | "rank";

export type SortDirection = "asc" | "desc";

/**
 * Compact tuple row stored in public/data/hotspots.json:
 * [year, month, provIdx, regIdx, hotspots, highConf, frp]
 */
export type RawHotspotRow = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

export interface HotspotDataset {
  meta: {
    source: string;
    boundaries: string;
    range: string;
    months: number;
    provincesCount: number;
    rowCount: number;
  };
  provinces: string[];
  regions: RegionName[];
  rows: RawHotspotRow[];
}

export interface DashboardFilterState {
  year: "all" | number;
  region: "all" | RegionName;
  province: string | null;
  lineMetric: LineMetric;
}

export interface ProvinceStat {
  /** GeoBoundaries English name matching hotspots.json & TopoJSON shapeName */
  key: string;
  /** Indonesian display name */
  label: string;
  region: RegionName;
  hotspots: number;
  highConf: number;
  highConfPct: number;
  frp: number;
  rank: number;
}

export interface TrendPoint {
  label: string;
  shortLabel: string;
  hotspots: number;
  highConf: number;
  frp: number;
}

export interface PieSlice {
  label: string;
  value: number;
  percentage: number;
  color: string;
  region?: RegionName;
}

export interface KpiSummary {
  totalHotspots: number;
  totalHighConf: number;
  highConfPct: number;
  totalFrp: number;
  avgFrpPerHotspot: number;
  activeMonthsCount: number;
  topProvince: ProvinceStat | null;
  topSharePct: number;
  sparkHotspots: number[];
  sparkFrp: number[];
  topThreeProvinces: ProvinceStat[];
}
