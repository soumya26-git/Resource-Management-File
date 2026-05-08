import * as React from "react";
import { createRoot } from "react-dom/client";
import rawSections from "../data/useCaseSections.json";

type Tone = "critical" | "watch" | "healthy";
type Persona = "cssEvp" | "resourceMgmt";
type Family =
  | "supply-vs-demand"
  | "delivery-mix"
  | "capacity-supply"
  | "skill-bench-gap"
  | "hiring-recruitment"
  | "demand-forecast";
type KpiSample = { unit: string; actual: number; target: number; status: Tone; trend: number[] };
type Kpi = { name: string; sample: KpiSample };
type CompareRow = { label: string; actual?: number; target?: number; value?: number; tone?: Tone };
type DualRow = { label: string; demand: number; supply: number };
type PoolRow = { pool: string; value: number };
type WatchRow = { region: string; ratio: number; gap: number; risk: Tone };
type Driver = { label: string; value: string; tone: Tone };
type HeatCell = { segment: string; gap: number; tone: Tone };
type TrendChart = {
  title: string;
  type: "line";
  labels: string[];
  leftSeries: number[];
  rightSeries: number[];
  leftLabel: string;
  rightLabel: string;
};
type CompareChart = { title: string; type: "compare"; rows: CompareRow[]; unit: string; positiveNegative: boolean };
type VerticalBarChart = { title: string; type: "vertical-bar"; rows: CompareRow[]; unit: string; positiveNegative?: boolean };
type DualChart = { title: string; type: "dual"; rows: DualRow[]; leftLabel: string; rightLabel: string; unit: string };
type StackedPairChart = { title: string; type: "stacked-pair"; actual: PoolRow[]; target: PoolRow[] };
type StackedBarChart = {
  title: string;
  type: "stacked-bar";
  unit: string;
  rows: Array<{ label: string; segments: Array<{ label: string; value: number; tone?: Tone }> }>;
};
type StoryChart = TrendChart | CompareChart | VerticalBarChart | DualChart | StackedPairChart | StackedBarChart;
type Storyline = {
  badge: string;
  title: string;
  kpis: string[];
  signalChart: StoryChart;
  signalText: string;
  patternChart: StoryChart;
  patternText: string;
  rootCauseDrivers: Driver[];
  actionChart: StoryChart;
  actionText: string;
  impact: string;
  primaryCta: { label: string };
  secondaryCta: { label: string };
};
type SupplySection = {
  title: string;
  kpis: Kpi[];
  storylines: Storyline[];
  dashboard: { trend: { labels: string[]; demand: number[]; supply: number[] }; watchlist: WatchRow[] };
  attributeSeries: { regionCoverage: CompareRow[]; skillGap: DualRow[]; jobProfileRisk: CompareRow[] };
  drivers: Driver[];
  heatmap: HeatCell[];
};
type DeliverySection = {
  title: string;
  kpis: Kpi[];
  storylines: Storyline[];
  dashboard: { actual: PoolRow[]; target: PoolRow[]; variance: Array<{ pool: string; variance: number }> };
  attributeSeries: { regionVariance: CompareRow[]; practiceMix: CompareRow[]; projectTypeSubco: CompareRow[] };
  impact: Array<{ metric: string; change: string; note: string }>;
  optimizer: { recommendation: string; tradeOff: string; approvalPath: string };
};
type MetricItem = { label: string; value: string; note?: string };
type DetailPanel = {
  eyebrow: string;
  title: string;
  emphasis?: boolean;
  chart?: StoryChart;
  caption?: string;
  footer?: Array<{ label: string; value: string }>;
  metrics?: MetricItem[];
  table?: { columns: string[]; rows: string[][] };
  notes?: string[];
};
type DetailGroup = { layout?: "single" | "two" | "three"; panels: DetailPanel[] };
type NarrativeSection = {
  title: string;
  kpis: Kpi[];
  storylines: Storyline[];
  details: DetailGroup[];
};
type UseCaseSections = {
  supplyVsDemand: SupplySection;
  deliveryMix: DeliverySection;
  capacitySupply: NarrativeSection;
  skillBenchGap: NarrativeSection;
  hiringRecruitment: NarrativeSection;
  demandForecast: NarrativeSection;
};

const sections = rawSections as UseCaseSections;
const h = React.createElement;
const roots = new WeakMap<HTMLElement, { render(node: any): void; unmount(): void }>();
const statusLabel: Record<Tone, string> = {
  critical: "Action needed",
  watch: "Watch",
  healthy: "Healthy",
};
const poolTone: Record<string, string> = {
  Local: "pool-local",
  "Inter-Region": "pool-inter",
  "GSE / Global": "pool-global",
  Subcontractor: "pool-subco",
};
const chartPalette = ["#2f6fdf", "#5a87e8", "#7aa8fb", "#9bbff5", "#dbe7fb"];
const executiveRowLimit = 4;

const formatMetric = (value: number, unit: string): string => {
  if (unit === "%") return `${value}%`;
  if (unit === "FTE") return `${value} FTE`;
  if (unit === "pts") return `${value > 0 ? "+" : ""}${value} pts`;
  if (unit === "risk") return `${value}/100`;
  if (unit === "days") return `${value} days`;
  if (unit === "count") return `${value}`;
  if (unit === "score") return `${value}/100`;
  return `${value}`;
};

const toneClass = (tone: Tone): string => `tone-${tone}`;
const signed = (value: number, unit = ""): string => `${value > 0 ? "+" : ""}${value}${unit}`;
const chartValue = (row: CompareRow): number => row.actual ?? row.value ?? 0;
const chartFill = (tone: Tone | undefined, index = 0): string => {
  if (tone === "critical") return "#de4f47";
  if (tone === "healthy") return "#1f8bb5";
  return chartPalette[index % chartPalette.length];
};
const labelLines = (label: string): string[] => {
  const words = label.split(" ");
  if (words.length <= 2) {
    return [label];
  }
  const midpoint = Math.ceil(words.length / 2);
  return [words.slice(0, midpoint).join(" "), words.slice(midpoint).join(" ")];
};
const chartLabel = (
  key: string,
  x: number,
  y: number,
  label: string,
  textAnchor: "start" | "middle" | "end" = "start",
) =>
  h(
    "text",
    { key, x, y, textAnchor, className: "chart-label" },
    ...labelLines(label).map((line, lineIndex) =>
      h("tspan", { key: `${key}-${lineIndex}`, x, dy: lineIndex === 0 ? 0 : 11 }, line),
    ),
  );
const summarize = (text: string, max = 100): string => {
  if (text.length <= max) {
    return text;
  }
  const sliced = text.slice(0, max - 1);
  const boundary = sliced.lastIndexOf(" ");
  return `${(boundary > 50 ? sliced.slice(0, boundary) : sliced).trimEnd()}...`;
};
const roundMetricValue = (value: number, unit: string): number => {
  if (unit === "%" || unit === "pts" || unit === "score" || unit === "risk" || unit === "days" || unit === "count") {
    return Math.round(value);
  }
  if (Math.abs(value) >= 100) {
    return Math.round(value / 10) * 10;
  }
  return Math.round(value);
};
const executiveText = (text: string | undefined, max = 84): string | undefined =>
  text ? summarize(text, max) : undefined;
const executiveTable = (table: DetailPanel["table"]) =>
  table ? { ...table, rows: table.rows.slice(0, 3) } : undefined;
const executiveFooter = (footer: DetailPanel["footer"]) => footer?.slice(0, 2);
const executiveMetrics = (metrics: DetailPanel["metrics"]) =>
  metrics?.slice(0, 3).map((item) => ({ ...item, note: executiveText(item.note, 56) }));
const executiveNotes = (notes: DetailPanel["notes"]) => notes?.slice(0, 1).map((note) => summarize(note, 90));

const adaptKpis = (kpis: Kpi[], persona: Persona): Kpi[] =>
  persona === "resourceMgmt"
    ? kpis
    : kpis.map((item) => ({
        ...item,
        sample: {
          ...item.sample,
          actual: roundMetricValue(item.sample.actual, item.sample.unit),
          target: roundMetricValue(item.sample.target, item.sample.unit),
          trend: item.sample.trend.map((value) => roundMetricValue(value, item.sample.unit)),
        },
      }));

const adaptStorylines = (storylines: Storyline[], persona: Persona): Storyline[] =>
  persona === "resourceMgmt"
    ? storylines
    : storylines.map((story) => ({
        ...story,
        kpis: story.kpis.slice(0, 2),
        signalText: summarize(story.signalText, 76),
        patternText: summarize(story.patternText, 76),
        actionText: summarize(story.actionText, 76),
        impact: summarize(story.impact, 96),
        rootCauseDrivers: story.rootCauseDrivers.slice(0, 2).map((driver) => ({
          ...driver,
          value: summarize(driver.value, 64),
        })),
      }));

const adaptDetailGroups = (details: DetailGroup[], persona: Persona): DetailGroup[] =>
  persona === "resourceMgmt"
    ? details
    : details.map((group) => ({
        ...group,
        panels: group.panels.map((panel) => ({
          ...panel,
          caption: executiveText(panel.caption, 80),
          footer: executiveFooter(panel.footer),
          metrics: executiveMetrics(panel.metrics),
          table: executiveTable(panel.table),
          notes: executiveNotes(panel.notes),
        })),
      }));

const adaptSupplySection = (section: SupplySection, persona: Persona): SupplySection =>
  persona === "resourceMgmt"
    ? section
    : {
        ...section,
        kpis: adaptKpis(section.kpis, persona),
        storylines: adaptStorylines(section.storylines, persona),
        dashboard: {
          ...section.dashboard,
          watchlist: section.dashboard.watchlist.slice(0, 3),
        },
        attributeSeries: {
          regionCoverage: section.attributeSeries.regionCoverage.slice(0, executiveRowLimit),
          skillGap: section.attributeSeries.skillGap.slice(0, executiveRowLimit),
          jobProfileRisk: section.attributeSeries.jobProfileRisk.slice(0, executiveRowLimit),
        },
        drivers: section.drivers.slice(0, executiveRowLimit).map((driver) => ({
          ...driver,
          value: summarize(driver.value, 64),
        })),
        heatmap: section.heatmap.slice(0, 6),
      };

const adaptDeliverySection = (section: DeliverySection, persona: Persona): DeliverySection =>
  persona === "resourceMgmt"
    ? section
    : {
        ...section,
        kpis: adaptKpis(section.kpis, persona),
        storylines: adaptStorylines(section.storylines, persona),
        dashboard: {
          ...section.dashboard,
          variance: section.dashboard.variance.slice(0, executiveRowLimit),
        },
        attributeSeries: {
          regionVariance: section.attributeSeries.regionVariance.slice(0, executiveRowLimit),
          practiceMix: section.attributeSeries.practiceMix.slice(0, executiveRowLimit),
          projectTypeSubco: section.attributeSeries.projectTypeSubco.slice(0, executiveRowLimit),
        },
        impact: section.impact.slice(0, 3).map((item) => ({ ...item, note: summarize(item.note, 62) })),
        optimizer: {
          recommendation: summarize(section.optimizer.recommendation, 96),
          tradeOff: summarize(section.optimizer.tradeOff, 96),
          approvalPath: summarize(section.optimizer.approvalPath, 96),
        },
      };

const adaptNarrativeSection = (section: NarrativeSection, persona: Persona): NarrativeSection =>
  persona === "resourceMgmt"
    ? section
    : {
        ...section,
        kpis: adaptKpis(section.kpis, persona),
        storylines: adaptStorylines(section.storylines, persona),
        details: adaptDetailGroups(section.details, persona),
      };

const Sparkline = ({ series, tone }: { series: number[]; tone: Tone }) => {
  const width = 120;
  const height = 34;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const range = max - min || 1;
  const points = series
    .map((value, index) => {
      const x = 4 + (index * (width - 8)) / Math.max(series.length - 1, 1);
      const y = height - 4 - ((value - min) / range) * (height - 10);
      return `${x},${y}`;
    })
    .join(" ");
  return h(
    "svg",
    { className: `migrated-sparkline ${toneClass(tone)}`, viewBox: `0 0 ${width} ${height}`, "aria-hidden": "true" },
    h("polyline", { points }),
  );
};

const LineChart = ({
  labels,
  leftSeries,
  rightSeries,
  leftLabel,
  rightLabel,
}: {
  labels: string[];
  leftSeries: number[];
  rightSeries: number[];
  leftLabel: string;
  rightLabel: string;
}) => {
  const width = 620;
  const height = 280;
  const all = [...leftSeries, ...rightSeries];
  const min = Math.min(...all) - 40;
  const max = Math.max(...all) + 40;
  const range = max - min || 1;
  const points = (series: number[]) =>
    series
      .map((value, index) => {
        const x = 40 + (index * (width - 80)) / Math.max(series.length - 1, 1);
        const y = height - 32 - ((value - min) / range) * (height - 76);
        return `${x},${y}`;
      })
      .join(" ");
  const markers = (series: number[]) =>
    series.map((value, index) => ({
      key: `${index}-${value}`,
      x: 40 + (index * (width - 80)) / Math.max(series.length - 1, 1),
      y: height - 32 - ((value - min) / range) * (height - 76),
    }));

  return h(
    "svg",
    { viewBox: `0 0 ${width} ${height}`, className: "migrated-chart-svg", "aria-hidden": "true" },
    h("line", { x1: 40, y1: height - 32, x2: width - 20, y2: height - 32, className: "axis-line" }),
    h("line", { x1: 40, y1: 18, x2: 40, y2: height - 32, className: "axis-line" }),
    h("polyline", { points: points(leftSeries), className: "line-demand" }),
    h("polyline", { points: points(rightSeries), className: "line-supply" }),
    ...markers(leftSeries).map((point) =>
      h("circle", { key: `left-${point.key}`, cx: point.x, cy: point.y, r: 5, className: "line-point demand" }),
    ),
    ...markers(rightSeries).map((point) =>
      h("circle", { key: `right-${point.key}`, cx: point.x, cy: point.y, r: 5, className: "line-point supply" }),
    ),
    ...labels.map((label, index) => {
      const x = 40 + (index * (width - 80)) / Math.max(labels.length - 1, 1);
      return h("text", { key: `${label}-${index}`, x, y: height - 8, textAnchor: "middle" }, label);
    }),
    h("text", { x: 58, y: 28, className: "chart-note" }, leftLabel),
    h("text", { x: 148, y: 28, className: "chart-note alt" }, rightLabel),
  );
};

const CompareBarChart = ({ rows, unit, positiveNegative }: CompareChart) => {
  const width = 620;
  const barGap = 22;
  const rowHeight = 32;
  const height = rows.length * (rowHeight + barGap) + 52;
  const maxValue = positiveNegative
    ? Math.max(...rows.map((row) => Math.max(Math.abs(row.actual ?? row.value ?? 0), Math.abs(row.target ?? 0))), 1)
    : Math.max(...rows.flatMap((row) => [Math.abs(row.actual ?? row.value ?? 0), Math.abs(row.target ?? 0)]), 1);
  const zeroX = positiveNegative ? 320 : 170;
  const usableWidth = positiveNegative ? 240 : 390;
  const valueWidth = (value: number): number => (Math.abs(value) / maxValue) * usableWidth;

  return h(
    "svg",
    { viewBox: `0 0 ${width} ${height}`, className: "migrated-chart-svg", "aria-hidden": "true" },
    ...rows.flatMap((row, index) => {
      const y = 28 + index * (rowHeight + barGap);
      const actual = row.actual ?? row.value ?? 0;
      const target = row.target ?? 0;
      const actualWidth = valueWidth(actual);
      const targetWidth = valueWidth(target);
      const actualX = positiveNegative && actual < 0 ? zeroX - actualWidth : zeroX;
      const targetX = positiveNegative && target < 0 ? zeroX - targetWidth : zeroX;
      return [
        chartLabel(`${row.label}-label`, 8, y + 12, row.label),
        positiveNegative
          ? h("line", { key: `${row.label}-axis`, x1: zeroX, y1: y - 4, x2: zeroX, y2: y + 34, className: "axis-line" })
          : null,
        h("rect", { key: `${row.label}-target`, x: targetX, y, width: targetWidth, height: 10, rx: 5, className: "bar-target" }),
        h("rect", {
          key: `${row.label}-actual`,
          x: actualX,
          y: y + 14,
          width: actualWidth,
          height: 10,
          rx: 5,
          className: `bar-actual ${toneClass(row.tone ?? "watch")}`,
        }),
        h("text", { key: `${row.label}-value`, x: positiveNegative ? width - 16 : 586, y: y + 12, textAnchor: "end" }, signed(actual, unit)),
        row.target !== undefined
          ? h(
              "text",
              { key: `${row.label}-target-value`, x: positiveNegative ? width - 16 : 586, y: y + 28, textAnchor: "end" },
              `Target ${signed(target, unit)}`,
            )
          : null,
      ];
    }),
  );
};

const VerticalBarChart = ({ rows, unit, positiveNegative = false }: VerticalBarChart) => {
  const width = 620;
  const height = 290;
  const left = 24;
  const right = 18;
  const top = 22;
  const bottom = 62;
  const values = rows.map(chartValue);
  const minValue = positiveNegative ? Math.min(...values, 0) : 0;
  const maxValue = Math.max(...values, 0, 1);
  const range = maxValue - minValue || 1;
  const chartHeight = height - top - bottom;
  const zeroY = top + ((maxValue - 0) / range) * chartHeight;
  const step = (width - left - right) / Math.max(rows.length, 1);
  const barWidth = Math.min(78, step * 0.56);
  const yFor = (value: number) => top + ((maxValue - value) / range) * chartHeight;

  return h(
    "svg",
    { viewBox: `0 0 ${width} ${height}`, className: "migrated-chart-svg", "aria-hidden": "true" },
    h("line", { x1: left, y1: zeroY, x2: width - right, y2: zeroY, className: "axis-line" }),
    ...rows.flatMap((row, index) => {
      const value = chartValue(row);
      const x = left + index * step + (step - barWidth) / 2;
      const y = value >= 0 ? yFor(value) : zeroY;
      const barHeight = Math.max(2, Math.abs(yFor(value) - zeroY));
      const labelY = value >= 0 ? y - 8 : y + barHeight + 14;
      const labelX = x + barWidth / 2;
      return [
        h("rect", {
          key: `${row.label}-bar`,
          x,
          y,
          width: barWidth,
          height: barHeight,
          rx: 10,
          className: `vertical-bar ${toneClass(row.tone ?? "watch")}`,
        }),
        h("text", { key: `${row.label}-value`, x: labelX, y: labelY, textAnchor: "middle", className: "chart-label" }, signed(value, unit)),
        h(
          "text",
          { key: `${row.label}-label`, x: labelX, y: height - 26, textAnchor: "middle", className: "chart-label" },
          ...labelLines(row.label).map((line, lineIndex) =>
            h("tspan", { key: `${row.label}-${lineIndex}`, x: labelX, dy: lineIndex === 0 ? 0 : 13 }, line),
          ),
        ),
      ];
    }),
  );
};

const DualBarChart = ({ rows, leftLabel, rightLabel, unit }: DualChart) => {
  const width = 620;
  const barGap = 20;
  const rowHeight = 38;
  const height = rows.length * (rowHeight + barGap) + 56;
  const maxValue = Math.max(...rows.flatMap((row) => [row.demand, row.supply]), 1);
  const labelX = 8;
  const startX = 180;
  const usableWidth = 380;
  const valueWidth = (value: number): number => (value / maxValue) * usableWidth;

  return h(
    "svg",
    { viewBox: `0 0 ${width} ${height}`, className: "migrated-chart-svg", "aria-hidden": "true" },
    h("text", { x: startX, y: 16, className: "chart-note" }, leftLabel),
    h("text", { x: startX + 90, y: 16, className: "chart-note alt" }, rightLabel),
    ...rows.flatMap((row, index) => {
      const y = 28 + index * (rowHeight + barGap);
      return [
        chartLabel(`${row.label}-label`, labelX, y + 14, row.label),
        h("rect", { key: `${row.label}-demand`, x: startX, y, width: valueWidth(row.demand), height: 12, rx: 6, className: "bar-demand" }),
        h("rect", { key: `${row.label}-supply`, x: startX, y: y + 16, width: valueWidth(row.supply), height: 12, rx: 6, className: "bar-supply" }),
        h("text", { key: `${row.label}-demand-value`, x: width - 16, y: y + 10, textAnchor: "end" }, `${row.demand}${unit}`),
        h("text", { key: `${row.label}-supply-value`, x: width - 16, y: y + 30, textAnchor: "end" }, `${row.supply}${unit}`),
      ];
    }),
  );
};

const polarPoint = (cx: number, cy: number, radius: number, angle: number): string => {
  const x = cx + Math.cos(angle) * radius;
  const y = cy + Math.sin(angle) * radius;
  return `${x},${y}`;
};

const PieChart = ({
  rows,
  doughnut,
}: {
  rows: Array<{ label: string; value: number; tone?: Tone }>;
  doughnut?: boolean;
}) => {
  const size = 240;
  const center = size / 2;
  const radius = doughnut ? 76 : 82;
  const innerRadius = doughnut ? 46 : 0;
  const total = rows.reduce((sum, row) => sum + Math.abs(row.value), 0) || 1;
  let startAngle = -Math.PI / 2;

  const arcPath = (start: number, end: number): string => {
    const largeArc = end - start > Math.PI ? 1 : 0;
    const outerStart = polarPoint(center, center, radius, start);
    const outerEnd = polarPoint(center, center, radius, end);
    if (!doughnut) {
      return `M ${center},${center} L ${outerStart} A ${radius},${radius} 0 ${largeArc} 1 ${outerEnd} Z`;
    }
    const innerEnd = polarPoint(center, center, innerRadius, end);
    const innerStart = polarPoint(center, center, innerRadius, start);
    return `M ${outerStart} A ${radius},${radius} 0 ${largeArc} 1 ${outerEnd} L ${innerEnd} A ${innerRadius},${innerRadius} 0 ${largeArc} 0 ${innerStart} Z`;
  };

  return h(
    "div",
    { className: "migrated-polar-wrap" },
    h(
      "svg",
      { viewBox: `0 0 ${size} ${size}`, className: "migrated-chart-svg migrated-polar-svg", "aria-hidden": "true" },
      ...rows.map((row, index) => {
        const slice = (Math.abs(row.value) / total) * Math.PI * 2;
        const endAngle = startAngle + slice;
        const path = arcPath(startAngle, endAngle);
        startAngle = endAngle;
        return h("path", { key: row.label, d: path, fill: chartFill(row.tone, index), opacity: 0.92 });
      }),
      doughnut ? h("circle", { cx: center, cy: center, r: innerRadius - 2, fill: "#fff" }) : null,
    ),
    h(
      "div",
      { className: "migrated-polar-legend" },
      ...rows.map((row, index) =>
        h(
          "div",
          { key: row.label, className: "migrated-polar-legend-row" },
          h("span", { className: `migrated-polar-dot tone-${row.tone ?? "watch"} color-${index}` }),
          h("strong", null, row.label),
          h("span", null, row.value),
        ),
      ),
    ),
  );
};

const RadarChart = ({ rows, leftLabel, rightLabel, unit }: DualChart) => {
  const size = 320;
  const center = size / 2;
  const radius = 112;
  const maxValue = Math.max(...rows.flatMap((row) => [row.demand, row.supply]), 1);
  const angleStep = (Math.PI * 2) / rows.length;
  const pointFor = (value: number, index: number) => {
    const angle = -Math.PI / 2 + index * angleStep;
    const scaled = (value / maxValue) * radius;
    const x = center + Math.cos(angle) * scaled;
    const y = center + Math.sin(angle) * scaled;
    return `${x},${y}`;
  };
  const labelPoint = (index: number) => {
    const angle = -Math.PI / 2 + index * angleStep;
    return {
      x: center + Math.cos(angle) * (radius + 24),
      y: center + Math.sin(angle) * (radius + 24),
    };
  };

  return h(
    "div",
    { className: "migrated-polar-wrap" },
    h(
      "svg",
      { viewBox: `0 0 ${size} ${size}`, className: "migrated-chart-svg migrated-polar-svg", "aria-hidden": "true" },
      ...Array.from({ length: 4 }, (_, ring) =>
        h("circle", {
          key: `ring-${ring}`,
          cx: center,
          cy: center,
          r: ((ring + 1) / 4) * radius,
          className: "radar-ring",
        }),
      ),
      ...rows.map((row, index) => {
        const angle = -Math.PI / 2 + index * angleStep;
        const outer = polarPoint(center, center, radius, angle);
        const label = labelPoint(index);
        return [
          h("line", { key: `${row.label}-axis`, x1: center, y1: center, x2: Number(outer.split(",")[0]), y2: Number(outer.split(",")[1]), className: "axis-line" }),
          chartLabel(`${row.label}-text`, label.x, label.y - (labelLines(row.label).length - 1) * 5, row.label, "middle"),
        ];
      }),
      h("polygon", { points: rows.map((row, index) => pointFor(row.demand, index)).join(" "), className: "radar-demand" }),
      h("polygon", { points: rows.map((row, index) => pointFor(row.supply, index)).join(" "), className: "radar-supply" }),
    ),
    h(
      "div",
      { className: "migrated-radar-note" },
      h("span", { className: "migrated-chart-note-chip demand" }, leftLabel),
      h("span", { className: "migrated-chart-note-chip supply" }, rightLabel),
      h("span", null, unit),
    ),
  );
};

const StackedMixBar = ({ rows }: { rows: PoolRow[] }) => {
  const total = rows.reduce((sum, row) => sum + row.value, 0) || 1;
  return h(
    "div",
    { className: "migrated-stacked-bar" },
    ...rows.map((row) =>
      h(
        "span",
        {
          key: row.pool,
          className: `migrated-mix-segment ${poolTone[row.pool] ?? "pool-local"}`,
          style: { width: `${(row.value / total) * 100}%` },
        },
        `${row.value}%`,
      ),
    ),
  );
};

const StackedBarChart = ({ rows, unit }: StackedBarChart) => {
  const width = 620;
  const rowHeight = 18;
  const gap = 28;
  const startX = 150;
  const usableWidth = 430;
  const height = rows.length * (rowHeight + gap) + 86;
  const legend = Array.from(new Map(rows.flatMap((row) => row.segments.map((segment) => [segment.label, segment]))).values());

  return h(
    "div",
    { className: "migrated-stacked-chart-wrap" },
    h(
      "svg",
      { viewBox: `0 0 ${width} ${height}`, className: "migrated-chart-svg", "aria-hidden": "true" },
      ...rows.flatMap((row, rowIndex) => {
        const total = row.segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
        const y = 28 + rowIndex * (rowHeight + gap);
        let currentX = startX;
        return [
          chartLabel(`${row.label}-label`, 8, y + 13, row.label),
          h("rect", { key: `${row.label}-track`, x: startX, y, width: usableWidth, height: rowHeight, rx: 9, className: "stacked-track" }),
          ...row.segments.map((segment, segmentIndex) => {
            const segmentWidth = (segment.value / total) * usableWidth;
            const node = h("rect", {
              key: `${row.label}-${segment.label}`,
              x: currentX,
              y,
              width: segmentWidth,
              height: rowHeight,
              fill: chartFill(segment.tone, segmentIndex),
            });
            currentX += segmentWidth;
            return node;
          }),
          h("text", { key: `${row.label}-total`, x: width - 12, y: y + 13, textAnchor: "end", className: "chart-label" }, `${total}${unit}`),
        ];
      }),
    ),
    h(
      "div",
      { className: "migrated-chart-legend" },
      ...legend.map((segment, index) =>
        h(
          "span",
          { key: segment.label, className: "migrated-chart-legend-item" },
          h("i", { style: { background: chartFill(segment.tone, index) } }),
          `${segment.label} (${segment.value}${unit})`,
        ),
      ),
    ),
  );
};

const StoryChart = ({ chart }: { chart: StoryChart }) => {
  if (chart.type === "line") {
    return h(LineChart, chart);
  }
  if (chart.type === "vertical-bar") {
    return h(VerticalBarChart, chart);
  }
  if (chart.type === "stacked-bar") {
    return h(StackedBarChart, chart);
  }
  if (chart.type === "compare") {
    const allPositive = chart.rows.every((row) => (row.actual ?? row.value ?? 0) >= 0 && (row.target ?? 0) >= 0);
    const noTargets = chart.rows.every((row) => row.target === undefined);
    const values = chart.rows.map((row) => row.actual ?? row.value ?? 0);
    const total = values.reduce((sum, value) => sum + value, 0);
    const looksLikeShare = chart.unit.trim() === "%" && allPositive && noTargets && total >= 90 && total <= 110;
    return looksLikeShare
      ? h(PieChart, {
          rows: chart.rows.map((row) => ({ label: row.label, value: row.actual ?? row.value ?? 0, tone: row.tone })),
          doughnut: false,
        })
      : h(CompareBarChart, chart);
  }
  if (chart.type === "dual") {
    return h(RadarChart, chart);
  }
  if (chart.type === "stacked-pair") {
    return h(
      "div",
      { className: "migrated-doughnut-pair" },
      h("div", { className: "migrated-doughnut-card" }, h("span", { className: "migrated-brief-label" }, "Actual"), h(PieChart, { rows: chart.actual.map((row) => ({ label: row.pool, value: row.value })), doughnut: true })),
      h("div", { className: "migrated-doughnut-card" }, h("span", { className: "migrated-brief-label" }, "Target"), h(PieChart, { rows: chart.target.map((row) => ({ label: row.pool, value: row.value })), doughnut: true })),
    );
  }
  return h(DualBarChart, chart);
};

const StorylineSection = ({
  storylines,
  persona,
}: {
  storylines: Storyline[];
  persona: Persona;
}) =>
  h(
    "section",
    { className: "migrated-storyline-grid" },
    ...storylines.map((story) =>
      h(
        "article",
        { key: story.title, className: "migrated-panel migrated-story-panel" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("h3", null, story.title)), h("span", { className: "migrated-badge" }, story.badge)),
        h("div", { className: "migrated-story-kpis" }, ...story.kpis.map((kpi) => h("span", { key: kpi, className: "migrated-story-pill" }, kpi))),
        h(
          "div",
          { className: "migrated-story-visual-grid" },
          h("div", { className: "migrated-story-visual-card" }, h("h4", null, story.signalChart.title), h(StoryChart, { chart: story.signalChart }), h("p", { className: "migrated-story-caption" }, summarize(story.signalText))),
          h("div", { className: "migrated-story-visual-card" }, h("h4", null, story.patternChart.title), h(StoryChart, { chart: story.patternChart }), h("p", { className: "migrated-story-caption" }, summarize(story.patternText))),
          h("div", { className: "migrated-story-visual-card" }, h("h4", null, story.actionChart.title), h(StoryChart, { chart: story.actionChart }), h("p", { className: "migrated-story-caption" }, summarize(story.actionText))),
        ),
        persona === "resourceMgmt"
          ? h(
              "div",
              { className: "migrated-driver-grid migrated-story-drivers" },
              ...story.rootCauseDrivers.map((driver) =>
                h(
                  "div",
                  { key: driver.label, className: "migrated-driver-card" },
                  h("span", { className: `migrated-status-chip ${toneClass(driver.tone)}` }, statusLabel[driver.tone]),
                  h("strong", null, driver.label),
                  h("p", null, driver.value),
                ),
              ),
            )
          : null,
      ),
    ),
  );

const KpiStrip = ({ kpis }: { kpis: Kpi[] }) =>
  h(
    "section",
    { className: "migrated-kpi-strip" },
    ...kpis.map((item) =>
      h(
        "article",
        { key: item.name, className: `migrated-summary-card ${toneClass(item.sample.status)}` },
        h("div", { className: "migrated-card-topline" }, h("h3", null, item.name), h("span", { className: `migrated-status-chip ${toneClass(item.sample.status)}` }, statusLabel[item.sample.status])),
        h("div", { className: "migrated-summary-value" }, formatMetric(item.sample.actual, item.sample.unit)),
        h("div", { className: "migrated-summary-detail" }, `Benchmark ${formatMetric(item.sample.target, item.sample.unit)}`),
        h(Sparkline, { series: item.sample.trend, tone: item.sample.status }),
      ),
    ),
  );

const DetailPanelCard = ({
  panel,
  emphasis = panel.emphasis,
}: {
  panel: DetailPanel;
  emphasis?: boolean;
}) =>
  h(
    "article",
    { className: `migrated-panel${emphasis ? " emphasis" : ""}` },
    h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, panel.eyebrow), h("h3", null, panel.title))),
    panel.chart ? h(StoryChart, { chart: panel.chart }) : null,
    panel.caption ? h("p", { className: "migrated-story-caption" }, summarize(panel.caption)) : null,
    panel.footer
      ? h(
          "div",
          { className: "migrated-chart-footer" },
          ...panel.footer.map((item) =>
            h("div", { key: item.label }, h("strong", null, item.value), h("span", null, item.label)),
          ),
        )
      : null,
    panel.metrics
      ? h(
          "div",
          { className: "migrated-metric-grid" },
          ...panel.metrics.map((item) =>
            h(
              "div",
              { key: item.label, className: "migrated-metric-card" },
              h("strong", null, item.value),
              h("span", null, item.label),
              item.note ? h("p", null, item.note) : null,
            ),
          ),
        )
      : null,
    panel.table
      ? h(
          "table",
          { className: "migrated-data-table" },
          h(
            "thead",
            null,
            h(
              "tr",
              null,
              ...panel.table.columns.map((column) => h("th", { key: column }, column)),
            ),
          ),
          h(
            "tbody",
            null,
            ...panel.table.rows.map((row, rowIndex) =>
              h(
                "tr",
                { key: `${panel.title}-${rowIndex}` },
                ...row.map((cell, cellIndex) => h("td", { key: `${panel.title}-${rowIndex}-${cellIndex}` }, cell)),
              ),
            ),
          ),
        )
      : null,
    panel.notes
      ? h(
          "div",
          { className: "migrated-briefing-note" },
          ...panel.notes.map((note, noteIndex) => h("p", { key: `${panel.title}-note-${noteIndex}` }, note)),
        )
      : null,
  );

const groupClassName = (group: DetailGroup, groupIndex: number): string => {
  const layoutClass = group.layout === "two" ? " two" : group.layout === "single" ? " single" : "";
  const dashboardClass = groupIndex === 0 && group.layout === "three" ? " extracted-primary" : " extracted-support";
  return `migrated-panel-grid${layoutClass}${dashboardClass}`;
};

type CapacityDashboardKey =
  | "summary"
  | "supply-availability"
  | "hiring-attrition"
  | "capacity-utilization"
  | "skill-view"
  | "dq-checks";

const capacityDashboardTabs: Array<{ key: CapacityDashboardKey; label: string }> = [
  { key: "summary", label: "Summary" },
  { key: "supply-availability", label: "Supply & Availability" },
  { key: "hiring-attrition", label: "Hiring & Attrition" },
  { key: "capacity-utilization", label: "Capacity & Utilization" },
  { key: "skill-view", label: "Skill View" },
  { key: "dq-checks", label: "DQ checks" },
];

const getKpiByName = (section: NarrativeSection, name: string): Kpi | undefined =>
  section.kpis.find((kpi) => kpi.name.toLowerCase() === name.toLowerCase());

const getTrendLabels = (section: NarrativeSection): string[] => {
  const signal = section.storylines[0]?.signalChart;
  if (signal && signal.type === "line") {
    return signal.labels;
  }
  return ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];
};

const trendFromKpi = (kpi: Kpi | undefined, fallback: number[]): number[] =>
  kpi?.sample.trend?.length ? kpi.sample.trend : fallback;

const valueFromKpi = (kpi: Kpi | undefined, fallback: number): number => kpi?.sample.actual ?? fallback;

const targetFromKpi = (kpi: Kpi | undefined, fallback: number): number => kpi?.sample.target ?? fallback;

const buildCapacityDashboardPages = (section: NarrativeSection): Record<Exclude<CapacityDashboardKey, "summary">, DetailGroup[]> => {
  const labels = getTrendLabels(section);
  const supplyForecast = getKpiByName(section, "Supply Forecast");
  const availability = getKpiByName(section, "Availability");
  const tentativeAttrition = getKpiByName(section, "Tentative Attrition Forecast");
  const hiringPipeline = getKpiByName(section, "Hiring Pipeline");
  const benchPct = getKpiByName(section, "Bench %");
  const confirmedSchedule = getKpiByName(section, "Confirmed Schedule");

  const supplyTrend = trendFromKpi(supplyForecast, [1040, 1072, 1106, 1134, 1162, 1180]);
  const availabilityTrend = trendFromKpi(availability, [1006, 996, 984, 986, 1001, 1018]);
  const tentativeAttritionTrend = trendFromKpi(tentativeAttrition, [22, 27, 31, 37, 42, 46]);
  const benchTrend = trendFromKpi(benchPct, [7, 8, 9, 9, 10, 11]);

  const supplyValue = valueFromKpi(supplyForecast, 1180);
  const availabilityValue = valueFromKpi(availability, 1018);
  const confirmedScheduleValue = valueFromKpi(confirmedSchedule, 162);
  const hiringPipelineValue = valueFromKpi(hiringPipeline, 34);
  const tentativeAttritionValue = valueFromKpi(tentativeAttrition, 46);
  const actualAttritionValue = Math.max(tentativeAttritionValue - 9, 0);
  const newJoinersValue = Math.max(hiringPipelineValue - 6, 0);

  const supplyTarget = targetFromKpi(supplyForecast, 1240);
  const availabilityTarget = targetFromKpi(availability, 1120);
  const scheduleTarget = targetFromKpi(confirmedSchedule, 120);

  const utilizationTrend = availabilityTrend.map((value, index) => Math.round((value / Math.max(supplyTrend[index] ?? 1, 1)) * 100));
  const missingTimeTrend = utilizationTrend.map((value) => Math.max(100 - value, 0));
  const preJoinAttritionTrend = tentativeAttritionTrend.map((value) => Math.max(Math.round(value * 0.28), 4));
  const timeToHireTrend = [44, 46, 48, 50, 49, 51];
  const costOfSupplyTrend = supplyTrend.map((value) => Math.round(value * 0.085));

  const pages: Record<Exclude<CapacityDashboardKey, "summary">, DetailGroup[]> = {
    "supply-availability": [
      {
        layout: "three",
        panels: [
          {
            eyebrow: "L1 KPIs",
            title: "Supply | Supply Forecast | Availability",
            emphasis: true,
            chart: {
              title: "Supply & availability trend",
              type: "line",
              labels,
              leftSeries: supplyTrend,
              rightSeries: availabilityTrend,
              leftLabel: "Supply Forecast",
              rightLabel: "Availability",
            },
            caption:
              "Supply KPI alignment: Supply, Supply Forecast, Availability, Confirmed Schedule. Formula references from table.tsv are reflected in trend relationships.",
            footer: [
              { label: "Supply Forecast", value: `${supplyValue} FTE` },
              { label: "Availability", value: `${availabilityValue} FTE` },
              { label: "Confirmed Schedule", value: `${confirmedScheduleValue} FTE` },
            ],
          },
          {
            eyebrow: "L2 KPIs",
            title: "Hiring, joiners, and attrition contribution",
            chart: {
              title: "New Joiners | Hiring Pipeline | Actual Attrition | Tentative Attrition Forecast",
              type: "vertical-bar",
              rows: [
                { label: "New Joiners", actual: newJoinersValue, tone: "healthy" },
                { label: "Hiring Pipeline", actual: hiringPipelineValue, tone: "watch" },
                { label: "Actual Attrition", actual: actualAttritionValue, tone: "critical" },
                { label: "Tentative Attrition", actual: tentativeAttritionValue, tone: "critical" },
              ],
              unit: " FTE",
              positiveNegative: false,
            },
            caption: "L2 alignment: FTE, New Joiners, Hiring Pipeline, Actual Attrition, Tentative Attrition Forecast.",
          },
          {
            eyebrow: "L2 KPI",
            title: "Pyramid (FTE by level)",
            chart: {
              title: "Pyramid by level",
              type: "vertical-bar",
              rows: [
                { label: "L1", actual: Math.round(supplyValue * 0.24), tone: "healthy" },
                { label: "L2", actual: Math.round(supplyValue * 0.31), tone: "watch" },
                { label: "L3", actual: Math.round(supplyValue * 0.28), tone: "watch" },
                { label: "L4+", actual: Math.round(supplyValue * 0.17), tone: "critical" },
              ],
              unit: " FTE",
              positiveNegative: false,
            },
          },
        ],
      },
      {
        layout: "two",
        panels: [
          {
            eyebrow: "L2 KPIs",
            title: "Availability buckets and billable type",
            chart: {
              title: "Availability - Full / Partial buckets",
              type: "stacked-bar",
              rows: [
                {
                  label: "Availability buckets",
                  segments: [
                    { label: "Full", value: 41, tone: "healthy" },
                    { label: "Partial 30-70%", value: 37, tone: "watch" },
                    { label: "Under 30%", value: 22, tone: "critical" },
                  ],
                },
                {
                  label: "Billable type",
                  segments: [
                    { label: "Billable", value: 62, tone: "healthy" },
                    { label: "Productive", value: 23, tone: "watch" },
                    { label: "Non Billable", value: 15, tone: "critical" },
                  ],
                },
              ],
              unit: " %",
            },
            caption: "Alignment: Availability - Full/Partial buckets and Availability - billable type.",
          },
          {
            eyebrow: "L2 KPIs",
            title: "Forecast vs Actual and Cost of Supply",
            chart: {
              title: "Forecast vs Actual snapshot",
              type: "line",
              labels,
              leftSeries: supplyTrend,
              rightSeries: labels.map((_, idx) => Math.max(supplyTrend[idx] - 22 + idx * 2, 0)),
              leftLabel: "Forecast",
              rightLabel: "Actual",
            },
            footer: [
              { label: "Forecast target", value: `${supplyTarget} FTE` },
              { label: "Availability target", value: `${availabilityTarget} FTE` },
              { label: "Schedule target", value: `${scheduleTarget} FTE` },
            ],
            notes: [
              `Cost of Supply trend (derived): ${costOfSupplyTrend.map((value) => `${value} M`).join(" -> ")}.`,
            ],
          },
        ],
      },
    ],
    "hiring-attrition": [
      {
        layout: "three",
        panels: [
          {
            eyebrow: "L1 KPI",
            title: "Attrition Trend",
            emphasis: true,
            chart: {
              title: "Actual vs tentative attrition trend",
              type: "line",
              labels,
              leftSeries: tentativeAttritionTrend.map((value) => Math.max(value - 9, 0)),
              rightSeries: tentativeAttritionTrend,
              leftLabel: "Actual Attrition",
              rightLabel: "Tentative Attrition Forecast",
            },
            caption: "L1 alignment: Attrition Trend.",
          },
          {
            eyebrow: "L2 KPI",
            title: "Time to Hire",
            chart: {
              title: "Time to hire by region",
              type: "compare",
              rows: [
                { label: "EMEA", actual: 55, target: 48, tone: "critical" },
                { label: "North America", actual: 51, target: 46, tone: "watch" },
                { label: "India", actual: 43, target: 42, tone: "healthy" },
                { label: "APAC", actual: 49, target: 45, tone: "watch" },
              ],
              unit: " days",
              positiveNegative: false,
            },
            caption: `Trend baseline (days): ${timeToHireTrend.join(", ")}.`,
          },
          {
            eyebrow: "L2 KPI",
            title: "Pre Joining Attrition",
            chart: {
              title: "Pre joining attrition trend",
              type: "line",
              labels,
              leftSeries: preJoinAttritionTrend,
              rightSeries: labels.map(() => 8),
              leftLabel: "Pre Joining Attrition",
              rightLabel: "Control threshold",
            },
          },
        ],
      },
      {
        layout: "two",
        panels: [
          {
            eyebrow: "Pipeline Insight",
            title: "Hiring pipeline conversion health",
            chart: {
              title: "Pipeline stage conversion",
              type: "vertical-bar",
              rows: [
                { label: "Open reqs", actual: 58, tone: "watch" },
                { label: "Interview", actual: 43, tone: "watch" },
                { label: "Offer", actual: 29, tone: "healthy" },
                { label: "Joined", actual: newJoinersValue, tone: "healthy" },
              ],
              unit: " count",
              positiveNegative: false,
            },
          },
          {
            eyebrow: "Action Focus",
            title: "Hiring and attrition control checks",
            table: {
              columns: ["KPI", "Current", "Expected insight"],
              rows: [
                ["Attrition Trend", `${tentativeAttritionValue} FTE`, "Specialist churn hotspots"],
                ["Time to Hire", `${Math.round(timeToHireTrend.at(-1) ?? 51)} days`, "Region-wise closure velocity"],
                ["Pre Joining Attrition", `${Math.round(preJoinAttritionTrend.at(-1) ?? 10)}%`, "Offer-to-join reliability"],
              ],
            },
          },
        ],
      },
    ],
    "capacity-utilization": [
      {
        layout: "three",
        panels: [
          {
            eyebrow: "L1 KPI",
            title: "Utilisation",
            emphasis: true,
            chart: {
              title: "Utilisation trend from supply vs availability",
              type: "line",
              labels,
              leftSeries: utilizationTrend,
              rightSeries: labels.map(() => 82),
              leftLabel: "Utilisation",
              rightLabel: "Target",
            },
          },
          {
            eyebrow: "L2 KPI",
            title: "Bench and Bench Aging",
            chart: {
              title: "Bench % trend",
              type: "line",
              labels,
              leftSeries: benchTrend,
              rightSeries: labels.map(() => 8),
              leftLabel: "Bench %",
              rightLabel: "Target",
            },
            caption: "Alignment: Bench and Bench Aging.",
          },
          {
            eyebrow: "L2 KPI",
            title: "Bench Aging buckets",
            chart: {
              title: "Bench aging distribution",
              type: "vertical-bar",
              rows: [
                { label: "0-30 days", actual: 22, tone: "healthy" },
                { label: "30-60 days", actual: 31, tone: "watch" },
                { label: "60-90 days", actual: 18, tone: "critical" },
                { label: "90+ days", actual: 11, tone: "critical" },
              ],
              unit: " FTE",
              positiveNegative: false,
            },
          },
        ],
      },
      {
        layout: "two",
        panels: [
          {
            eyebrow: "L2 KPI",
            title: "Missing Time",
            chart: {
              title: "Capacity vs actual time gap",
              type: "line",
              labels,
              leftSeries: missingTimeTrend,
              rightSeries: labels.map(() => 15),
              leftLabel: "Missing Time %",
              rightLabel: "Threshold",
            },
          },
          {
            eyebrow: "Drilldown",
            title: "Missing time by region",
            chart: {
              title: "Region gap %",
              type: "compare",
              rows: [
                { label: "EMEA", actual: 22, target: 15, tone: "critical" },
                { label: "North America", actual: 18, target: 15, tone: "watch" },
                { label: "India", actual: 11, target: 15, tone: "healthy" },
                { label: "APAC", actual: 17, target: 15, tone: "watch" },
              ],
              unit: "%",
              positiveNegative: false,
            },
          },
        ],
      },
    ],
    "skill-view": [
      {
        layout: "three",
        panels: [
          {
            eyebrow: "L2 KPI",
            title: "Availibility by Skill Buckets",
            emphasis: true,
            chart: {
              title: "Skill bucket demand vs available supply",
              type: "dual",
              rows: [
                { label: "Expert", demand: 86, supply: 64 },
                { label: "Intermediate", demand: 74, supply: 69 },
                { label: "Beginner", demand: 51, supply: 72 },
                { label: "Discovery", demand: 39, supply: 55 },
              ],
              leftLabel: "Demand %",
              rightLabel: "Available %",
              unit: "%",
            },
          },
          {
            eyebrow: "L2 KPI",
            title: "Cross Skill",
            chart: {
              title: "Cross-skill redeploy potential",
              type: "compare",
              rows: [
                { label: "Data -> Cloud", actual: 18, target: 14, tone: "healthy" },
                { label: "ERP -> Data", actual: 11, target: 10, tone: "watch" },
                { label: "CX -> ERP", actual: 9, target: 8, tone: "watch" },
                { label: "Cyber -> Cloud", actual: 7, target: 9, tone: "critical" },
              ],
              unit: " FTE",
              positiveNegative: false,
            },
          },
          {
            eyebrow: "L2 KPI",
            title: "Skill / Domain Heatmap",
            chart: {
              title: "Skill-domain concentration",
              type: "vertical-bar",
              rows: [
                { label: "Cloud Data", actual: 84, tone: "critical" },
                { label: "Cyber", actual: 79, tone: "critical" },
                { label: "ERP", actual: 65, tone: "watch" },
                { label: "CX", actual: 58, tone: "healthy" },
              ],
              unit: " index",
              positiveNegative: false,
            },
          },
        ],
      },
      {
        layout: "single",
        panels: [
          {
            eyebrow: "Action Focus",
            title: "Skill insights for capacity planning",
            notes: [
              "Weightage alignment for Expert / Intermediate / Beginner / Discovery is represented in the bucket chart.",
              "Cross-skill transitions prioritize demand-heavy families and near-adjacent profiles for faster readiness.",
              "Heatmap identifies where utilization pressure and headcount concentration converge by domain.",
            ],
          },
        ],
      },
    ],
    "dq-checks": [
      {
        layout: "three",
        panels: [
          {
            eyebrow: "DQ KPI",
            title: "Data Quality checks trend",
            emphasis: true,
            chart: {
              title: "DQ score vs threshold",
              type: "line",
              labels,
              leftSeries: [72, 74, 76, 78, 80, 82],
              rightSeries: [85, 85, 85, 85, 85, 85],
              leftLabel: "DQ score",
              rightLabel: "Target",
            },
            caption: "Flags allocation absence and completion issues impacting capacity planning confidence.",
          },
          {
            eyebrow: "Completeness",
            title: "Allocation data absence check",
            chart: {
              title: "Missing allocation rows by region",
              type: "compare",
              rows: [
                { label: "EMEA", actual: 124, target: 70, tone: "critical" },
                { label: "North America", actual: 98, target: 70, tone: "watch" },
                { label: "India", actual: 62, target: 70, tone: "healthy" },
                { label: "APAC", actual: 81, target: 70, tone: "watch" },
              ],
              unit: " rows",
              positiveNegative: false,
            },
          },
          {
            eyebrow: "Completion",
            title: "Skill profile completion check",
            chart: {
              title: "People with incomplete skill profiles",
              type: "vertical-bar",
              rows: [
                { label: "Global", actual: 200, tone: "critical" },
                { label: "EMEA", actual: 58, tone: "watch" },
                { label: "North America", actual: 43, tone: "watch" },
                { label: "APAC + India", actual: 99, tone: "critical" },
              ],
              unit: " people",
              positiveNegative: false,
            },
          },
        ],
      },
      {
        layout: "two",
        panels: [
          {
            eyebrow: "DQ Action Table",
            title: "Priority DQ interventions",
            table: {
              columns: ["Check", "Current", "Action"],
              rows: [
                ["Allocation data absence", "365 rows", "Backfill missing allocation logs by weekly cut-off"],
                ["Skill completion", "200 profiles", "Mandatory profile completion for managers"],
                ["Schedule freshness", "14% stale", "Refresh PSRS schedule snapshots before planning cycle"],
              ],
            },
          },
          {
            eyebrow: "Planning Impact",
            title: "Why DQ checks matter for capacity and supply",
            notes: [
              "DQ exceptions directly reduce confidence in availability and utilization signals.",
              "Allocation and skill completeness checks are prerequisites for forecast-to-actual comparability.",
              "This page operationalizes the table.tsv requirement to flag missing allocation and completion gaps.",
            ],
          },
        ],
      },
    ],
  };

  return pages;
};

const renderNarrativeDetails = (section: NarrativeSection, prefix: string) =>
  section.details.map((group, groupIndex) =>
    h(
      "section",
      { key: `${prefix}-detail-group-${groupIndex}`, className: groupClassName(group, groupIndex) },
      ...group.panels.map((panel, panelIndex) =>
        h(DetailPanelCard, {
          key: `${prefix}-${panel.eyebrow}-${panel.title}-${panelIndex}`,
          panel,
          emphasis: groupIndex === 0 && panelIndex === 0 ? true : panel.emphasis,
        }),
      ),
    ),
  );

const renderDashboardDetailGroups = (groups: DetailGroup[], prefix: string) =>
  groups.map((group, groupIndex) =>
    h(
      "section",
      { key: `${prefix}-group-${groupIndex}`, className: groupClassName(group, groupIndex) },
      ...group.panels.map((panel, panelIndex) =>
        h(DetailPanelCard, {
          key: `${prefix}-${panel.title}-${panelIndex}`,
          panel,
          emphasis: groupIndex === 0 && panelIndex === 0 ? true : panel.emphasis,
        }),
      ),
    ),
  );

const ExtractedNarrativeSection = ({ section, persona }: { section: NarrativeSection; persona: Persona }) =>
  h(
    "div",
    { className: "migrated-section-root" },
    h(KpiStrip, { kpis: section.kpis }),
    h(StorylineSection, { storylines: section.storylines, persona }),
    ...renderNarrativeDetails(section, "narrative"),
  );

const CapacitySupplySection = ({ section, persona }: { section: NarrativeSection; persona: Persona }) => {
  const [activeDashboard, setActiveDashboard] = React.useState<CapacityDashboardKey>("summary");
  const dashboardPages = buildCapacityDashboardPages(section);
  const visibleTabs =
    persona === "cssEvp"
      ? capacityDashboardTabs.filter(
          (tab) =>
            tab.key === "summary" ||
            tab.key === "supply-availability" ||
            tab.key === "hiring-attrition",
        )
      : capacityDashboardTabs;
  const resolvedDashboard = visibleTabs.some((tab) => tab.key === activeDashboard) ? activeDashboard : "summary";

  return h(
    "div",
    { className: "migrated-section-root migrated-capacity-dashboard-root" },
    h(
    "section",
    { className: "migrated-panel migrated-capacity-dashboard-nav" },
      h(
        "div",
        { className: "agentic-subnav migrated-capacity-subnav" },
        ...visibleTabs.map((tab) =>
          h(
            "button",
            {
              key: tab.key,
              type: "button",
              className: `subnav-btn ${resolvedDashboard === tab.key ? "active" : ""}`,
              onClick: () => setActiveDashboard(tab.key),
            },
            tab.label,
          ),
        ),
      ),
    ),
    resolvedDashboard === "summary"
      ? h(
          "div",
          { className: "migrated-capacity-page" },
          h(KpiStrip, { kpis: section.kpis }),
          h(StorylineSection, { storylines: section.storylines, persona }),
          ...renderNarrativeDetails(section, "capacity-summary"),
        )
      : h(
          "div",
          { className: "migrated-capacity-page" },
          h(KpiStrip, { kpis: section.kpis }),
          ...renderDashboardDetailGroups(dashboardPages[resolvedDashboard], `capacity-${resolvedDashboard}`),
        ),
  );
};

const SupplyVsDemand = ({ section, persona }: { section: SupplySection; persona: Persona }) =>
  h(
    "div",
    { className: "migrated-section-root" },
    h(KpiStrip, { kpis: section.kpis }),
    h(StorylineSection, { storylines: section.storylines, persona }),
    h(
      "section",
      { className: "migrated-panel-grid" },
      h(
        "article",
        { className: "migrated-panel emphasis" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "Diagnostic"), h("h3", null, "Demand vs effective supply trend")), h("span", { className: "migrated-meta-pill" }, "Month / Quarter drill")),
        h(LineChart, {
          labels: section.dashboard.trend.labels,
          leftSeries: section.dashboard.trend.demand,
          rightSeries: section.dashboard.trend.supply,
          leftLabel: "Demand",
          rightLabel: "Supply",
          title: "",
          type: "line",
        }),
        h(
          "div",
          { className: "migrated-chart-footer" },
          h("div", null, h("strong", null, section.dashboard.trend.demand.at(-1)), h("span", null, "Demand")),
          h("div", null, h("strong", null, section.dashboard.trend.supply.at(-1)), h("span", null, "Effective supply")),
          h("div", null, h("strong", null, (section.dashboard.trend.supply.at(-1) ?? 0) - (section.dashboard.trend.demand.at(-1) ?? 0)), h("span", null, "Net gap")),
        ),
      ),
      h(
        "article",
        { className: "migrated-panel" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "Hotspots"), h("h3", null, "Region x shortage watchlist"))),
        h(
          "table",
          { className: "migrated-data-table" },
          h("thead", null, h("tr", null, h("th", null, "Region"), h("th", null, "Ratio"), h("th", null, "FTE Gap"), h("th", null, "Risk"))),
          h(
            "tbody",
            null,
            ...section.dashboard.watchlist.map((row) =>
              h("tr", { key: row.region }, h("td", null, row.region), h("td", null, `${row.ratio}%`), h("td", null, row.gap), h("td", null, h("span", { className: `migrated-status-chip ${toneClass(row.risk)}` }, statusLabel[row.risk]))),
            ),
          ),
        ),
        h("div", { className: "migrated-inline-note" }, "Click path in live product: KPI -> segment -> detail row -> recommendation drawer -> action."),
      ),
      h(
        "article",
        { className: "migrated-panel" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "By Region"), h("h3", null, "Coverage vs target ratio"))),
        h(CompareBarChart, { title: "", type: "compare", rows: section.attributeSeries.regionCoverage, unit: "%", positiveNegative: false }),
      ),
    ),
    h(
      "section",
      { className: "migrated-panel-grid" },
      h(
        "article",
        { className: "migrated-panel" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "Key Drivers"), h("h3", null, "Why the imbalance is moving"))),
        persona === "resourceMgmt"
          ? h(
              "div",
              { className: "migrated-driver-grid" },
              ...section.drivers.map((driver) =>
                h("div", { key: driver.label, className: "migrated-driver-card" }, h("span", { className: `migrated-status-chip ${toneClass(driver.tone)}` }, statusLabel[driver.tone]), h("strong", null, driver.label), h("p", null, driver.value)),
              ),
            )
          : null,
      ),
      h(
        "article",
        { className: "migrated-panel" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "Diagnostic Heatmap"), h("h3", null, "Region x skill action zones"))),
        h(
          "div",
          { className: "migrated-heatmap-grid" },
          ...section.heatmap.map((cell) =>
            h("div", { key: cell.segment, className: `migrated-heat-cell ${toneClass(cell.tone)}` }, h("span", null, cell.segment), h("strong", null, `${cell.gap > 0 ? "+" : ""}${cell.gap} FTE`)),
          ),
        ),
      ),
      h(
        "article",
        { className: "migrated-panel emphasis" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "By Skill"), h("h3", null, "Demand vs supply by skill cluster"))),
        h(DualBarChart, { title: "", type: "dual", rows: section.attributeSeries.skillGap, leftLabel: "Demand", rightLabel: "Supply", unit: " FTE" }),
      ),
    ),
    h(
      "section",
      { className: "migrated-panel-grid single compact-single" },
      h(
        "article",
        { className: "migrated-panel compact-panel" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "By Job Profile"), h("h3", null, "Future imbalance risk score"))),
        h(CompareBarChart, { title: "", type: "compare", rows: section.attributeSeries.jobProfileRisk, unit: "", positiveNegative: false }),
      ),
    ),
  );

const DeliveryMix = ({ section, persona }: { section: DeliverySection; persona: Persona }) =>
  h(
    "div",
    { className: "migrated-section-root" },
    h(KpiStrip, { kpis: section.kpis }),
    h(StorylineSection, { storylines: section.storylines, persona }),
    h(
      "section",
      { className: "migrated-panel-grid" },
      h(
        "article",
        { className: "migrated-panel emphasis" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "Mix Composition"), h("h3", null, "Actual vs target delivery pool split"))),
        h("div", { className: "migrated-mix-block" }, h("span", { className: "migrated-brief-label" }, "Actual"), h(StackedMixBar, { rows: section.dashboard.actual })),
        h("div", { className: "migrated-mix-block" }, h("span", { className: "migrated-brief-label" }, "Target"), h(StackedMixBar, { rows: section.dashboard.target })),
        h(
          "ul",
          { className: "migrated-legend-list" },
          ...section.dashboard.actual.map((row) => h("li", { key: row.pool }, h("span", { className: `migrated-legend-swatch ${poolTone[row.pool] ?? "pool-local"}` }), row.pool)),
        ),
      ),
      h(
        "article",
        { className: "migrated-panel" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "Benchmark Comparison"), h("h3", null, "Variance by delivery pool"))),
        h(
          "div",
          { className: "migrated-variance-list" },
          ...section.dashboard.variance.map((row) =>
            h(
              "div",
              { key: row.pool, className: "migrated-variance-row" },
              h("span", null, row.pool),
              h("div", { className: "migrated-variance-track" }, h("div", { className: `migrated-variance-bar ${row.variance > 0 ? "positive" : "negative"}`, style: { width: `${Math.abs(row.variance) * 10}%` } })),
              h("strong", null, signed(row.variance, " pts")),
            ),
          ),
        ),
      ),
      h(
        "article",
        { className: "migrated-panel" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "By Region / Cluster"), h("h3", null, "Benchmark variance by market"))),
        h(CompareBarChart, { title: "", type: "compare", rows: section.attributeSeries.regionVariance, unit: " pts", positiveNegative: true }),
      ),
    ),
    h(
      "section",
      { className: "migrated-panel-grid" },
      h(
        "article",
        { className: "migrated-panel" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "Business Impact"), h("h3", null, "Margin, utilization, and bench lens"))),
        h(
          "div",
          { className: "migrated-impact-grid" },
          ...section.impact.map((row) => h("div", { key: row.metric, className: "migrated-impact-card" }, h("strong", null, row.metric), h("div", { className: "migrated-impact-value" }, row.change), h("p", null, row.note))),
        ),
      ),
      h(
        "article",
        { className: "migrated-panel" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "Optimizer Panel"), h("h3", null, "Best mix suggestion"))),
        h("div", { className: "migrated-briefing-note" }, h("p", null, h("strong", null, "Recommendation: "), section.optimizer.recommendation), h("p", null, h("strong", null, "Trade-off: "), section.optimizer.tradeOff), h("p", null, h("strong", null, "Approval path: "), section.optimizer.approvalPath)),
      ),
      h(
        "article",
        { className: "migrated-panel emphasis" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "By Practice"), h("h3", null, "Actual vs target mix index"))),
        h(CompareBarChart, { title: "", type: "compare", rows: section.attributeSeries.practiceMix, unit: "%", positiveNegative: false }),
      ),
    ),
    h(
      "section",
      { className: "migrated-panel-grid single compact-single" },
      h(
        "article",
        { className: "migrated-panel compact-panel" },
        h("div", { className: "migrated-panel-head" }, h("div", null, h("p", { className: "migrated-eyebrow" }, "By Project Type"), h("h3", null, "Subcontractor contribution"))),
        h(CompareBarChart, { title: "", type: "compare", rows: section.attributeSeries.projectTypeSubco, unit: "%", positiveNegative: false }),
      ),
    ),
  );

const renderForFamily = (family: Family, persona: Persona) => {
  if (family === "supply-vs-demand") {
    return h(SupplyVsDemand, { section: adaptSupplySection(sections.supplyVsDemand, persona), persona });
  }
  if (family === "delivery-mix") {
    return h(DeliveryMix, { section: adaptDeliverySection(sections.deliveryMix, persona), persona });
  }
  if (family === "capacity-supply") {
    return h(CapacitySupplySection, { section: adaptNarrativeSection(sections.capacitySupply, persona), persona });
  }
  if (family === "skill-bench-gap") {
    return h(ExtractedNarrativeSection, { section: adaptNarrativeSection(sections.skillBenchGap, persona), persona });
  }
  if (family === "hiring-recruitment") {
    return h(ExtractedNarrativeSection, { section: adaptNarrativeSection(sections.hiringRecruitment, persona), persona });
  }
  return h(ExtractedNarrativeSection, { section: adaptNarrativeSection(sections.demandForecast, persona), persona });
};

export const isMigratedUseCaseFamily = (family: string): family is Family =>
  family === "supply-vs-demand" ||
  family === "delivery-mix" ||
  family === "capacity-supply" ||
  family === "skill-bench-gap" ||
  family === "hiring-recruitment" ||
  family === "demand-forecast";

export const mountUseCaseSection = (container: HTMLElement, family: Family, persona: Persona): void => {
  const root = roots.get(container) ?? createRoot(container);
  roots.set(container, root);
  root.render(renderForFamily(family, persona));
};

export const unmountUseCaseSection = (container: HTMLElement | null): void => {
  if (!container) {
    return;
  }
  const root = roots.get(container);
  root?.unmount();
  roots.delete(container);
};

