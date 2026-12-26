import type { RegionName } from "@/types/hotspot";

export const YEARS: number[] = Array.from({ length: 15 }, (_, i) => 2012 + i);

export const MONTH_NAMES_ID: readonly string[] = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const MONTH_SHORT_ID: readonly string[] = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export const REGIONS: readonly RegionName[] = [
  "Kalimantan",
  "Sumatra",
  "Sulawesi",
  "Bali & Nusa Tenggara",
  "Maluku & Papua",
  "Jawa",
];

export const REGION_COLORS: Record<RegionName, string> = {
  Kalimantan: "#ea580c",
  Sumatra: "#f59e0b",
  "Maluku & Papua": "#10b981",
  "Bali & Nusa Tenggara": "#38bdf8",
  Sulawesi: "#a78bfa",
  Jawa: "#94a3b8",
};

export const CONFIDENCE_COLORS = {
  high: "#f97316",
  nominalLow: "#57534e",
} as const;

export const MAP_TIER_COLORS = [
  "#1f1b18", // 0 / empty (--map-base)
  "#431d10", // tier 1
  "#7c2d12", // tier 2
  "#c2410c", // tier 3
  "#ea580c", // tier 4
  "#fb923c", // tier 5
] as const;

/**
 * 1-to-1 lookup mapping geoBoundaries English province names (used in
 * monthly_province.csv / hotspots.json / TopoJSON shapeName) to Indonesian UI names
 * and their major island region.
 */
export const PROVINCE_META: Record<
  string,
  { labelId: string; shortId: string; region: RegionName }
> = {
  Aceh: { labelId: "Aceh", shortId: "Aceh", region: "Sumatra" },
  Bali: { labelId: "Bali", shortId: "Bali", region: "Bali & Nusa Tenggara" },
  "Bangka-Belitung Islands": {
    labelId: "Kep. Bangka Belitung",
    shortId: "Babel",
    region: "Sumatra",
  },
  Banten: { labelId: "Banten", shortId: "Banten", region: "Jawa" },
  Bengkulu: { labelId: "Bengkulu", shortId: "Bengkulu", region: "Sumatra" },
  "Central Java": { labelId: "Jawa Tengah", shortId: "Jateng", region: "Jawa" },
  "Central Kalimantan": {
    labelId: "Kalimantan Tengah",
    shortId: "Kalteng",
    region: "Kalimantan",
  },
  "Central Sulawesi": {
    labelId: "Sulawesi Tengah",
    shortId: "Sulteng",
    region: "Sulawesi",
  },
  "East Java": { labelId: "Jawa Timur", shortId: "Jatim", region: "Jawa" },
  "East Kalimantan": {
    labelId: "Kalimantan Timur",
    shortId: "Kaltim",
    region: "Kalimantan",
  },
  "East Nusa Tenggara": {
    labelId: "Nusa Tenggara Timur",
    shortId: "NTT",
    region: "Bali & Nusa Tenggara",
  },
  Gorontalo: { labelId: "Gorontalo", shortId: "Gorontalo", region: "Sulawesi" },
  "Jakarta Special Capital Region": {
    labelId: "DKI Jakarta",
    shortId: "Jakarta",
    region: "Jawa",
  },
  Jambi: { labelId: "Jambi", shortId: "Jambi", region: "Sumatra" },
  Lampung: { labelId: "Lampung", shortId: "Lampung", region: "Sumatra" },
  Maluku: { labelId: "Maluku", shortId: "Maluku", region: "Maluku & Papua" },
  "North Kalimantan": {
    labelId: "Kalimantan Utara",
    shortId: "Kaltara",
    region: "Kalimantan",
  },
  "North Maluku": {
    labelId: "Maluku Utara",
    shortId: "Malut",
    region: "Maluku & Papua",
  },
  "North Sulawesi": {
    labelId: "Sulawesi Utara",
    shortId: "Sulut",
    region: "Sulawesi",
  },
  "North Sumatra": {
    labelId: "Sumatra Utara",
    shortId: "Sumut",
    region: "Sumatra",
  },
  Papua: { labelId: "Papua", shortId: "Papua", region: "Maluku & Papua" },
  Riau: { labelId: "Riau", shortId: "Riau", region: "Sumatra" },
  "Riau Islands": {
    labelId: "Kepulauan Riau",
    shortId: "Kepri",
    region: "Sumatra",
  },
  "South Kalimantan": {
    labelId: "Kalimantan Selatan",
    shortId: "Kalsel",
    region: "Kalimantan",
  },
  "South Sulawesi": {
    labelId: "Sulawesi Selatan",
    shortId: "Sulsel",
    region: "Sulawesi",
  },
  "South Sumatra": {
    labelId: "Sumatra Selatan",
    shortId: "Sumsel",
    region: "Sumatra",
  },
  "Southeast Sulawesi": {
    labelId: "Sulawesi Tenggara",
    shortId: "Sultra",
    region: "Sulawesi",
  },
  "Special Region of Yogyakarta": {
    labelId: "DI Yogyakarta",
    shortId: "DIY",
    region: "Jawa",
  },
  "West Java": { labelId: "Jawa Barat", shortId: "Jabar", region: "Jawa" },
  "West Kalimantan": {
    labelId: "Kalimantan Barat",
    shortId: "Kalbar",
    region: "Kalimantan",
  },
  "West Nusa Tenggara": {
    labelId: "Nusa Tenggara Barat",
    shortId: "NTB",
    region: "Bali & Nusa Tenggara",
  },
  "West Papua": {
    labelId: "Papua Barat",
    shortId: "Pabar",
    region: "Maluku & Papua",
  },
  "West Sulawesi": {
    labelId: "Sulawesi Barat",
    shortId: "Sulbar",
    region: "Sulawesi",
  },
  "West Sumatra": {
    labelId: "Sumatra Barat",
    shortId: "Sumbar",
    region: "Sumatra",
  },
};
