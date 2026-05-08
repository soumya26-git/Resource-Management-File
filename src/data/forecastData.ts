export type ForecastPeriodGranularity = "month" | "quarter";

export type ForecastPoint = {
  period: string;
  demandFte: number;
  supplyFte: number;
  supplyForecastFte: number;
  availabilityFte: number;
  gapFte: number;
  coverageRatioPct: number;
};

export type CapacityDistributionPoint = {
  dimension: "region" | "skill" | "level" | "employmentType";
  dimensionValue: string;
  supplyFte: number;
  availabilityFte: number;
};

export type ForecastKpis = {
  totalDemandFte: number;
  totalSupplyForecastFte: number;
  totalGapFte: number;
  coverageRatioPct: number;
};

export type ForecastStory = {
  headline: string;
  keyPoints: string[];
};

export type ChartConfig = {
  lineDemandVsSupply: {
    xKey: keyof ForecastPoint;
    yKeys: Array<keyof ForecastPoint>;
  };
  barCapacityDistribution: {
    xKey: keyof CapacityDistributionPoint;
    yKeys: Array<keyof CapacityDistributionPoint>;
  };
  areaForecastTrend: {
    xKey: keyof ForecastPoint;
    yKeys: Array<keyof ForecastPoint>;
  };
  kpiCards: Array<keyof ForecastKpis>;
};

export type ForecastDataModel = {
  meta: {
    source: string;
    generatedAt: string;
    granularity: ForecastPeriodGranularity;
    currency: "FTE";
  };
  formulas: {
    supplyForecast: string;
    availability: string;
    demand: string;
    gap: string;
    coverage: string;
  };
  forecastSeries: ForecastPoint[];
  capacityDistribution: CapacityDistributionPoint[];
  kpis: ForecastKpis;
  story: ForecastStory;
  chartConfig: ChartConfig;
};

const forecastSeriesSeed = [
  { period: "2026-01", demandFte: 980, supplyFte: 960, supplyForecastFte: 972, availabilityFte: 905 },
  { period: "2026-02", demandFte: 1015, supplyFte: 985, supplyForecastFte: 997, availabilityFte: 922 },
  { period: "2026-03", demandFte: 1040, supplyFte: 1001, supplyForecastFte: 1015, availabilityFte: 934 },
  { period: "2026-04", demandFte: 1075, supplyFte: 1022, supplyForecastFte: 1038, availabilityFte: 949 },
  { period: "2026-05", demandFte: 1110, supplyFte: 1050, supplyForecastFte: 1069, availabilityFte: 970 },
  { period: "2026-06", demandFte: 1135, supplyFte: 1076, supplyForecastFte: 1098, availabilityFte: 988 }
] as const;

const forecastSeries: ForecastPoint[] = forecastSeriesSeed.map((point) => {
  const gapFte = point.supplyForecastFte - point.demandFte;
  const coverageRatioPct = Number(((point.supplyForecastFte / point.demandFte) * 100).toFixed(2));
  return { ...point, gapFte, coverageRatioPct };
});

const totalDemandFte = forecastSeries.reduce((sum, p) => sum + p.demandFte, 0);
const totalSupplyForecastFte = forecastSeries.reduce((sum, p) => sum + p.supplyForecastFte, 0);
const totalGapFte = totalSupplyForecastFte - totalDemandFte;
const coverageRatioPct = Number(((totalSupplyForecastFte / totalDemandFte) * 100).toFixed(2));

export const forecastData: ForecastDataModel = {
  meta: {
    source: "RM_UseCase_Functional_Mapping_V4.xlsx (mocked numeric layer for UI integration)",
    generatedAt: "2026-04-29",
    granularity: "month",
    currency: "FTE"
  },
  formulas: {
    supplyForecast: "FTE + Contractors + New Joiners + Hiring Pipeline - Tentative Attrition Forecast",
    availability: "Supply - Confirmed Schedule",
    demand: "Confirmed Bookings + (Pipeline x Win Probability by Stage) + Active Backlog Burn",
    gap: "Supply Forecast - Demand",
    coverage: "(Supply Forecast / Demand) x 100"
  },
  forecastSeries,
  capacityDistribution: [
    { dimension: "region", dimensionValue: "North America", supplyFte: 315, availabilityFte: 278 },
    { dimension: "region", dimensionValue: "EMEA", supplyFte: 264, availabilityFte: 228 },
    { dimension: "region", dimensionValue: "India", supplyFte: 392, availabilityFte: 366 },
    { dimension: "region", dimensionValue: "APAC", supplyFte: 127, availabilityFte: 116 }
  ],
  kpis: {
    totalDemandFte,
    totalSupplyForecastFte,
    totalGapFte,
    coverageRatioPct
  },
  story: {
    headline: "Demand is rising faster than supply forecast, creating persistent shortage risk.",
    keyPoints: [
      "Every month in the current horizon shows negative gap (shortage), with peak shortage in May 2026.",
      "Coverage ratio remains below 100% across all periods, indicating under-capacity against forecast demand.",
      "India carries the largest available pool; EMEA and North America should be prioritized for gap closure."
    ]
  },
  chartConfig: {
    lineDemandVsSupply: {
      xKey: "period",
      yKeys: ["demandFte", "supplyForecastFte", "gapFte"]
    },
    barCapacityDistribution: {
      xKey: "dimensionValue",
      yKeys: ["supplyFte", "availabilityFte"]
    },
    areaForecastTrend: {
      xKey: "period",
      yKeys: ["demandFte", "supplyForecastFte"]
    },
    kpiCards: ["totalDemandFte", "totalSupplyForecastFte", "totalGapFte", "coverageRatioPct"]
  }
};

export type ForecastChartProps = {
  data: ForecastPoint[];
  xKey: keyof ForecastPoint;
  yKeys: Array<keyof ForecastPoint>;
};

export type KPIWidgetProps = {
  data: ForecastKpis;
};

export type CapacityBarProps = {
  data: CapacityDistributionPoint[];
  xKey: keyof CapacityDistributionPoint;
  yKeys: Array<keyof CapacityDistributionPoint>;
};

export type InsightPanelProps = {
  story: ForecastStory;
};
