"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { geoMercator, geoPath } from "d3-geo";
import { scaleQuantile } from "d3-scale";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import { LocateFixed, Minus, Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { GlassCard } from "@/components/ui/GlassCard";
import { MAP_TIER_COLORS } from "@/lib/constants";
import {
  formatCompactNumber,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import type { ProvinceStat, RegionName } from "@/types/hotspot";

export interface IndonesiaTopology extends Topology {
  objects: {
    idn_adm1_simplified: GeometryCollection<{
      shapeName: string;
      shapeISO?: string;
    }>;
  };
}

interface IndonesiaHeroMapProps {
  topology: IndonesiaTopology;
  provinceStats: ProvinceStat[];
  selectedProvince: string | null;
  selectedRegion: "all" | RegionName;
  selectedYear: "all" | number;
  onSelectProvince: (provKey: string) => void;
  onResetFilters: () => void;
}

interface HoveredState {
  provKey: string;
  x: number;
  y: number;
}

export function IndonesiaHeroMap({
  topology,
  provinceStats,
  selectedProvince,
  selectedRegion,
  selectedYear,
  onSelectProvince,
  onResetFilters,
}: IndonesiaHeroMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 960, height: 500 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<HoveredState | null>(null);
  const [mobileInspectedKey, setMobileInspectedKey] = useState<string | null>(
    null,
  );
  const [isTouchViewport, setIsTouchViewport] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  useEffect(() => {
    const updateViewportFlags = () => {
      setIsTouchViewport(
        window.innerWidth < 640 ||
          window.matchMedia("(pointer: coarse)").matches,
      );
    };
    updateViewportFlags();
    window.addEventListener("resize", updateViewportFlags);
    return () => window.removeEventListener("resize", updateViewportFlags);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(280, Math.round(entry.contentRect.width));
        const h = Math.max(280, Math.round(entry.contentRect.height));
        setSize({ width: w, height: h });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const geoCollection = useMemo(() => {
    return feature(topology, topology.objects.idn_adm1_simplified);
  }, [topology]);

  const statsMap = useMemo(() => {
    const map = new Map<string, ProvinceStat>();
    for (const st of provinceStats) {
      map.set(st.key, st);
    }
    return map;
  }, [provinceStats]);

  const topThreeKeys = useMemo(() => {
    return provinceStats
      .filter((p) => p.hotspots > 0)
      .slice(0, 3)
      .map((p) => p.key);
  }, [provinceStats]);

  const colorScale = useMemo(() => {
    const values = provinceStats
      .map((p) => p.hotspots)
      .filter((v) => v > 0);
    if (values.length === 0) return null;
    return scaleQuantile<string>()
      .domain(values)
      .range([
        MAP_TIER_COLORS[1],
        MAP_TIER_COLORS[2],
        MAP_TIER_COLORS[3],
        MAP_TIER_COLORS[4],
        MAP_TIER_COLORS[5],
      ]);
  }, [provinceStats]);

  const { paths, centroids } = useMemo(() => {
    const padX = size.width < 640 ? 12 : 24;
    const padY = size.width < 640 ? 16 : 26;
    const projection = geoMercator().fitExtent(
      [
        [padX, padY],
        [size.width - padX, size.height - padY],
      ],
      geoCollection,
    );
    const pathGenerator = geoPath().projection(projection);

    const computedPaths = geoCollection.features.map((feat) => {
      const name = feat.properties.shapeName;
      const d = pathGenerator(feat) ?? "";
      const centroid = pathGenerator.centroid(feat);
      return { name, d, centroid };
    });

    const centroidMap = new Map<string, [number, number]>();
    for (const item of computedPaths) {
      if (
        Number.isFinite(item.centroid[0]) &&
        Number.isFinite(item.centroid[1])
      ) {
        centroidMap.set(item.name, item.centroid);
      }
    }

    return { paths: computedPaths, centroids: centroidMap };
  }, [geoCollection, size]);

  const handleZoomIn = () => {
    setZoom((z) => Math.min(4.2, Number((z + 0.65).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.65).toFixed(2)));
      if (next <= 1.05) {
        setPan({ x: 0, y: 0 });
        return 1;
      }
      return next;
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setMobileInspectedKey(null);
  };

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (zoom <= 1) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    const maxOffsetX = (size.width * (zoom - 1)) / 2;
    const maxOffsetY = (size.height * (zoom - 1)) / 2;
    setPan({
      x: Math.max(-maxOffsetX, Math.min(maxOffsetX, dragRef.current.originX + dx)),
      y: Math.max(-maxOffsetY, Math.min(maxOffsetY, dragRef.current.originY + dy)),
    });
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  const handleProvinceClick = (provKey: string) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    if (isTouchViewport) {
      setMobileInspectedKey(provKey);
    }
    onSelectProvince(provKey);
  };

  const hoveredStat = hovered ? statsMap.get(hovered.provKey) : null;
  const activeMobileKey = mobileInspectedKey ?? selectedProvince;
  const mobileStat = activeMobileKey ? statsMap.get(activeMobileKey) : null;

  const hasAnyPositiveData = provinceStats.some((p) => p.hotspots > 0);
  const cx = size.width / 2;
  const cy = size.height / 2;
  const svgTransform = `translate(${cx + pan.x}, ${cy + pan.y}) scale(${zoom}) translate(${-cx}, ${-cy})`;

  return (
    <section aria-label="Peta Sebaran Titik Api Indonesia" className="mb-4 sm:mb-6">
      <GlassCard className="overflow-hidden p-3.5 sm:p-5">
        {/* Card header */}
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#f5f5f4] sm:text-[18px]">
              Peta Sebaran Titik Api 34 Provinsi
            </h2>
            <p className="mt-0.5 text-xs text-[#a8a29e]">
              {selectedProvince
                ? `Fokus provinsi aktif (${selectedYear === "all" ? "2012–2026" : selectedYear}). Klik ulang provinsi atau Reset untuk kembali.`
                : selectedRegion !== "all"
                  ? `Menampilkan wilayah ${selectedRegion}. Klik provinsi untuk melihat rincian spesifik.`
                  : "Klik atau ketuk provinsi untuk memfilter seluruh grafik dan tabel di bawah."}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#a8a29e]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-2.5 py-1 text-[11px] font-medium text-orange-200">
              <span
                className="h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_8px_#f97316]"
                aria-hidden="true"
              />
              <span>Top 3 Tertinggi</span>
            </span>
          </div>
        </div>

        {/* Map stage */}
        <div
          ref={containerRef}
          className="relative h-[240px] w-full overflow-hidden rounded-xl border border-white/8 bg-[#0f0c0a] sm:h-[420px] lg:h-[510px]"
        >
          {/* Subtle radial ambiance inside map canvas */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(65% 55% at 50% 45%, rgba(234,88,12,0.08) 0%, rgba(15,12,10,0) 100%)",
            }}
          />

          <svg
            width={size.width}
            height={size.height}
            viewBox={`0 0 ${size.width} ${size.height}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={() => {
              onPointerUp();
              setHovered(null);
            }}
            className={`block h-full w-full select-none ${
              zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-default"
            }`}
            role="img"
            aria-label="Peta choropleth interaktif sebaran titik api 34 provinsi di Indonesia"
          >
            <g transform={svgTransform}>
              {paths.map(({ name, d }) => {
                const stat = statsMap.get(name);
                const hotspots = stat?.hotspots ?? 0;
                const isSelected = selectedProvince === name;
                const inRegion =
                  selectedRegion === "all" ||
                  (stat ? stat.region === selectedRegion : false);

                let fill: string = MAP_TIER_COLORS[0];
                if (hotspots > 0 && colorScale && inRegion) {
                  fill = colorScale(hotspots);
                }

                let fillOpacity = 1;
                if (selectedProvince !== null) {
                  fillOpacity = isSelected ? 1 : 0.34;
                } else if (selectedRegion !== "all" && !inRegion) {
                  fillOpacity = 0.25;
                }

                const stroke = isSelected
                  ? "#fb923c"
                  : hovered?.provKey === name
                    ? "rgba(249, 115, 22, 0.85)"
                    : "rgba(255, 255, 255, 0.16)";

                const strokeWidth =
                  (isSelected ? 2.1 : hovered?.provKey === name ? 1.5 : 0.75) /
                  zoom;

                return (
                  <path
                    key={name}
                    d={d}
                    fill={fill}
                    fillOpacity={fillOpacity}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeLinejoin="round"
                    tabIndex={0}
                    role="button"
                    aria-pressed={isSelected}
                    aria-label={`${stat?.label ?? name}: ${formatNumber(hotspots)} titik api`}
                    onClick={() => handleProvinceClick(name)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleProvinceClick(name);
                      }
                    }}
                    onMouseMove={(e) => {
                      if (isTouchViewport) return;
                      const rect =
                        containerRef.current?.getBoundingClientRect();
                      if (!rect) return;
                      setHovered({
                        provKey: name,
                        x: e.clientX - rect.left,
                        y: e.clientY - rect.top,
                      });
                    }}
                    className="cursor-pointer transition-[fill-opacity,stroke] duration-150 focus:outline-none"
                  />
                );
              })}

              {/* Concentric ember glow rings on Top 3 provinces */}
              {topThreeKeys.map((provKey, idx) => {
                const pos = centroids.get(provKey);
                if (!pos) return null;
                if (selectedProvince && selectedProvince !== provKey) {
                  return null;
                }
                const baseRadius = (idx === 0 ? 15 : idx === 1 ? 12 : 10) / zoom;
                const coreRadius = (idx === 0 ? 4.2 : 3.2) / zoom;

                return (
                  <g
                    key={`glow-${provKey}`}
                    className="pointer-events-none"
                    transform={`translate(${pos[0]}, ${pos[1]})`}
                  >
                    <circle
                      r={baseRadius * 1.45}
                      fill="rgba(234, 88, 12, 0.16)"
                    />
                    <circle
                      r={baseRadius}
                      fill="none"
                      stroke="#fb923c"
                      strokeOpacity={0.65}
                      strokeWidth={1.2 / zoom}
                      className="ember-ring-pulse"
                    />
                    <circle
                      r={coreRadius}
                      fill="#fff7ed"
                      stroke="#f97316"
                      strokeWidth={1.5 / zoom}
                    />
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Floating zoom controls (top-right) */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-[12px] border border-white/12 bg-[#14100e]/85 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Perbesar peta"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#d6d3d1] transition-colors hover:bg-white/10 hover:text-[#f5f5f4]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 1}
              aria-label="Perkecil peta"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#d6d3d1] transition-colors hover:bg-white/10 hover:text-[#f5f5f4] disabled:opacity-35"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset posisi dan zoom peta"
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-[#d6d3d1] transition-colors hover:bg-white/10 hover:text-[#f5f5f4]"
            >
              <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset Peta</span>
            </button>
          </div>

          {/* Floating desktop legend (bottom-left) */}
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 hidden items-center gap-2.5 rounded-xl border border-white/10 bg-[#14100e]/82 px-3 py-2 text-[11px] text-[#d6d3d1] backdrop-blur-md sm:flex">
            <span className="font-medium text-[#a8a29e]">Intensitas:</span>
            <div className="flex items-center gap-1">
              <span className="text-[#948d88]">Rendah</span>
              {MAP_TIER_COLORS.slice(1).map((color, idx) => (
                <span
                  key={color}
                  className="h-2.5 w-5 rounded-[3px] border border-white/10"
                  style={{ backgroundColor: color }}
                  title={`Tingkat ${idx + 1}`}
                />
              ))}
              <span className="text-[#948d88]">Puncak</span>
            </div>
          </div>

          {/* Empty state overlay when filter produces 0 rows */}
          {!hasAnyPositiveData && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0b0908]/80 p-4 text-center backdrop-blur-sm">
              <p className="text-sm font-semibold text-[#f5f5f4]">
                Tidak ada titik api pada kombinasi filter ini
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#a8a29e]">
                Coba pilih tahun atau wilayah lain, atau kembalikan ke skala
                nasional.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-3 rounded-[10px] border border-orange-500/45 bg-orange-600/20 px-4 py-2 text-xs font-semibold text-orange-100 transition-colors hover:bg-orange-600/35"
              >
                Reset Filter
              </button>
            </div>
          )}

          {/* Desktop floating cursor tooltip */}
          <AnimatePresence>
            {!isTouchViewport && hovered && (
              <motion.div
                key={hovered.provKey}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.12 }}
                className="pointer-events-none absolute z-20 w-[236px] rounded-xl border border-white/15 bg-[#14100e]/92 p-3 text-xs shadow-2xl backdrop-blur-xl"
                style={{
                  left: Math.min(
                    Math.max(12, hovered.x + 14),
                    Math.max(12, size.width - 252),
                  ),
                  top: Math.min(
                    Math.max(12, hovered.y - 12),
                    Math.max(12, size.height - 148),
                  ),
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#f5f5f4]">
                      {hoveredStat?.label ?? hovered.provKey}
                    </p>
                    <p className="text-[11px] text-[#948d88]">
                      {hoveredStat?.region ?? "Indonesia"}
                    </p>
                  </div>
                  {hoveredStat && hoveredStat.hotspots > 0 && (
                    <span className="tabular-nums rounded-full border border-orange-500/40 bg-orange-500/15 px-2 py-0.5 text-[10px] font-semibold text-orange-200">
                      #{hoveredStat.rank}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-white/10 pt-2">
                  <div>
                    <span className="block text-[10px] text-[#948d88]">
                      Titik Api
                    </span>
                    <span className="tabular-nums font-semibold text-[#f5f5f4]">
                      {formatNumber(hoveredStat?.hotspots ?? 0)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#948d88]">
                      High Conf.
                    </span>
                    <span className="tabular-nums font-semibold text-amber-300">
                      {hoveredStat
                        ? `${formatNumber(hoveredStat.highConf)} (${formatPercent(hoveredStat.highConfPct)})`
                        : "0"}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="block text-[10px] text-[#948d88]">
                      Total FRP
                    </span>
                    <span className="tabular-nums font-semibold text-emerald-300">
                      {formatCompactNumber(hoveredStat?.frp ?? 0)} MW
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-[10px] text-orange-300/90">
                  {selectedProvince === hovered.provKey
                    ? "Klik untuk menghapus filter provinsi"
                    : "Klik untuk memfilter provinsi ini"}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile legend strip */}
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#a8a29e] sm:hidden">
          <span>Intensitas titik api:</span>
          <div className="flex items-center gap-1">
            <span>Rendah</span>
            {MAP_TIER_COLORS.slice(1).map((color, idx) => (
              <span
                key={color}
                className="h-2 w-4 rounded-[2px]"
                style={{ backgroundColor: color }}
                title={`Tingkat ${idx + 1}`}
              />
            ))}
            <span>Puncak</span>
          </div>
        </div>

        {/* Mobile bottom tooltip card when a province is tapped */}
        <AnimatePresence>
          {isTouchViewport && mobileStat && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="mt-3 rounded-xl border border-orange-500/35 bg-[#17120f] p-3 text-xs sm:hidden"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-[#f5f5f4]">
                      {mobileStat.label}
                    </p>
                    {mobileStat.hotspots > 0 && (
                      <span className="tabular-nums rounded-full bg-orange-500/20 px-2 py-0.5 text-[10px] font-semibold text-orange-200">
                        #{mobileStat.rank}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#948d88]">
                    Wilayah {mobileStat.region}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileInspectedKey(null);
                    if (selectedProvince === mobileStat.key) {
                      onSelectProvince(mobileStat.key);
                    }
                  }}
                  aria-label="Tutup detail provinsi"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#a8a29e]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-white/10 pt-2">
                <div>
                  <span className="block text-[10px] text-[#948d88]">
                    Titik Api
                  </span>
                  <span className="tabular-nums font-semibold text-[#f5f5f4]">
                    {formatNumber(mobileStat.hotspots)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#948d88]">
                    High Conf.
                  </span>
                  <span className="tabular-nums font-semibold text-amber-300">
                    {formatPercent(mobileStat.highConfPct)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#948d88]">
                    Total FRP
                  </span>
                  <span className="tabular-nums font-semibold text-emerald-300">
                    {formatCompactNumber(mobileStat.frp)} MW
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>
    </section>
  );
}
