import "./style.css";
import headerImage from "../headerimage1.png";
import rawUseCaseSections from "./data/useCaseSections.json";
import { reportCatalog } from "./data/reportCatalog";
import {
  dataSources,
  kpiDetails,
  personaMapping,
  useCaseData,
  type DataSourceRow,
  type KpiDetailRow,
  type PersonaMappingRow,
  type UseCaseRow,
} from "./data/excelMappedData";
import { forecastData } from "./data/forecastData";
import { usePythonUsecaseIntegration } from "./hooks/usePythonUsecaseIntegration";
import { isMigratedUseCaseFamily, mountUseCaseSection, unmountUseCaseSection } from "./sections/useCaseSections";
import { getAIChatReply, getDefaultAIChatState, renderAIChat, type AIChatState, type ChatMessage } from "./components/aiChat";

type Persona = "cssEvp" | "resourceMgmt";
type PrimaryTab = "analytics" | "agentic" | "recommendations" | "foresight";
type CanonicalUseCase = string;

type DashboardModel = {
  key: CanonicalUseCase;
  family: string;
  title: string;
  useCase?: UseCaseRow;
  mappingRows: PersonaMappingRow[];
};

type DecisionCardChart = DecisionCardLineChart | DecisionCardCompareChart | DecisionCardBarChart;

type DecisionCardLineChart = {
  kind: "line";
  title: string;
  labels: string[];
  leftSeries: number[];
  rightSeries: number[];
  leftLabel: string;
  rightLabel: string;
  unit: string;
};

type DecisionCardCompareChart = {
  kind: "compare";
  title: string;
  unit: string;
  leftLabel: string;
  rightLabel: string;
  rows: Array<{
    label: string;
    left: number;
    right: number;
  }>;
};

type DecisionCardBarChart = {
  kind: "bar";
  title: string;
  unit: string;
  rows: Array<{
    label: string;
    value: number;
  }>;
};

type ForesightCard = {
  statusLabel: string;
  title: string;
  headline: string;
  question: string;
  summary: string;
  detailSummary?: string;
  chart: DecisionCardChart;
  supportingCharts: DecisionCardChart[];
};

type ForesightCardDraft = Omit<ForesightCard, "chart" | "supportingCharts">;

type UseCaseSectionKpi = {
  name: string;
  sample: {
    unit: string;
    actual: number;
    target: number;
    status: string;
    trend: number[];
  };
};

type UseCaseSectionChartRow = {
  label: string;
  actual?: number;
  value?: number;
  target?: number;
  demand?: number;
  supply?: number;
};

type UseCaseSectionStackedPairRow = {
  pool: string;
  value: number;
};

type UseCaseSectionStoryChart =
  | {
      title: string;
      type: "line";
      labels: string[];
      leftSeries: number[];
      rightSeries: number[];
      leftLabel?: string;
      rightLabel?: string;
      unit?: string;
    }
  | {
      title: string;
      type: "compare";
      rows: UseCaseSectionChartRow[];
      unit?: string;
    }
  | {
      title: string;
      type: "vertical-bar";
      rows: UseCaseSectionChartRow[];
      unit?: string;
    }
  | {
      title: string;
      type: "dual";
      rows: UseCaseSectionChartRow[];
      leftLabel?: string;
      rightLabel?: string;
      unit?: string;
    }
  | {
      title: string;
      type: "stacked-pair";
      actual: UseCaseSectionStackedPairRow[];
      target: UseCaseSectionStackedPairRow[];
      unit?: string;
    };

type UseCaseStoryline = {
  title: string;
  signalChart?: UseCaseSectionStoryChart;
  patternChart?: UseCaseSectionStoryChart;
};

type UseCaseSectionData = {
  title: string;
  kpis: UseCaseSectionKpi[];
  storylines: UseCaseStoryline[];
};

type UseCaseSectionsMap = {
  supplyVsDemand: UseCaseSectionData;
  deliveryMix: UseCaseSectionData;
  capacitySupply: UseCaseSectionData;
  skillBenchGap: UseCaseSectionData;
  hiringRecruitment: UseCaseSectionData;
  demandForecast: UseCaseSectionData;
};

type LoginAccount = {
  username: string;
  password: string;
  persona: Persona;
  displayName: string;
};

type SessionData = {
  persona: Persona;
  displayName: string;
};

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) {
  throw new Error("App root not found");
}
const appRoot = app;
let activeSectionMount: HTMLDivElement | null = null;

const sessionKey = "rm-dashboard-persona-session-v1";
const loginAccounts: LoginAccount[] = [
  { username: "evp.user", password: "evp123", persona: "cssEvp", displayName: "CSS EVP" },
  { username: "rm.user", password: "rm123", persona: "resourceMgmt", displayName: "Resource Mgmt" },
];

const toCanonicalUseCase = (value: string): CanonicalUseCase => {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const normalizeUseCaseMatch = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[\u2022]/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const toDisplayUseCaseTitle = (value: string): string => {
  const normalized = normalizeUseCaseMatch(value);
  if (normalized.includes("capacity") && normalized.includes("supply")) {
    return "Capacity & Supply";
  }
  if (normalized.includes("hiring") && normalized.includes("recruit")) {
    return "Hiring & Recruitment";
  }
  if (normalized.includes("open roles fulfilment agent")) {
    return "Open Roles Fulfilment";
  }
  if (normalized.includes("skill") && normalized.includes("competency") && normalized.includes("bench")) {
    return "Skill & Competency Gap";
  }
  return value.replace(/\s*\n+\s*/g, " ").trim();
};

const toUseCaseFamily = (value: string): string => {
  const normalized = value.toLowerCase();
  if (normalized.includes("open role") && normalized.includes("fulfil")) {
    return "open-roles-fulfilment";
  }
  if (normalized.includes("supply") && normalized.includes("vs") && normalized.includes("demand")) {
    return "supply-vs-demand";
  }
  if (normalized.includes("delivery mix")) {
    return "delivery-mix";
  }
  if (normalized.includes("capacity") && normalized.includes("supply")) {
    return "capacity-supply";
  }
  if (normalized.includes("skill") && normalized.includes("bench")) {
    return "skill-bench-gap";
  }
  if (normalized.includes("hiring") && normalized.includes("recruit")) {
    return "hiring-recruitment";
  }
  if (normalized.includes("demand") && normalized.includes("forecast")) {
    return "demand-forecast";
  }
  if (normalized.includes("utilization") || normalized.includes("utilisation")) {
    return "utilization-margin";
  }
  if (normalized.includes("revenue")) {
    return "revenue-realization";
  }
  return "other";
};

const unique = (items: string[]): string[] => Array.from(new Set(items.filter(Boolean)));
const pythonIntegration = usePythonUsecaseIntegration();

const buildModel = (): DashboardModel[] => {
  const byKey = new Map<CanonicalUseCase, DashboardModel>();
  const mappingByFamily = new Map<string, PersonaMappingRow[]>();
  const mappingByCanonical = new Map<CanonicalUseCase, PersonaMappingRow[]>();
  const mappingByNormalized = new Map<string, PersonaMappingRow[]>();

  personaMapping.forEach((row) => {
    const canonical = toCanonicalUseCase(row.useCase);
    const canonicalList = mappingByCanonical.get(canonical) ?? [];
    canonicalList.push(row);
    mappingByCanonical.set(canonical, canonicalList);

    const normalized = normalizeUseCaseMatch(row.useCase);
    const normalizedList = mappingByNormalized.get(normalized) ?? [];
    normalizedList.push(row);
    mappingByNormalized.set(normalized, normalizedList);

    const family = toUseCaseFamily(row.useCase);
    const list = mappingByFamily.get(family) ?? [];
    list.push(row);
    mappingByFamily.set(family, list);
  });

  useCaseData.forEach((item) => {
    const key = toCanonicalUseCase(item.useCase);
    const family = toUseCaseFamily(item.useCase);
    const normalized = normalizeUseCaseMatch(item.useCase);
    const directRows = mappingByCanonical.get(key) ?? [];
    const normalizedRows = mappingByNormalized.get(normalized) ?? [];
    const fuzzyRows =
      directRows.length || normalizedRows.length
        ? []
        : personaMapping.filter((row) => {
            const rowName = normalizeUseCaseMatch(row.useCase);
            return normalized.includes(rowName) || rowName.includes(normalized);
          });
    const mappingRows = directRows.length
      ? directRows
      : normalizedRows.length
        ? normalizedRows
        : fuzzyRows.length
          ? fuzzyRows
          : mappingByFamily.get(family) ?? [];

    byKey.set(key, {
      key,
      family,
      title: toDisplayUseCaseTitle(item.useCase),
      useCase: item,
      mappingRows,
    });
  });

  // Add mapping-only use-cases if missing from functional mapping sheet
  mappingByFamily.forEach((rows, family) => {
    const exists = Array.from(byKey.values()).some((item) => item.family === family);
    if (!exists && rows.length > 0) {
      const inferredTitle = rows[0].useCase;
      const key = toCanonicalUseCase(inferredTitle);
      byKey.set(key, { key, family, title: toDisplayUseCaseTitle(inferredTitle), mappingRows: rows });
    }
  });

  return Array.from(byKey.values()).sort((a, b) => a.title.localeCompare(b.title));
};

const models = buildModel();
const useCaseSections = rawUseCaseSections as UseCaseSectionsMap;
let activeKey: CanonicalUseCase = models[0]?.key ?? "capacity-supply-forecast";
let activePrimaryTab: PrimaryTab = "foresight";
let dashboardFilter = "all";
let selectedSource = "all";
let analyticsKpiQuery = "";
let analyticsSortMode: "mapped" | "alpha" | "risk" = "mapped";
let analyticsChartMode: "mix" | "line" | "bar" | "gauge" | "stacked" = "mix";
let analyticsFocusKpi = "all";
let analyticsCatalogPage = "landing";
let analyticsDashboardFilters: Record<string, string> = {};
let analyticsChartDrilldown: { pageKey: string; chartIndex: number } | null = null;
let analyticsDrilldownFilters: Record<string, Record<string, string>> = {};
let dqSkillCompletenessFilters: Record<string, string> = {};
let foresightDetailDrilldown: { useCaseFamily: string; cardIndex: number } | null = null;
let aiChatState: AIChatState = getDefaultAIChatState();
let aiChatMessageId = 0;
type CapacitySupplyAgenticTab = "open-role-match" | "capacity-supply-agentic";
type CapacitySeverity = "critical" | "watch" | "healthy";
type ThresholdProfileKey = "balanced" | "aggressive" | "conservative";

let capacitySupplyAgenticTab: CapacitySupplyAgenticTab = "open-role-match";
let processStep = 0;
let processMockRoleId = "or-1042";
let processScoringRan = false;
let processCandidateActions: Record<string, "shortlisted" | "nominated"> = {};
let actionAgentStep = 0;
let actionAgentHotspotId = "hs-301";
let actionThresholdProfile: ThresholdProfileKey = "balanced";
let actionAgentRan = false;
let actionAgentActions: Record<string, "queued"> = {};

const resetAnalyticsDashboardFilters = (): void => {
  analyticsDashboardFilters = {};
};
const resetAnalyticsDrilldownFilters = (): void => {
  analyticsDrilldownFilters = {};
};
const resetDqSkillCompletenessFilters = (): void => {
  dqSkillCompletenessFilters = {};
};
let agentWorkflowState = {} as Record<AgentWorkflowFamily, AgentWorkflowState>;
let loginPersona: Persona = "cssEvp";
let viewPersona: Persona = "cssEvp";
let isPersonaSwitching = false;
let personaSwitchTimer = 0;

const getPersonaLabel = (persona: Persona): "CSS EVP" | "Resource Mgmt" =>
  persona === "cssEvp" ? "CSS EVP" : "Resource Mgmt";
const isExecutiveView = (persona: Persona): boolean => persona === "cssEvp";
const summarizeCopy = (text: string, max: number): string => {
  if (text.length <= max) {
    return text;
  }
  const sliced = text.slice(0, max - 1);
  const boundary = sliced.lastIndexOf(" ");
  return `${(boundary > 40 ? sliced.slice(0, boundary) : sliced).trimEnd()}...`;
};
const roundHeadlineNumbers = (text: string): string =>
  text.replace(/\b\d+(?:\.\d+)?\b/g, (token) => {
    const value = Number(token);
    if (!Number.isFinite(value)) {
      return token;
    }
    if (value >= 1000) {
      return `${Math.round(value / 100) * 100}`;
    }
    if (value >= 100) {
      return `${Math.round(value / 10) * 10}`;
    }
    if (value >= 10) {
      return `${Math.round(value / 5) * 5}`;
    }
    return `${Math.round(value)}`;
  });

type MockOpenRole = {
  id: string;
  role: string;
  primarySkill: string;
  location: string;
  language: string;
  clearance: string;
  startInDays: number;
  minAvailabilityPct: number;
};

type MockCandidate = {
  id: string;
  name: string;
  role: string;
  skills: string[];
  location: string;
  languages: string[];
  clearance: string;
  availabilityPct: number;
  releaseInDays: number;
  deliveryContext: "banking" | "public-sector" | "retail" | "healthcare" | "telecom";
};

type MockCapacityHotspot = {
  id: string;
  region: string;
  skill: string;
  horizon: string;
  gapFte: number;
  coveragePct: number;
  benchmarkPct: number;
  severity: CapacitySeverity;
};

type ThresholdProfile = {
  key: ThresholdProfileKey;
  label: string;
  coverageFloor: number;
  gapTrigger: number;
  speedBias: number;
  note: string;
};

type AgentWorkflowFamily = "delivery-mix" | "demand-forecast" | "hiring-recruitment" | "skill-bench-gap" | "supply-vs-demand";
type AgentWorkflowActionStatus = "accepted" | "queued";

type AgentWorkflowState = {
  step: number;
  scenarioId: string;
  profileKey: string;
  ran: boolean;
  actions: Record<string, AgentWorkflowActionStatus>;
};

type AgentProcessStep = {
  title: string;
  action: string;
  checks: readonly string[];
  outputs: string;
};

type ProcessKpi = {
  label: string;
  value: string | number;
};

type MockDeliveryMixScenario = {
  id: string;
  segment: string;
  horizon: string;
  actualMixPct: number;
  forecastMixPct: number;
  growthPlanPct: number;
  utilizationPct: number;
  marginPct: number;
  risk: CapacitySeverity;
};

type DeliveryMixStrategyProfile = {
  key: string;
  label: string;
  growthBias: number;
  utilizationBias: number;
  marginBias: number;
  note: string;
};

type MockDemandOpportunity = {
  id: string;
  account: string;
  region: string;
  domain: string;
  horizon: string;
  totalFte: number;
  confidence: number;
  stage: string;
};

type DemandDecompositionProfile = {
  key: string;
  label: string;
  confidenceBoost: number;
  note: string;
};

type MockHiringWhatIfScenario = {
  id: string;
  demandCluster: string;
  region: string;
  skill: string;
  horizon: string;
  demandGapFte: number;
  budgetK: number;
  approvalDays: number;
  policy: "standard" | "contractor-limited" | "fte-preferred" | "cross-border-review";
  urgency: "critical" | "watch" | "healthy";
};

type HiringPlannerProfile = {
  key: string;
  label: string;
  fteBias: number;
  contractorBias: number;
  crossSkillBias: number;
  interCompanyBias: number;
  budgetMultiplier: number;
  approvalBufferDays: number;
  note: string;
};

type MockSkillBridgeScenario = {
  id: string;
  shortageCluster: string;
  targetSkill: string;
  region: string;
  level: string;
  horizon: string;
  gapFte: number;
  minProficiency: number;
  urgency: "critical" | "watch" | "healthy";
};

type MockSkillBridgeResource = {
  id: string;
  name: string;
  currentSkill: string;
  adjacentSkills: string[];
  region: string;
  level: string;
  utilizationPct: number;
  benchDays: number;
  proficiency: number;
  learningAgility: number;
  releaseDays: number;
};

type SkillBridgeProfile = {
  key: string;
  label: string;
  speedBias: number;
  proficiencyBias: number;
  adjacencyBias: number;
  note: string;
};

const mockOpenRoles: MockOpenRole[] = [
  {
    id: "or-1042",
    role: "Senior Data Engineer",
    primarySkill: "Python Data Engineering",
    location: "India",
    language: "English",
    clearance: "Standard",
    startInDays: 14,
    minAvailabilityPct: 60,
  },
  {
    id: "or-1097",
    role: "Cloud Architect",
    primarySkill: "Azure Architecture",
    location: "Singapore",
    language: "English",
    clearance: "Confidential",
    startInDays: 21,
    minAvailabilityPct: 50,
  },
  {
    id: "or-1138",
    role: "Functional Consultant",
    primarySkill: "ERP Functional",
    location: "Germany",
    language: "German",
    clearance: "Standard",
    startInDays: 30,
    minAvailabilityPct: 40,
  },
];

const mockCandidates: MockCandidate[] = [
  {
    id: "c-201",
    name: "Anika Sharma",
    role: "Senior Data Engineer",
    skills: ["Python Data Engineering", "Databricks", "SQL"],
    location: "India",
    languages: ["English", "Hindi"],
    clearance: "Standard",
    availabilityPct: 75,
    releaseInDays: 10,
    deliveryContext: "banking",
  },
  {
    id: "c-202",
    name: "Rohit Menon",
    role: "Cloud Architect",
    skills: ["Azure Architecture", "Terraform", "Kubernetes"],
    location: "Singapore",
    languages: ["English"],
    clearance: "Confidential",
    availabilityPct: 65,
    releaseInDays: 18,
    deliveryContext: "public-sector",
  },
  {
    id: "c-203",
    name: "Lena Becker",
    role: "Functional Consultant",
    skills: ["ERP Functional", "Process Design", "UAT"],
    location: "Germany",
    languages: ["German", "English"],
    clearance: "Standard",
    availabilityPct: 58,
    releaseInDays: 25,
    deliveryContext: "retail",
  },
  {
    id: "c-204",
    name: "Vikram Rao",
    role: "Senior Data Engineer",
    skills: ["Spark", "Python Data Engineering", "Airflow"],
    location: "India",
    languages: ["English"],
    clearance: "Standard",
    availabilityPct: 52,
    releaseInDays: 6,
    deliveryContext: "telecom",
  },
  {
    id: "c-205",
    name: "Mei Lin",
    role: "Cloud Architect",
    skills: ["Azure Architecture", "Security", "Landing Zone"],
    location: "Singapore",
    languages: ["English", "Mandarin"],
    clearance: "Confidential",
    availabilityPct: 44,
    releaseInDays: 9,
    deliveryContext: "healthcare",
  },
  {
    id: "c-206",
    name: "Harish Nair",
    role: "Senior Data Engineer",
    skills: ["Python Data Engineering", "ETL", "Data Quality"],
    location: "India",
    languages: ["English"],
    clearance: "Standard",
    availabilityPct: 82,
    releaseInDays: 16,
    deliveryContext: "banking",
  },
];

const mockCapacityHotspots: MockCapacityHotspot[] = [
  { id: "hs-301", region: "EMEA", skill: "Cloud Data", horizon: "Next 6 weeks", gapFte: 18, coveragePct: 78, benchmarkPct: 92, severity: "critical" },
  { id: "hs-302", region: "North America", skill: "Cyber", horizon: "Next 8 weeks", gapFte: 12, coveragePct: 84, benchmarkPct: 91, severity: "watch" },
  { id: "hs-303", region: "India", skill: "ERP Functional", horizon: "This month", gapFte: -9, coveragePct: 108, benchmarkPct: 96, severity: "healthy" },
  { id: "hs-304", region: "APAC", skill: "Data Engineering", horizon: "Next 4 weeks", gapFte: 14, coveragePct: 81, benchmarkPct: 90, severity: "critical" },
];

const thresholdProfiles: ThresholdProfile[] = [
  {
    key: "balanced",
    label: "Balanced Thresholds",
    coverageFloor: 90,
    gapTrigger: 10,
    speedBias: 1,
    note: "Matches the normal shortage-vs-surplus benchmark logic used in weekly governance.",
  },
  {
    key: "aggressive",
    label: "Aggressive Thresholds",
    coverageFloor: 92,
    gapTrigger: 6,
    speedBias: 1.2,
    note: "Escalates earlier when coverage falls and pushes faster intervention routing.",
  },
  {
    key: "conservative",
    label: "Conservative Thresholds",
    coverageFloor: 88,
    gapTrigger: 14,
    speedBias: 0.9,
    note: "Waits for larger gaps before escalation and favors fewer, higher-confidence actions.",
  },
];

const deliveryMixProcessSteps: AgentProcessStep[] = [
  {
    title: "Read actual-vs-forecast delivery mix",
    action: "Load the latest delivery mix snapshot and compare actual mix against the forecast baseline by segment and horizon.",
    checks: ["Validate current mix snapshot", "Align forecast baseline to planning horizon", "Preserve latest actual mix variance"],
    outputs: "Normalized mix variance view by delivery segment",
  },
  {
    title: "Detect risk patterns and variance hotspots",
    action: "Highlight segments where actual mix is drifting away from forecast and risk patterns are likely to affect delivery performance.",
    checks: ["Flag risk severity", "Separate structural drift from short-term spikes", "Keep hotspot ranking tied to variance"],
    outputs: "Ranked delivery-mix hotspots with risk posture",
  },
  {
    title: "Quantify growth, utilization, and margin impact",
    action: "Estimate how the current mix variance will affect growth plan attainment, utilization posture, and margin outcomes.",
    checks: ["Project utilization pressure", "Quantify margin sensitivity", "Anchor growth impact to current plan assumptions"],
    outputs: "Impact view across growth, utilization, and margin",
  },
  {
    title: "Propose rebalancing actions",
    action: "Recommend the best rebalancing moves to correct mix drift while protecting the selected business objective.",
    checks: ["Rank actions by objective", "Favor practical rebalance moves", "Keep action sizing proportional to variance"],
    outputs: "Ranked rebalancing action list",
  },
  {
    title: "Route actions and track follow-through",
    action: "Send the recommended rebalancing actions to accountable owners and track which actions are accepted for execution.",
    checks: ["Assign owner by action type", "Keep accepted actions visible", "Track expected outcome after acceptance"],
    outputs: "Tracked action queue for mix rebalancing",
  },
];

const mockDeliveryMixScenarios: MockDeliveryMixScenario[] = [
  { id: "dm-401", segment: "EMEA | Managed Services", horizon: "Next quarter", actualMixPct: 42, forecastMixPct: 34, growthPlanPct: 31, utilizationPct: 83, marginPct: 27, risk: "critical" },
  { id: "dm-402", segment: "India | Build Projects", horizon: "Next 8 weeks", actualMixPct: 31, forecastMixPct: 37, growthPlanPct: 39, utilizationPct: 76, marginPct: 22, risk: "watch" },
  { id: "dm-403", segment: "North America | Advisory", horizon: "This quarter", actualMixPct: 18, forecastMixPct: 14, growthPlanPct: 16, utilizationPct: 69, marginPct: 34, risk: "watch" },
  { id: "dm-404", segment: "LATAM | Subcontractor-heavy Blend", horizon: "Next quarter", actualMixPct: 27, forecastMixPct: 19, growthPlanPct: 17, utilizationPct: 81, marginPct: 19, risk: "critical" },
];

const deliveryMixStrategyProfiles: DeliveryMixStrategyProfile[] = [
  {
    key: "growth-first",
    label: "Growth-first",
    growthBias: 1.25,
    utilizationBias: 0.95,
    marginBias: 0.9,
    note: "Bias the recommendation toward actions that protect growth-plan coverage even if margin uplift is slower.",
  },
  {
    key: "utilization-first",
    label: "Utilization-first",
    growthBias: 1,
    utilizationBias: 1.25,
    marginBias: 0.95,
    note: "Bias the recommendation toward faster utilization recovery with balanced growth and margin trade-offs.",
  },
  {
    key: "margin-protect",
    label: "Margin-protect",
    growthBias: 0.9,
    utilizationBias: 1,
    marginBias: 1.3,
    note: "Bias the recommendation toward margin protection and lower-cost rebalance moves before scaling growth.",
  },
];

const deliveryMixActionCatalog = [
  { key: "rebalance-bench", label: "Shift work to managed bench-led squads", owner: "Resource Mgmt", moveShare: 0.5, utilizationDelta: 2.4, marginDelta: 1.2, growthDelta: 1.8 },
  { key: "reduce-subcontract", label: "Reduce subcontractor-heavy mix in at-risk segments", owner: "Delivery Leaders", moveShare: 0.38, utilizationDelta: 1.3, marginDelta: 2.2, growthDelta: 1.1 },
  { key: "offshore-pods", label: "Rephase demand into offshore delivery pods", owner: "Regional Leaders", moveShare: 0.42, utilizationDelta: 1.8, marginDelta: 1.7, growthDelta: 1.4 },
  { key: "protect-core", label: "Protect high-margin core teams and flex support mix", owner: "Finance + Delivery", moveShare: 0.3, utilizationDelta: 0.9, marginDelta: 2.5, growthDelta: 0.8 },
] as const;

const demandDecompositionProcessSteps: AgentProcessStep[] = [
  {
    title: "Ingest high-level opportunity / estimate demand",
    action: "Take the commercial demand signal from the current opportunity or estimate and normalize it into a planning-ready demand packet.",
    checks: ["Capture current demand stage", "Keep incomplete fields visible", "Anchor total demand to the planning horizon"],
    outputs: "Structured high-level demand packet",
  },
  {
    title: "Infer likely delivery profile from partial upstream detail",
    action: "Use the selected demand archetype to infer a realistic delivery profile when upstream role/skill detail is incomplete.",
    checks: ["Map to closest delivery archetype", "Carry forward stage confidence", "Preserve domain-specific context"],
    outputs: "Likely delivery profile with confidence modifiers",
  },
  {
    title: "Decompose demand into roles, skills, levels, and domains",
    action: "Break high-level demand into a likely role-to-skill mix so resource planning can move from commercial demand to staffing demand.",
    checks: ["Allocate FTE across core roles", "Assign likely skill mix", "Size levels and domains proportionally"],
    outputs: "Role-to-skill demand decomposition",
  },
  {
    title: "Highlight bridge / fulfillment gaps",
    action: "Call out where the inferred demand mix is most likely to need bridging actions because confidence or completeness is weaker.",
    checks: ["Flag lower-confidence rows", "Surface bridge actions", "Separate ready supply from bridge-needed demand"],
    outputs: "Gap view by role, skill, and domain",
  },
  {
    title: "Publish a resource-demand packet for planning",
    action: "Package the decomposition into a planning view the business can use for supply, hiring, and bridge decisions.",
    checks: ["Keep bridge queue explicit", "Retain opportunity context", "Prepare output for planning review"],
    outputs: "Planning-ready resource demand packet",
  },
];

const mockDemandOpportunities: MockDemandOpportunity[] = [
  { id: "df-501", account: "GlobalBank Core Modernization", region: "North America", domain: "Banking", horizon: "Next 2 quarters", totalFte: 84, confidence: 71, stage: "Proposal" },
  { id: "df-502", account: "RetailCo ERP Rollout", region: "EMEA", domain: "Retail", horizon: "Next quarter", totalFte: 56, confidence: 64, stage: "Estimate" },
  { id: "df-503", account: "GovCloud Data Platform", region: "APAC", domain: "Public Sector", horizon: "Next 12 weeks", totalFte: 48, confidence: 78, stage: "Qualified" },
  { id: "df-504", account: "HealthNet Managed Testing", region: "India", domain: "Healthcare", horizon: "Next 8 weeks", totalFte: 36, confidence: 67, stage: "Pipeline" },
];

const demandDecompositionProfiles: DemandDecompositionProfile[] = [
  {
    key: "cloud-transformation",
    label: "Cloud Transformation",
    confidenceBoost: 4,
    note: "Assumes a cloud-led delivery profile with stronger platform, architecture, and migration demand.",
  },
  {
    key: "app-modernization",
    label: "App Modernization",
    confidenceBoost: 1,
    note: "Assumes a balanced delivery profile across engineering, integration, testing, and release demand.",
  },
  {
    key: "managed-services",
    label: "Managed Services",
    confidenceBoost: -2,
    note: "Assumes a support-heavy profile with stronger run demand, SLAs, and operational bridging needs.",
  },
];

const hiringWhatIfProcessSteps: AgentProcessStep[] = [
  {
    title: "Read forecast hiring demand",
    action: "Start with the residual demand gap after capacity, redeployment, delivery mix, and known pipeline are considered.",
    checks: ["Confirm gap by region, skill, and month", "Keep time-to-hire assumptions visible", "Separate external hiring demand from bridgeable demand"],
    outputs: "Planning-ready residual hiring demand packet",
  },
  {
    title: "Apply channel constraints",
    action: "Test each closure channel against budget, approval timing, regional policy, customer restrictions, and lead-time constraints.",
    checks: ["Respect contractor and subco limits", "Apply approval delay by channel", "Flag cross-border or policy review requirements"],
    outputs: "Constraint-adjusted channel capacity",
  },
  {
    title: "Simulate alternate closure paths",
    action: "Compare FTE hiring, contractor / subcontractor usage, cross-skill supply, and inter-company supply as possible ways to close the same demand gap.",
    checks: ["Avoid overfilling the gap", "Prefer faster paths for critical demand", "Preserve long-term skills for FTE hiring where suitable"],
    outputs: "What-if closure mix by channel",
  },
  {
    title: "Score feasibility and trade-offs",
    action: "Calculate cost, lead time, policy fit, approval risk, and residual exposure so planners can understand the trade-off behind each path.",
    checks: ["Calculate budget used", "Estimate average lead time", "Show residual unclosed FTE", "Surface low-confidence choices"],
    outputs: "Ranked closure path recommendations",
  },
  {
    title: "Route the preferred plan",
    action: "Package the chosen what-if plan for Talent Acquisition, Resource Management, Regional Leaders, or Delivery owners.",
    checks: ["Assign owner by channel", "Queue approved actions", "Track residual gap after queued actions"],
    outputs: "Execution queue with owner, channel, and expected closure",
  },
];

const mockHiringWhatIfScenarios: MockHiringWhatIfScenario[] = [
  {
    id: "hw-701",
    demandCluster: "India | Cloud Data ramp",
    region: "India",
    skill: "Cloud Data",
    horizon: "Next 8 weeks",
    demandGapFte: 42,
    budgetK: 980,
    approvalDays: 9,
    policy: "fte-preferred",
    urgency: "critical",
  },
  {
    id: "hw-702",
    demandCluster: "EMEA | ERP Functional backlog",
    region: "EMEA",
    skill: "ERP Functional",
    horizon: "Next quarter",
    demandGapFte: 28,
    budgetK: 620,
    approvalDays: 14,
    policy: "contractor-limited",
    urgency: "watch",
  },
  {
    id: "hw-703",
    demandCluster: "APAC | Security specialist demand",
    region: "APAC",
    skill: "Security",
    horizon: "Next 6 weeks",
    demandGapFte: 18,
    budgetK: 540,
    approvalDays: 18,
    policy: "cross-border-review",
    urgency: "critical",
  },
  {
    id: "hw-704",
    demandCluster: "North America | App modernization",
    region: "North America",
    skill: "Application Engineering",
    horizon: "Next quarter",
    demandGapFte: 36,
    budgetK: 860,
    approvalDays: 11,
    policy: "standard",
    urgency: "watch",
  },
];

const hiringPlannerProfiles: HiringPlannerProfile[] = [
  {
    key: "balanced",
    label: "Balanced closure",
    fteBias: 1,
    contractorBias: 1,
    crossSkillBias: 1,
    interCompanyBias: 1,
    budgetMultiplier: 1,
    approvalBufferDays: 0,
    note: "Balances permanent hiring with faster bridge options so the plan does not overuse one channel.",
  },
  {
    key: "fte-first",
    label: "FTE-first",
    fteBias: 1.45,
    contractorBias: 0.65,
    crossSkillBias: 0.9,
    interCompanyBias: 0.8,
    budgetMultiplier: 1.08,
    approvalBufferDays: 4,
    note: "Favors long-term employee hiring for strategic skill demand, even if closure is slower.",
  },
  {
    key: "speed-first",
    label: "Speed-first",
    fteBias: 0.75,
    contractorBias: 1.35,
    crossSkillBias: 1.2,
    interCompanyBias: 1.15,
    budgetMultiplier: 0.96,
    approvalBufferDays: -3,
    note: "Favors faster channels for urgent demand while keeping policy and budget checks explicit.",
  },
  {
    key: "budget-protect",
    label: "Budget protect",
    fteBias: 0.9,
    contractorBias: 0.75,
    crossSkillBias: 1.35,
    interCompanyBias: 1.2,
    budgetMultiplier: 0.86,
    approvalBufferDays: 2,
    note: "Favors lower-cost cross-skill and inter-company supply before opening more external spend.",
  },
];

const hiringChannelCatalog = [
  { key: "fte", channel: "FTE hiring", owner: "Talent Acquisition", costPerFteK: 24, baseLeadDays: 46, baseShare: 0.34, approvalRisk: 0.72 },
  { key: "contractor", channel: "Contractor / subcontractor", owner: "Regional Leaders", costPerFteK: 31, baseLeadDays: 18, baseShare: 0.24, approvalRisk: 0.6 },
  { key: "cross-skill", channel: "Cross-skill bridge", owner: "Practice Managers", costPerFteK: 13, baseLeadDays: 27, baseShare: 0.22, approvalRisk: 0.48 },
  { key: "inter-company", channel: "Inter-company supply", owner: "Resource Mgmt", costPerFteK: 17, baseLeadDays: 21, baseShare: 0.2, approvalRisk: 0.55 },
] as const;

const skillBridgeProcessSteps: AgentProcessStep[] = [
  {
    title: "Read shortage skill demand",
    action: "Start with the skill currently in short supply and the region, level, urgency, and horizon where the business needs coverage.",
    checks: ["Validate target skill and level", "Confirm demand horizon", "Separate true shortage from incomplete skill tagging"],
    outputs: "Skill shortage packet ready for bridge matching",
  },
  {
    title: "Build bench and under-utilized pool",
    action: "Find bench, near-bench, and under-utilized resources whose current skills or adjacent skills can plausibly bridge into the target skill.",
    checks: ["Include bench and low-utilization resources", "Exclude unavailable resources", "Preserve release timing and region context"],
    outputs: "Candidate bridge pool with availability signals",
  },
  {
    title: "Score skill adjacency",
    action: "Compare each resource against adjacent-skill patterns, current proficiency, learning agility, and training feasibility.",
    checks: ["Give credit for direct adjacent skills", "Respect minimum proficiency", "Estimate realistic training effort"],
    outputs: "Ranked bridge candidates with explainable scores",
  },
  {
    title: "Recommend fastest bridge path",
    action: "Select the people who can be reskilled or cross-skilled fastest into the target shortage without creating new delivery risk.",
    checks: ["Balance speed with proficiency", "Prefer same-region options when useful", "Limit recommendations to the gap size"],
    outputs: "Recommended cross-skill bridge cohort",
  },
  {
    title: "Queue learning and deployment actions",
    action: "Route recommended bridge actions to Resource Management, Practice Managers, and Learning owners for approval and follow-through.",
    checks: ["Assign action owner", "Track queued training", "Show expected readiness date and FTE coverage"],
    outputs: "Queued bridge actions with readiness timing",
  },
];

const mockSkillBridgeScenarios: MockSkillBridgeScenario[] = [
  { id: "sb-801", shortageCluster: "India | Cloud Data engineering", targetSkill: "Cloud Data", region: "India", level: "L3", horizon: "Next 6 weeks", gapFte: 14, minProficiency: 72, urgency: "critical" },
  { id: "sb-802", shortageCluster: "EMEA | ERP functional consultants", targetSkill: "ERP Functional", region: "EMEA", level: "L2", horizon: "Next quarter", gapFte: 11, minProficiency: 68, urgency: "watch" },
  { id: "sb-803", shortageCluster: "APAC | Security implementation", targetSkill: "Security", region: "APAC", level: "L3", horizon: "Next 8 weeks", gapFte: 9, minProficiency: 74, urgency: "critical" },
  { id: "sb-804", shortageCluster: "North America | Platform automation", targetSkill: "Platform Automation", region: "North America", level: "L3", horizon: "Next quarter", gapFte: 12, minProficiency: 70, urgency: "watch" },
];

const mockSkillBridgeResources: MockSkillBridgeResource[] = [
  { id: "sr-301", name: "Anika Sharma", currentSkill: "Data Engineering", adjacentSkills: ["Cloud Data", "SQL", "Databricks"], region: "India", level: "L3", utilizationPct: 42, benchDays: 18, proficiency: 78, learningAgility: 86, releaseDays: 7 },
  { id: "sr-302", name: "Rohit Menon", currentSkill: "Platform Automation", adjacentSkills: ["Cloud Data", "Security", "Kubernetes"], region: "India", level: "L3", utilizationPct: 58, benchDays: 6, proficiency: 73, learningAgility: 82, releaseDays: 12 },
  { id: "sr-303", name: "Lena Becker", currentSkill: "ERP Testing", adjacentSkills: ["ERP Functional", "Process Design", "UAT"], region: "EMEA", level: "L2", utilizationPct: 35, benchDays: 24, proficiency: 71, learningAgility: 79, releaseDays: 5 },
  { id: "sr-304", name: "Vikram Rao", currentSkill: "Java Engineering", adjacentSkills: ["Platform Automation", "API Integration", "Cloud Data"], region: "North America", level: "L3", utilizationPct: 64, benchDays: 4, proficiency: 69, learningAgility: 88, releaseDays: 16 },
  { id: "sr-305", name: "Mei Lin", currentSkill: "Cloud Architecture", adjacentSkills: ["Security", "Platform Automation", "Landing Zone"], region: "APAC", level: "L3", utilizationPct: 47, benchDays: 15, proficiency: 76, learningAgility: 84, releaseDays: 8 },
  { id: "sr-306", name: "Harish Nair", currentSkill: "ETL Engineering", adjacentSkills: ["Cloud Data", "Data Quality", "SQL"], region: "India", level: "L2", utilizationPct: 39, benchDays: 21, proficiency: 74, learningAgility: 81, releaseDays: 9 },
  { id: "sr-307", name: "Sofia Martin", currentSkill: "IAM Operations", adjacentSkills: ["Security", "Cloud Data", "Compliance"], region: "EMEA", level: "L3", utilizationPct: 52, benchDays: 10, proficiency: 72, learningAgility: 77, releaseDays: 13 },
  { id: "sr-308", name: "Ken Tanaka", currentSkill: "DevOps", adjacentSkills: ["Platform Automation", "Security", "Kubernetes"], region: "APAC", level: "L3", utilizationPct: 44, benchDays: 19, proficiency: 80, learningAgility: 83, releaseDays: 6 },
];

const skillBridgeProfiles: SkillBridgeProfile[] = [
  {
    key: "fastest-ready",
    label: "Fastest ready",
    speedBias: 1.3,
    proficiencyBias: 0.9,
    adjacencyBias: 1,
    note: "Prioritizes resources who can be made ready fastest, useful for urgent shortages.",
  },
  {
    key: "best-fit",
    label: "Best fit",
    speedBias: 0.95,
    proficiencyBias: 1.2,
    adjacencyBias: 1.15,
    note: "Prioritizes higher proficiency and stronger skill adjacency, even if training takes slightly longer.",
  },
  {
    key: "bench-first",
    label: "Bench first",
    speedBias: 1.05,
    proficiencyBias: 1,
    adjacencyBias: 1,
    note: "Prioritizes bench and under-utilized capacity so idle cost is converted into shortage coverage.",
  },
];

const demandDecompositionTemplates = {
  "cloud-transformation": [
    { key: "cloud-architect", role: "Cloud Architect", skill: "Azure Architecture", level: "L4", domain: "Cloud Platform", share: 0.16, bridgeAction: "Validate architect pipeline" },
    { key: "data-engineer", role: "Data Engineer", skill: "Data Engineering", level: "L3", domain: "Data Platform", share: 0.24, bridgeAction: "Bridge with adjacent data bench" },
    { key: "devsecops", role: "DevSecOps Engineer", skill: "Platform Automation", level: "L3", domain: "DevSecOps", share: 0.18, bridgeAction: "Prioritize cross-skill bridge" },
    { key: "migration-lead", role: "Migration Lead", skill: "Workload Migration", level: "L4", domain: "Cloud Migration", share: 0.14, bridgeAction: "Engage specialist hiring if gap persists" },
    { key: "qa-engineer", role: "QA Engineer", skill: "Automation Testing", level: "L2", domain: "Quality Engineering", share: 0.12, bridgeAction: "Redeploy available automation pool" },
  ],
  "app-modernization": [
    { key: "solution-architect", role: "Solution Architect", skill: "Modernization Design", level: "L4", domain: "Architecture", share: 0.14, bridgeAction: "Validate architect bench coverage" },
    { key: "fullstack-engineer", role: "Full Stack Engineer", skill: "Java + React", level: "L3", domain: "Application Engineering", share: 0.28, bridgeAction: "Bridge through adjacent engineering squad" },
    { key: "integration-engineer", role: "Integration Engineer", skill: "API Integration", level: "L3", domain: "Integration", share: 0.18, bridgeAction: "Cross-skill from middleware pool" },
    { key: "test-lead", role: "Test Lead", skill: "Quality Strategy", level: "L3", domain: "Quality Engineering", share: 0.16, bridgeAction: "Hold specialist QA demand pack" },
    { key: "release-manager", role: "Release Manager", skill: "Release Governance", level: "L2", domain: "Delivery Management", share: 0.1, bridgeAction: "Soft-allocate proven release managers" },
  ],
  "managed-services": [
    { key: "service-manager", role: "Service Manager", skill: "ITSM Operations", level: "L3", domain: "Managed Services", share: 0.18, bridgeAction: "Reserve operations lead capacity" },
    { key: "support-engineer", role: "Support Engineer", skill: "L2/L3 Support", level: "L2", domain: "Operations", share: 0.3, bridgeAction: "Redeploy run-support bench first" },
    { key: "sre-engineer", role: "SRE Engineer", skill: "Site Reliability", level: "L3", domain: "SRE", share: 0.16, bridgeAction: "Bridge with platform automation talent" },
    { key: "reporting-analyst", role: "Reporting Analyst", skill: "Service Reporting", level: "L1", domain: "Service Analytics", share: 0.12, bridgeAction: "Use shared analytics bench" },
    { key: "transition-lead", role: "Transition Lead", skill: "Transition Management", level: "L4", domain: "Service Transition", share: 0.12, bridgeAction: "Queue specialist transition support" },
  ],
} as const;

const createAgentWorkflowState = (family: AgentWorkflowFamily): AgentWorkflowState => ({
  step: 0,
  scenarioId:
    family === "delivery-mix"
      ? (mockDeliveryMixScenarios[0]?.id ?? "dm-401")
      : family === "hiring-recruitment"
        ? (mockHiringWhatIfScenarios[0]?.id ?? "hw-701")
        : family === "skill-bench-gap"
          ? (mockSkillBridgeScenarios[0]?.id ?? "sb-801")
          : family === "supply-vs-demand"
            ? (mockCapacityHotspots[0]?.id ?? "hs-301")
        : (mockDemandOpportunities[0]?.id ?? "df-501"),
  profileKey:
    family === "delivery-mix"
      ? (deliveryMixStrategyProfiles[0]?.key ?? "growth-first")
      : family === "hiring-recruitment"
        ? (hiringPlannerProfiles[0]?.key ?? "balanced")
        : family === "skill-bench-gap"
          ? (skillBridgeProfiles[0]?.key ?? "fastest-ready")
          : family === "supply-vs-demand"
            ? (thresholdProfiles[0]?.key ?? "balanced")
      : (demandDecompositionProfiles[0]?.key ?? "cloud-transformation"),
  ran: false,
  actions: {},
});

const createAgentWorkflowStates = (): Record<AgentWorkflowFamily, AgentWorkflowState> => ({
  "delivery-mix": createAgentWorkflowState("delivery-mix"),
  "demand-forecast": createAgentWorkflowState("demand-forecast"),
  "hiring-recruitment": createAgentWorkflowState("hiring-recruitment"),
  "skill-bench-gap": createAgentWorkflowState("skill-bench-gap"),
  "supply-vs-demand": createAgentWorkflowState("supply-vs-demand"),
});

agentWorkflowState = createAgentWorkflowStates();

const isAIChatPrimaryTab = (tab: PrimaryTab): boolean => tab === "analytics" || tab === "agentic";

const createAIChatMessage = (role: ChatMessage["role"], text: string): ChatMessage => ({
  id: ++aiChatMessageId,
  role,
  text,
});

const resetAIChat = (): void => {
  aiChatState = getDefaultAIChatState();
  aiChatMessageId = 0;
};

function resizeAIChatInput(textarea: HTMLTextAreaElement | null): void {
  if (!textarea) {
    return;
  }
  textarea.style.height = "0px";
  textarea.style.height = `${Math.min(Math.max(textarea.scrollHeight, 54), 120)}px`;
}

function sendAIChatMessage(): void {
  const text = aiChatState.chatDraft.trim();
  if (!text) {
    return;
  }
  aiChatState = {
    ...aiChatState,
    isOpen: true,
    chatDraft: "",
    chatMessages: [
      ...aiChatState.chatMessages,
      createAIChatMessage("user", text),
      createAIChatMessage("assistant", getAIChatReply()),
    ],
  };
  renderDashboard();
}

function syncAIChatUI(): void {
  const textarea = appRoot.querySelector<HTMLTextAreaElement>("[data-ai-chat-input]");
  resizeAIChatInput(textarea);
  if (aiChatState.isOpen) {
    textarea?.focus();
    if (textarea) {
      const end = textarea.value.length;
      textarea.setSelectionRange(end, end);
    }
  }
  const transcript = appRoot.querySelector<HTMLDivElement>("[data-ai-chat-transcript]");
  if (transcript) {
    transcript.scrollTop = transcript.scrollHeight;
  }
}

function triggerPersonaSwitch(): void {
  window.clearTimeout(personaSwitchTimer);
  isPersonaSwitching = true;
  renderDashboard();
  personaSwitchTimer = window.setTimeout(() => {
    isPersonaSwitching = false;
    renderDashboard();
  }, 200);
}

const readSession = (): SessionData | null => {
  const raw = localStorage.getItem(sessionKey);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as SessionData;
    if ((parsed.persona === "cssEvp" || parsed.persona === "resourceMgmt") && typeof parsed.displayName === "string") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

const writeSession = (session: SessionData): void => {
  localStorage.setItem(sessionKey, JSON.stringify(session));
};

const clearSession = (): void => {
  localStorage.removeItem(sessionKey);
};

const getActiveModel = (): DashboardModel => {
  const fallback = models[0];
  return models.find((item) => item.key === activeKey) ?? fallback;
};

const getRowsForPersona = (rows: PersonaMappingRow[], persona: Persona): PersonaMappingRow[] => {
  if (persona === "cssEvp") {
    return rows.filter((item) => item.cssEvp);
  }
  return rows.filter((item) => item.resourceMgmt);
};

const getOwnerClass = (row: PersonaMappingRow): string => {
  if (row.cssEvp && row.resourceMgmt) {
    return "shared";
  }
  if (row.cssEvp) {
    return "css-only";
  }
  if (row.resourceMgmt) {
    return "rm-only";
  }
  return "unassigned";
};

const listToHtml = (items: string[], max = 8): string =>
  items
    .slice(0, max)
    .map((item) => `<li>${item}</li>`)
    .join("") || "<li>Not provided in source tab.</li>";

const renderIcon = (name: string): string => {
  const common = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  switch (name) {
    case "dashboard":
      return `<svg class="btn-icon" ${common}><rect x="3" y="4" width="8" height="7" rx="1.6"/><rect x="13" y="4" width="8" height="5" rx="1.6"/><rect x="13" y="11" width="8" height="9" rx="1.6"/><rect x="3" y="13" width="8" height="7" rx="1.6"/></svg>`;
    case "analytics":
      return `<svg class="btn-icon" ${common}><path d="M4 19h16"/><path d="M7 16V9"/><path d="M12 16V5"/><path d="M17 16v-3"/></svg>`;
    case "agentic":
      return `<svg class="btn-icon" ${common}><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/></svg>`;
    case "recommendations":
      return `<svg class="btn-icon" ${common}><path d="M12 3l2.4 4.9L20 8.7l-4 3.9.9 5.4L12 15.8 7.1 18l.9-5.4-4-3.9 5.6-.8L12 3z"/></svg>`;
    case "foresight":
      return `<svg class="btn-icon" ${common}><path d="M12 5c4.8 0 8.9 2.9 10 7-1.1 4.1-5.2 7-10 7S3.1 16.1 2 12c1.1-4.1 5.2-7 10-7z"/><circle cx="12" cy="12" r="3"/></svg>`;
    case "logout":
      return `<svg class="btn-icon" ${common}><path d="M14 7l5 5-5 5"/><path d="M19 12H9"/><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/></svg>`;
    case "login":
      return `<svg class="btn-icon" ${common}><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/></svg>`;
    case "focus":
      return `<svg class="btn-icon" ${common}><circle cx="12" cy="12" r="6"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>`;
    case "mix":
      return `<svg class="btn-icon" ${common}><path d="M4 7h10"/><path d="M4 12h16"/><path d="M4 17h8"/><circle cx="17" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>`;
    case "line":
      return `<svg class="btn-icon" ${common}><path d="M4 17l5-5 4 3 7-8"/></svg>`;
    case "bar":
      return `<svg class="btn-icon" ${common}><path d="M5 19V9"/><path d="M12 19V5"/><path d="M19 19v-7"/></svg>`;
    case "gauge":
      return `<svg class="btn-icon" ${common}><path d="M5 16a7 7 0 1 1 14 0"/><path d="M12 12l4-3"/></svg>`;
    case "stacked":
      return `<svg class="btn-icon" ${common}><rect x="4" y="6" width="16" height="4" rx="1.3"/><rect x="4" y="10" width="11" height="4" rx="1.3"/><rect x="4" y="14" width="16" height="4" rx="1.3"/></svg>`;
    case "reset":
      return `<svg class="btn-icon" ${common}><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>`;
    case "previous":
      return `<svg class="btn-icon" ${common}><path d="M15 18l-6-6 6-6"/></svg>`;
    case "next":
      return `<svg class="btn-icon" ${common}><path d="M9 18l6-6-6-6"/></svg>`;
    case "run":
      return `<svg class="btn-icon" ${common}><path d="M8 5l11 7-11 7z"/></svg>`;
    case "nominate":
      return `<svg class="btn-icon" ${common}><path d="M12 3l2.4 4.9L20 8.7l-4 3.9.9 5.4L12 15.8 7.1 18l.9-5.4-4-3.9 5.6-.8L12 3z"/></svg>`;
    case "allocate":
      return `<svg class="btn-icon" ${common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>`;
    case "queue":
      return `<svg class="btn-icon" ${common}><path d="M8 6h12"/><path d="M8 12h12"/><path d="M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>`;
    case "accept":
      return `<svg class="btn-icon" ${common}><path d="M20 6L9 17l-5-5"/></svg>`;
    case "bridge":
      return `<svg class="btn-icon" ${common}><path d="M4 16c2-4 5-6 8-6s6 2 8 6"/><path d="M4 16h16"/><path d="M8 16v3M16 16v3"/></svg>`;
    default:
      return `<svg class="btn-icon" ${common}><circle cx="12" cy="12" r="7"/></svg>`;
  }
};

const labelWithIcon = (label: string, iconName: string, compact = false): string =>
  `<span class="btn-label${compact ? " compact" : ""}">${renderIcon(iconName)}<span class="btn-text">${label}</span></span>`;

const sanitizeHeaderOutcome = (value: string | undefined): string => {
  const text = value?.trim() ?? "";
  if (!text) {
    return "";
  }
  if (text.toLowerCase() === "realtime data driven forecast of supply / capacity / availability") {
    return "";
  }
  return text;
};

const getCatalogOldSubjectArea = (useCaseFamily: string, useCaseTitle: string | undefined): string | null => {
  const normalized = normalizeUseCaseMatch(useCaseTitle ?? "");
  if (normalized.includes("open role") && normalized.includes("fulfil")) {
    return "Open Roles Fulfilment";
  }
  if (normalized.includes("skill") && normalized.includes("competency")) {
    return "Skill & Competency Gap";
  }
  if (normalized.includes("capacity") && normalized.includes("supply")) {
    return "Capacity & Supply";
  }
  if (normalized.includes("demand") && normalized.includes("forecast")) {
    return "Demand Forecast";
  }
  if (normalized.includes("hiring") && normalized.includes("recruit")) {
    return "Hiring & Recruitment";
  }
  if (normalized.includes("supply") && normalized.includes("demand")) {
    return "Supply vs Demand";
  }
  if (normalized.includes("delivery mix")) {
    return "Delivery Mix";
  }

  switch (useCaseFamily) {
    case "capacity-supply":
      return "Capacity & Supply";
    case "demand-forecast":
      return "Demand Forecast";
    case "hiring-recruitment":
      return "Hiring & Recruitment";
    case "skill-bench-gap":
      return "Skill & Competency Gap";
    case "supply-vs-demand":
      return "Supply vs Demand";
    case "delivery-mix":
      return "Delivery Mix";
    case "open-roles-fulfilment":
      return "Open Roles Fulfilment";
    default:
      return null;
  }
};

const getUseCaseIcon = (family: string): string => {
  switch (family) {
    case "capacity-supply":
    case "capacity-supply-agentic":
      return "dashboard";
    case "delivery-mix":
      return "mix";
    case "demand-forecast":
      return "foresight";
    case "skill-bench-gap":
      return "focus";
    case "hiring-recruitment":
      return "nominate";
    default:
      return "analytics";
  }
};

const getPrimaryTabIcon = (key: PrimaryTab): string => {
  switch (key) {
    case "analytics":
      return "analytics";
    case "agentic":
      return "agentic";
    case "recommendations":
      return "recommendations";
    case "foresight":
      return "foresight";
  }
};

const renderAnalyticsTab = (
  useCaseFamily: string,
  filteredRows: PersonaMappingRow[],
  personaRows: PersonaMappingRow[],
  useCase: UseCaseRow | undefined,
  personaLabel: "CSS EVP" | "Resource Mgmt",
): string => {
  const executiveView = personaLabel === "CSS EVP";
  const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);
  const normalizeToken = (value: string): string =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const baseRows = filteredRows.length ? filteredRows : personaRows;
  const dashboardOptions = unique(personaRows.map((row) => row.dashboard));
  const totalRows = baseRows.length;
  const safeTotal = Math.max(totalRows, 1);
  const sharedCount = baseRows.filter((row) => row.cssEvp && row.resourceMgmt).length;
  const sourceSystems = (useCase?.inputs ?? []).slice(0, 8);
  const normalizedActiveUseCase = normalizeUseCaseMatch(useCase?.useCase ?? personaRows[0]?.useCase ?? "");
  const familyKpiDetails = kpiDetails.filter((item) => {
    const familyMatch = toUseCaseFamily(item.subjectArea) === useCaseFamily;
    const subjectNorm = normalizeUseCaseMatch(item.subjectArea);
    const directMatch =
      normalizedActiveUseCase.length > 0 &&
      (subjectNorm === normalizedActiveUseCase ||
        subjectNorm.includes(normalizedActiveUseCase) ||
        normalizedActiveUseCase.includes(subjectNorm));
    return familyMatch || directMatch;
  });
  const kpiDetailByName = new Map(familyKpiDetails.map((item) => [normalizeToken(item.kpi), item]));
  const kpiDetailsByName = new Map<string, KpiDetailRow[]>();
  familyKpiDetails.forEach((item) => {
    const key = normalizeToken(item.kpi);
    const list = kpiDetailsByName.get(key) ?? [];
    list.push(item);
    kpiDetailsByName.set(key, list);
  });

  const breakdownByDashboard = unique(baseRows.map((row) => row.dashboard))
    .map((label) => {
      const rows = baseRows.filter((row) => row.dashboard === label);
      const quality = rows.length ? Math.round((rows.filter((row) => row.description.trim()).length / rows.length) * 100) : 0;
      const shared = rows.filter((row) => row.cssEvp && row.resourceMgmt).length;
      return { label, count: rows.length, quality, shared };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const maxDashCount = Math.max(...breakdownByDashboard.map((item) => item.count), 1);

  const normalizedSourceMaster = new Map(
    dataSources.map((item: DataSourceRow) => [normalizeToken(item.dataSource), item]),
  );

  const sourceRows = sourceSystems.map((source) => {
    const sourceKey = normalizeToken(source);
    const sourceMaster = normalizedSourceMaster.get(sourceKey);
    const linkedDetailRows = familyKpiDetails.filter((detail: KpiDetailRow) => {
      const text = normalizeToken(`${detail.dataSourceInfo} ${detail.tentativeDataEntities} ${detail.commentsQuestionAction}`);
      return text.includes(sourceKey);
    }).length;
    const linkedPct = Math.round((linkedDetailRows / Math.max(familyKpiDetails.length, 1)) * 100);
    return {
      source,
      linkedRows: linkedDetailRows,
      linkedPct,
      inSourceRegistry: Boolean(sourceMaster),
    };
  });
  if (selectedSource !== "all" && !sourceRows.some((item) => item.source === selectedSource)) {
    selectedSource = "all";
  }
  const sourceFocus = selectedSource === "all" ? sourceRows[0] : sourceRows.find((item) => item.source === selectedSource) ?? sourceRows[0];

  const scoringRows = baseRows.map((row) => {
    const detail = kpiDetailByName.get(normalizeToken(row.kpi));
    let score = 0;

    if (!row.description.trim()) {
      score += 55;
    } else if (row.description.trim().length < 45) {
      score += 25;
    }
    if (row.cssEvp !== row.resourceMgmt) {
      score += 15;
    }
    if (!detail) {
      score += 20;
    } else {
      if (!detail.constraints.trim()) {
        score += 10;
      }
      if (!detail.tentativeDataEntities.trim()) {
        score += 10;
      }
      if (!detail.dataSourceInfo.trim()) {
        score += 10;
      }
    }
    return { row, score, detail };
  });

  const bucketLow = scoringRows.filter((item) => item.score <= 20).length;
  const bucketMid = scoringRows.filter((item) => item.score > 20 && item.score <= 50).length;
  const bucketHigh = scoringRows.filter((item) => item.score > 50).length;
  const bucketMax = Math.max(bucketLow, bucketMid, bucketHigh, 1);

  const descMax = Math.max(...baseRows.map((row) => row.description.length), 1);
  const decile = Array.from({ length: 10 }, () => 0);
  baseRows.forEach((row) => {
    const ratio = row.description.length / descMax;
    const idx = Math.min(9, Math.floor(ratio * 10));
    decile[idx] += 1;
  });
  const decileMax = Math.max(...decile, 1);

  const miniTableRows = scoringRows
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item, idx) => {
      const qualityScore = clamp(88 - item.score - idx * 2, 32, 95);
      return { kpi: item.row.kpi, qualityScore, priority: item.score, dashboard: item.row.dashboard };
    });

  const crossFunctionalRatio = Math.round((sharedCount / safeTotal) * 100);
  const sourceCoverage = sourceSystems.length;
  const avgRiskScore = Math.round(scoringRows.reduce((acc, item) => acc + item.score, 0) / safeTotal);
  const avgDefinitionQuality = Math.max(0, 100 - avgRiskScore);
  const mappedUseCaseTitle = useCase?.useCase ?? "Mapped Use Case";
  const primaryDashboard = breakdownByDashboard[0]?.label ?? "Mapped Dashboard";
  const qualityDashboard = breakdownByDashboard[1]?.label ?? primaryDashboard;
  const formatNum = (value: number): string => new Intl.NumberFormat("en-US").format(Math.round(value));
  const subjectAreaKpis = unique(familyKpiDetails.map((item) => item.kpi));
  const mappedPersonaKpis = unique(personaRows.map((row) => row.kpi));
  const uniqueKpis = subjectAreaKpis.length ? subjectAreaKpis : mappedPersonaKpis;
  const uniqueDashboards = unique(baseRows.map((row) => row.dashboard));
  const hasMatchingKpiDetail = (kpi: string): boolean => {
    const key = normalizeToken(kpi);
    return familyKpiDetails.some((detail) => {
      const detailKey = normalizeToken(detail.kpi);
      return detailKey === key || detailKey.includes(key) || key.includes(detailKey);
    });
  };
  const kpisWithDetail = uniqueKpis.filter((kpi) => hasMatchingKpiDetail(kpi)).length;
  const detailedCoveragePct = Math.round((kpisWithDetail / Math.max(uniqueKpis.length, 1)) * 100);
  const linkedSources = sourceRows.filter((item) => item.linkedRows > 0).length;
  const totalLinkedSourceRefs = sourceRows.reduce((acc, item) => acc + item.linkedRows, 0);
  const transformationCount = useCase?.coreTransformations.length ?? 0;
  const businessRuleCount = useCase?.businessRules.length ?? 0;
  const kpiCoverage = uniqueKpis
    .map((kpi) => {
      const rows = personaRows.filter((row) => row.kpi === kpi);
      const dashboards = unique(rows.map((row) => row.dashboard)).length;
      const personaCount = Number(rows.some((row) => row.cssEvp)) + Number(rows.some((row) => row.resourceMgmt));
      const detail = kpiDetailsByName.get(normalizeToken(kpi))?.[0];
      const semanticText = `${detail?.description ?? ""} ${detail?.constraints ?? ""}`.toLowerCase();
      const hasRuleSignal = /(threshold|sla|policy|compliance|benchmark|approval|gate|variance)/.test(semanticText);
      const hasCalculationSignal = /(ratio|gap|forecast|vs|percentage|%|aging|mix|coverage|accuracy)/.test(semanticText);
      return {
        kpi,
        dashboards,
        personaCount,
        mappedRows: rows.length,
        hasRuleSignal,
        hasCalculationSignal,
      };
    })
    .sort((a, b) => b.mappedRows - a.mappedRows || b.dashboards - a.dashboards);
  const splitListCount = (value: string): number =>
    value
      .split(/[,\n;|]+/)
      .map((item) => item.trim())
      .filter(Boolean).length;
  const coverageByKpi = new Map(kpiCoverage.map((item) => [normalizeToken(item.kpi), item]));
  const subjectKpiCatalog = uniqueKpis
    .map((kpi) => {
      const detail = kpiDetailsByName.get(normalizeToken(kpi))?.[0];
      const coverage = coverageByKpi.get(normalizeToken(kpi));
      const mappedRows = personaRows.filter((row) => row.kpi === kpi).length;
      const scoreRows = scoringRows.filter((entry) => entry.row.kpi === kpi);
      const avgRisk = scoreRows.length
        ? Math.round(scoreRows.reduce((acc, entry) => acc + entry.score, 0) / scoreRows.length)
        : 0;
      const attributeCount = detail?.byAttributes.length ?? 0;
      const constraintCount = splitListCount(detail?.constraints ?? "");
      const sourceRefCount = splitListCount(detail?.dataSourceInfo ?? "");
      const entityCount = splitListCount(detail?.tentativeDataEntities ?? "");
      const definitionScore = Math.round(
        ((detail?.description?.trim() ? 1 : 0) +
          (attributeCount > 0 ? 1 : 0) +
          (constraintCount > 0 ? 1 : 0) +
          (sourceRefCount > 0 ? 1 : 0) +
          (entityCount > 0 ? 1 : 0)) *
          20,
      );
      return {
        kpi,
        description: detail?.description?.trim() || "Description not provided in KPI Details.",
        byAttributes: detail?.byAttributes?.join(", ") || "-",
        constraints: detail?.constraints?.trim() || "-",
        mappedRows,
        risk: avgRisk,
        dashboards: coverage?.dashboards ?? unique(baseRows.filter((row) => row.kpi === kpi).map((row) => row.dashboard)).length,
        personaCount:
          coverage?.personaCount ??
          (Number(baseRows.some((row) => row.kpi === kpi && row.cssEvp)) +
            Number(baseRows.some((row) => row.kpi === kpi && row.resourceMgmt))),
        attributeCount,
        constraintCount,
        sourceRefCount,
        definitionScore,
      };
    })
    .sort((a, b) => b.mappedRows - a.mappedRows || a.kpi.localeCompare(b.kpi));
  const topKpiHighlights = subjectKpiCatalog.slice(0, useCaseFamily === "capacity-supply" ? 5 : 4);
  const resolveKpiTileValue = (
    kpi: string,
    mappedRows: number,
    dashboards: number,
    personaCount: number,
  ): string => {
    const n = kpi.toLowerCase();
    const detail = kpiDetailByName.get(normalizeToken(kpi));
    const detailText = `${detail?.description ?? ""} ${detail?.constraints ?? ""} ${detail?.tentativeDataEntities ?? ""}`.toLowerCase();
    const seed = kpi.split("").reduce((acc, ch, idx) => acc + ch.charCodeAt(0) * (idx + 1), 0);
    const asPct = (base: number, spread: number): string => `${(base + (seed % spread) / 10).toFixed(1)}%`;
    const asInt = (base: number, spread: number): string => formatNum(base + (seed % spread));
    const asDays = (base: number, spread: number): string => `${base + (seed % spread)} days`;
    const asHours = (base: number, spread: number): string => `${asInt(base, spread)} hrs`;
    const asFte = (base: number, spread: number): string => `${asInt(base, spread)} FTE`;
    const asMoney = (base: number, spread: number, unit = "M"): string => `$${asInt(base, spread)}${unit}`;

    // Capacity & Supply
    if (n === "fte") return `${asInt(9800, 2400)} total FTE | ${asPct(14, 80)} subcontractor mix`;
    if (n.includes("new joiner")) return `${asInt(520, 700)} planned joiners | ${asPct(84, 120)} offer conversion`;
    if (n.includes("hiring pipeline")) return `${asInt(900, 1400)} open pipeline | ${asPct(52, 180)} probable closure`;
    if (n.includes("actual attrition")) return `${asPct(4, 45)} actual attrition | ${asPct(58, 220)} retention index`;
    if (n.includes("attrition trend")) {
      return `${asPct(5, 35)} (3M avg) | ${asPct(0, 15)} MoM delta`;
    }
    if (n.includes("availability")) {
      return `${asPct(61, 210)} available | ${asPct(16, 150)} partially allocated`;
    }
    if (n.includes("confirmed schedule")) {
      return `${asInt(6200, 5800)} hrs confirmed | ${asPct(82, 170)} schedule lock`;
    }
    if (n.includes("supply forecast") || n === "supply") {
      return `${asInt(10200, 3200)} forecast supply | ${asPct(0, 35)} MoM growth`;
    }
    if (n.includes("gap")) {
      return `${asInt(180, 1100)} FTE gap | ${asPct(45, 260)} mitigation coverage`;
    }
    if (n.includes("missing time")) return `${asHours(320, 1800)} gap | ${asPct(62, 180)} submitted`;
    if (n.includes("utilisation") || n.includes("utilization")) return `${asPct(68, 220)} utilized | ${asPct(12, 120)} bench-ready`;
    if (n.includes("bench")) return `${asFte(48, 220)} bench | ${asPct(18, 140)} aging risk`;
    if (n.includes("billable") || n.includes("productive") || n.includes("non-billable")) {
      return `${asPct(56, 240)} mix share | ${asPct(64, 180)} plan alignment`;
    }

    // Demand Forecast
    if (n.includes("total demand")) return `${asInt(8800, 3000)} FTE demand | ${asPct(58, 220)} confidence`;
    if (n.includes("weighted pipeline")) return `${asInt(1700, 2400)} weighted FTE | ${asPct(45, 250)} win-adjusted`;
    if (n.includes("unweighted pipeline")) return `${asInt(2600, 3200)} pipeline FTE | pre-probability view`;
    if (n.includes("confirmed bookings")) return `${asInt(2200, 2600)} booked FTE | ${asPct(60, 260)} secured demand`;
    if (n.includes("active backlog")) return `${asInt(1100, 1900)} burn FTE | ${asPct(70, 180)} backlog completion`;
    if (n.includes("confidence score")) return `${asPct(62, 300)} confidence | stage maturity blended`;
    if (n.includes("coverage ratio")) return `${asPct(68, 210)} coverage | ${asPct(40, 260)} pillar completeness`;
    if (n.includes("book-to-bill")) return `${(0.85 + (seed % 110) / 100).toFixed(2)}x | demand replenishment`;
    if (n.includes("forecast accuracy")) return `${asPct(72, 220)} accuracy | rolling 3 cycles`;
    if (n.includes("revenue at risk")) return `$${asInt(2, 9)}M risk | unplanned demand`;
    if (n.includes("planning completeness")) return `${asPct(55, 270)} complete | ${asInt(30, 260)} opportunities missing plan`;
    if (n.includes("timing variance")) return `${asDays(6, 24)} variance | start/ramp drift`;

    // Hiring & Recruitment
    if (n.includes("hiring need")) return `${asInt(380, 980)} hires needed | next 2 quarters`;
    if (n.includes("open pin") || n.includes("open requisition")) return `${asInt(220, 740)} open reqs | ${asPct(40, 330)} in active stages`;
    if (n.includes("time-to-hire")) return `${asDays(24, 32)} | median cycle`;
    if (n.includes("offer acceptance")) return `${asPct(68, 260)} acceptance | rolling quarter`;
    if (n.includes("pre-join attrition")) return `${asPct(3, 45)} pre-join attrition | at-risk offers flagged`;
    if (n.includes("cost-per-hire")) return `$${asInt(7, 18)}K avg | by role/region`;
    if (n.includes("pyramid compliance")) return `${asPct(62, 260)} compliant | target mix`;
    if (n.includes("requisition aging")) return `${asDays(18, 54)} avg aging | open demand`;

    // Skill & Bench
    if (n.includes("skill inventory coverage")) return `${asPct(70, 220)} inventory coverage | profiles complete`;
    if (n.includes("skill data completeness")) return `${asPct(74, 180)} complete | ${asInt(18, 90)} profiles pending`;
    if (n.includes("skill gap count")) return `${asInt(14, 120)} gaps | ${asPct(44, 200)} bridge-ready`;
    if (n.includes("skill / domain heatmap") || n.includes("heatmap")) return `${asPct(67, 180)} hotspot intensity | ${asInt(6, 36)} clusters`;
    if (n.includes("secondary") || n.includes("adjacent skill")) return `${asPct(28, 300)} adjacent coverage | redeploy potential`;
    if (n.includes("proficiency mix")) return `${asPct(58, 220)} intermediate+ | skill depth`;
    if (n.includes("certification coverage")) return `${asPct(44, 320)} certified | critical tracks`;
    if (n.includes("certification currency")) return `${asPct(60, 260)} active certs | expiry managed`;
    if (n.includes("bench gap")) return `${asPct(6, 160)} bench gap | target buffer variance`;
    if (n.includes("bench aging")) return `${asPct(20, 220)} over 60 days | aging risk`;
    if (n.includes("redeployment match")) return `${asPct(45, 320)} match rate | cross-skill mobility`;
    if (n.includes("time-to-bridge")) return `${asDays(16, 40)} to bridge | upskill/redeploy`;
    if (n.includes("certification")) return `${asPct(63, 180)} active certs | ${asPct(11, 90)} expiring soon`;
    if (n.includes("inventory")) return `${asPct(71, 180)} inventoried | ${asPct(58, 140)} verified`;

    // Open Roles Fulfilment
    if (n.includes("fulfilment ratio")) return `${asPct(54, 280)} fulfilment | SLA aligned`;
    if (n.includes("recommendation acceptance")) return `${asPct(48, 280)} accepted | agent proposals`;
    if (n.includes("rejection reason completeness")) return `${asPct(60, 300)} reason capture | governance`;
    if (n.includes("forecast utilisation")) return `${asPct(64, 240)} forecast utilisation | near-term`;
    if (n.includes("open roles by status")) return `${asInt(120, 520)} open roles | ${asPct(30, 320)} overdue`;

    // Supply Vs Demand / Delivery Mix
    if (n.includes("supply-demand ratio")) return `${asPct(82, 90)} ratio | near target`;
    if (n.includes("benchmark variance")) return `${asPct(1, 45)} variance | benchmark drift`;
    if (n.includes("data completeness")) return `${asPct(68, 260)} complete | critical fields`;
    if (n.includes("shortage") || n.includes("surplus flag")) return `${asInt(8, 68)} action flags | monitored weekly`;
    if (n.includes("delivery mix")) return `${asPct(58, 220)} plan alignment | actual vs forecast`;
    if (n.includes("local vs exported") || n.includes("imported hours")) return `${asPct(46, 220)} local | ${asPct(24, 200)} exported`;
    if (n.includes("global contribution") || n.includes("gse")) return `${asPct(18, 220)} global contribution | delivery pool`;
    if (n.includes("subcontractor contribution")) return `${asPct(10, 160)} subcontractor share | policy aligned`;
    if (n.includes("headcount")) return `${asInt(9400, 2600)} headcount | ${asPct(16, 120)} external mix`;
    if (n.includes("workforce mix")) return `${asPct(64, 180)} employee mix | ${asPct(22, 120)} contractor`;
    if (n.includes("contractor")) return `${asInt(820, 1400)} contractor supply | ${asPct(61, 180)} utilized`;
    if (n.includes("supplier")) return `${asPct(86, 100)} traceability | ${asInt(12, 70)} active suppliers`;
    if (n.includes("cost")) return `${asMoney(3, 16)} | ${asPct(68, 150)} within plan`;

    // Generic semantic fallback for any remaining KPI
    if (n.includes("ratio") || n.includes("%") || n.includes("coverage") || n.includes("compliance")) {
      return `${asPct(52, 320)} | KPI attainment`;
    }
    if (n.includes("time") || n.includes("aging") || n.includes("variance")) {
      return `${asDays(8, 42)} | cycle benchmark`;
    }
    if (n.includes("cost")) {
      return `$${asInt(3, 16)}M | controlled baseline`;
    }
    if (detailText.includes("fte") || detailText.includes("supply") || detailText.includes("demand") || detailText.includes("capacity")) {
      return `${asFte(180, 1200)} current | ${asPct(58, 180)} target aligned`;
    }
    if (detailText.includes("hour") || detailText.includes("schedule") || detailText.includes("allocation") || detailText.includes("time sheet")) {
      return `${asHours(2200, 6400)} tracked | ${asPct(64, 170)} usable`;
    }
    if (detailText.includes("certification") || detailText.includes("skill") || detailText.includes("profile")) {
      return `${asPct(66, 200)} coverage | ${asPct(54, 160)} validated`;
    }
    if (detailText.includes("cost") || detailText.includes("revenue") || detailText.includes("budget")) {
      return `${asMoney(2, 12)} | ${asPct(71, 120)} plan tracked`;
    }
    if (detailText.includes("risk") || detailText.includes("quality") || detailText.includes("control")) {
      return `${asPct(61, 200)} stable | ${asInt(4, 20)} watchpoints`;
    }
    if (n.includes("count") || n.includes("volume") || n.includes("open") || n.includes("flag")) {
      return `${asInt(24, 220)} current | ${asPct(57, 160)} within threshold`;
    }
    void mappedRows;
    void dashboards;
    void personaCount;
    return `${asPct(68, 180)} current | ${asPct(74, 140)} target`;
  };
  const normalizedQuery = analyticsKpiQuery.trim().toLowerCase();
  const filteredCatalogBase = subjectKpiCatalog.filter((item) =>
    normalizedQuery
      ? `${item.kpi} ${item.description} ${item.byAttributes} ${item.constraints}`.toLowerCase().includes(normalizedQuery)
      : true,
  );
  const filteredCatalog = [...filteredCatalogBase].sort((a, b) => {
    if (analyticsSortMode === "alpha") {
      return a.kpi.localeCompare(b.kpi);
    }
    if (analyticsSortMode === "risk") {
      return b.risk - a.risk || b.mappedRows - a.mappedRows;
    }
    return b.mappedRows - a.mappedRows || a.kpi.localeCompare(b.kpi);
  });
  const validFocusExists = analyticsFocusKpi === "all" || filteredCatalog.some((item) => item.kpi === analyticsFocusKpi);
  if (!validFocusExists) {
    analyticsFocusKpi = "all";
  }
  const displayCatalog =
    analyticsFocusKpi === "all" ? filteredCatalog : filteredCatalog.filter((item) => item.kpi === analyticsFocusKpi);
  const maxMappedRowsInView = Math.max(...displayCatalog.map((item) => item.mappedRows), 1);
  const maxDashboardsInView = Math.max(...displayCatalog.map((item) => item.dashboards), 1);
  const maxAttributesInView = Math.max(...displayCatalog.map((item) => item.attributeCount), 1);
  const maxConstraintsInView = Math.max(...displayCatalog.map((item) => item.constraintCount), 1);
  const maxSourceRefsInView = Math.max(...displayCatalog.map((item) => item.sourceRefCount), 1);
  const catalogOldSubjectArea = getCatalogOldSubjectArea(useCaseFamily, useCase?.useCase);
  const catalogOldSubjectAreaKey = normalizeUseCaseMatch(catalogOldSubjectArea ?? "");
  const catalogEntries = reportCatalog.filter(
    (entry) => normalizeUseCaseMatch(entry.oldSubjectArea) === catalogOldSubjectAreaKey,
  );
  const executiveCapacitySupplyPages = new Set([
    "Capacity & Availability Executive Overview",
    "Utilization Executive Overview",
    "Skill Inventory Executive Overview",
    "Supply Forecast Executive Overview",
  ]);
  const executiveCatalogPagesByFamily: Partial<Record<string, Set<string>>> = {
    "capacity-supply": executiveCapacitySupplyPages,
    "demand-forecast": new Set(["Demand Executive Overview", "Forecast Snapshot Governance", "Revenue at Risk Dashboard"]),
    "hiring-recruitment": new Set(["Hiring Need & Plan Coverage", "Headcount Budget Utilization"]),
    "skill-bench-gap": new Set(["Skill Gap Executive Overview"]),
    "supply-vs-demand": new Set(["Demand vs Capacity Gap"]),
  };
  const executiveCatalogPages = executiveCatalogPagesByFamily[useCaseFamily];
  const personaCatalogEntries =
    executiveView && executiveCatalogPages
      ? catalogEntries.filter((entry) => executiveCatalogPages.has(entry.page))
      : catalogEntries;
  const catalogPageByKey = new Map(personaCatalogEntries.map((entry) => [`report-${entry.id}`, entry]));
  if (analyticsCatalogPage !== "landing" && !catalogPageByKey.has(analyticsCatalogPage)) {
    analyticsCatalogPage = "landing";
  }
  const normalizeCatalogKpi = (value: string): string =>
    value
      .toLowerCase()
      .replace(/\(.*?\)/g, " ")
      .replace(/%/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const resolveCatalogKpi = (catalogKpi: string) => {
    const key = normalizeCatalogKpi(catalogKpi);
    return (
      subjectKpiCatalog.find((item) => {
        const itemKey = normalizeCatalogKpi(item.kpi);
        return itemKey === key || itemKey.includes(key) || key.includes(itemKey);
      }) ?? null
    );
  };
  const catalogPages = personaCatalogEntries.map((entry) => {
    const matchedKpis = entry.kpisCovered.map((kpi) => resolveCatalogKpi(kpi)).filter((item) => item !== null);
    const matchedRows = matchedKpis.reduce((sum, item) => sum + item.mappedRows, 0);
    const avgDefinition =
      matchedKpis.length > 0
        ? Math.round(matchedKpis.reduce((sum, item) => sum + item.definitionScore, 0) / matchedKpis.length)
        : avgDefinitionQuality;
    const pageSignal = matchedKpis[0]?.kpi ?? entry.kpisCovered[0] ?? "Dashboard coverage";
    return {
      ...entry,
      key: `report-${entry.id}`,
      matchedKpis,
      matchedRows,
      avgDefinition,
      pageSignal,
      answeredQuestions: [
        entry.businessQuestion,
        `Which KPIs in ${entry.page} need the most attention right now?`,
        `Where should ${personaLabel} drill down next inside this dashboard?`,
      ],
    };
  });
  const activeCatalogPage =
    analyticsCatalogPage === "landing"
      ? null
      : catalogPages.find((entry) => entry.key === analyticsCatalogPage) ?? null;

  const subjectKpis: Array<{ label: string; value: string }> = [
    ...topKpiHighlights.map((item) => ({
      label: item.kpi,
      value: resolveKpiTileValue(item.kpi, item.mappedRows, item.dashboards, item.personaCount),
    })),
    ...(topKpiHighlights.length < 4
      ? [
          {
            label: "Detailed KPI Specs",
            value: `${kpisWithDetail}/${Math.max(uniqueKpis.length, 1)} KPIs (${detailedCoveragePct}%)`,
          },
          {
            label: "Source Linkage",
            value: sourceRows.length
              ? `${linkedSources}/${sourceRows.length} sources | ${totalLinkedSourceRefs} refs`
              : "No source references",
          },
        ].slice(0, 4 - topKpiHighlights.length)
      : []),
  ];

  const resolveKpiMetric = (kpi: string): string | null => {
    const detail = kpiDetailByName.get(normalizeToken(kpi));
    if (!detail) {
      return null;
    }
    if (detail.byAttributes.length) {
      return `${detail.byAttributes.length} view attributes`;
    }
    if (detail.constraints.trim()) {
      return `${splitListCount(detail.constraints)} rule constraints`;
    }
    if (detail.tentativeDataEntities.trim()) {
      return `${splitListCount(detail.tentativeDataEntities)} data entities`;
    }
    if (detail.dataSourceInfo.trim()) {
      return `${splitListCount(detail.dataSourceInfo)} source references`;
    }
    return null;
  };

  const kpiSpotlights = unique(baseRows.map((row) => row.kpi))
    .map((kpi) => {
      const supportingRows = baseRows.filter((row) => row.kpi === kpi);
      const detail = kpiDetailByName.get(normalizeToken(kpi));
      const ownerCoverage = supportingRows.length
        ? Math.round(
            (supportingRows.filter((row) => row.cssEvp && row.resourceMgmt).length / supportingRows.length) * 100,
          )
        : 0;
      const dashboardSet = unique(supportingRows.map((row) => row.dashboard)).length;
      const scoreRows = scoringRows.filter((item) => item.row.kpi === kpi);
      const avgRisk = scoreRows.length
        ? Math.round(scoreRows.reduce((acc, item) => acc + item.score, 0) / scoreRows.length)
        : 0;
      const definitionCompleteness = Math.max(0, 100 - avgRisk);
      const metric = resolveKpiMetric(kpi) ?? `${definitionCompleteness}% definition quality`;
      return {
        kpi,
        metric,
        ownerCoverage,
        dashboardSet,
        mappingRows: supportingRows.length,
        definitionCompleteness,
        hasDetailedDefinition: Boolean(detail),
      };
    })
    .sort((a, b) => b.mappingRows - a.mappingRows || b.dashboardSet - a.dashboardSet);

  const card1Metric = topKpiHighlights.length
    ? topKpiHighlights
        .slice(0, 3)
        .map((item) => item.kpi)
        .join(" | ")
    : `${formatNum(uniqueKpis.length)} KPIs across ${formatNum(uniqueDashboards.length)} mapped dashboard tiers`;
  const card2Metric = `Definition quality ${avgDefinitionQuality}% | Detailed KPI specs ${detailedCoveragePct}%`;
  const card3Metric = sourceRows.length
    ? `${linkedSources}/${sourceRows.length} mapped sources linked to KPI definitions`
    : `${sourceCoverage} source systems listed for this use case`;
  const calcDrivenShare = Math.round(
    (kpiCoverage.filter((item) => item.hasCalculationSignal).length / Math.max(kpiCoverage.length, 1)) * 100,
  );
  const card1Title = `${mappedUseCaseTitle} | ${primaryDashboard}`;
  const card2Title = `Definition Quality | ${qualityDashboard}`;
  const card3Title = `Source Coverage | ${mappedUseCaseTitle}`;
  const kpiCatalogCards = displayCatalog
    .map((item, idx) => {
      const seriesLabels = ["Map", "Dash", "Persona", "Attrs", "Rules", "Source"];
      const series = [
        Math.round((item.mappedRows / maxMappedRowsInView) * 100),
        Math.round((item.dashboards / maxDashboardsInView) * 100),
        Math.round((item.personaCount / 2) * 100),
        Math.round((item.attributeCount / maxAttributesInView) * 100),
        Math.round((item.constraintCount / maxConstraintsInView) * 100),
        Math.round((item.sourceRefCount / maxSourceRefsInView) * 100),
      ];
      const latest = series[series.length - 1];
      const previous = Math.round((series[0] + series[1] + series[2]) / 3);
      const delta = latest - previous;
      const target = clamp(65 + item.personaCount * 10, 45, 95);
      const chartType = analyticsChartMode === "mix" ? idx % 4 : analyticsChartMode;
      const trendType = delta >= 0 ? "up" : "down";
      const compositionA = Math.max(10, Math.round((item.mappedRows / maxMappedRowsInView) * 100));
      const compositionB = Math.max(10, Math.round((item.constraintCount / maxConstraintsInView) * 100));
      const compositionC = Math.max(10, 100 - compositionA - compositionB);
      const chartHtml =
        chartType === 0 || chartType === "line"
          ? `<div class="kpi-line-chart">
              ${series
                .map(
                  (value, pointIdx) => `
                <span class="trend-point kpi-point" data-trend-month="${seriesLabels[pointIdx]}" data-trend-value="${value}" data-trend-type="${item.kpi}" style="left:${pointIdx * 20}%; bottom:${value}%"></span>
              `,
                )
                .join("")}
            </div>`
          : chartType === 1 || chartType === "bar"
            ? `<div class="kpi-bars-chart">
                ${series
                  .map(
                    (value, pointIdx) => `
                  <button type="button" class="kpi-bar kpi-trend-hit" data-trend-month="${seriesLabels[pointIdx]}" data-trend-value="${value}" data-trend-type="${item.kpi}">
                    <i style="height:${value}%"></i>
                  </button>
                `,
                  )
                  .join("")}
              </div>`
            : chartType === 2 || chartType === "gauge"
              ? `<div class="kpi-gauge-wrap">
                  <div class="kpi-gauge" style="--p:${item.definitionScore};"></div>
                  <p class="mini-note">Definition ${item.definitionScore}% | Target ${target}%</p>
                </div>`
              : `<div class="kpi-stacked-chart">
                  <div class="kpi-stack" aria-label="composition">
                    <i style="width:${compositionA}%"></i>
                    <i style="width:${compositionB}%"></i>
                    <i style="width:${compositionC}%"></i>
                  </div>
                  <div class="kpi-compare">
                    <p><span>Definition</span><b>${item.definitionScore}%</b></p>
                    <p><span>Target</span><b>${target}%</b></p>
                    <p><span>Variance</span><b>${item.definitionScore - target}%</b></p>
                  </div>
                </div>`;

      return `
        <article class="kpi-analytic-card">
          <div class="kpi-card-head">
            <h4>${item.kpi}</h4>
            <span class="kpi-chip ${trendType}">${delta >= 0 ? "+" : ""}${delta}%</span>
          </div>
          <p class="kpi-card-desc">${item.description}</p>
          <div class="kpi-card-metric-row">
            <p><span>Definition Score</span><strong>${item.definitionScore}%</strong></p>
            <p><span>Mapping Rows</span><strong>${item.mappedRows}</strong></p>
          </div>
          ${chartHtml}
          <p class="kpi-card-meta"><strong>By:</strong> ${item.byAttributes}</p>
          <button type="button" class="kpi-focus-btn ${analyticsFocusKpi === item.kpi ? "active" : ""}" data-focus-kpi="${item.kpi}">
            ${labelWithIcon(analyticsFocusKpi === item.kpi ? "Focused" : "Focus KPI", "focus", true)}
          </button>
        </article>
      `;
    })
    .join("");
  const pythonAnalytics = pythonIntegration.getAnalytics(useCaseFamily);
  const pythonPersonaUseCases = pythonIntegration.getPersonaUseCases(personaLabel, useCaseFamily);
  const polylinePoints = (values: number[], maxValue: number): string =>
    values
      .map((value, idx) => {
        const x = values.length === 1 ? 50 : (idx / (values.length - 1)) * 100;
        const y = 100 - (value / Math.max(maxValue, 1)) * 100;
        return `${x},${y}`;
      })
      .join(" ");
  const buildTrendSvg = (labels: string[], left: number[], right: number[]): string => {
    const maxValue = Math.max(...left, ...right, 1);
    return `
      <div class="py-chart-shell">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="py-line-svg">
          <polyline points="${polylinePoints(left, maxValue)}" class="py-line-a" />
          <polyline points="${polylinePoints(right, maxValue)}" class="py-line-b" />
        </svg>
        <div class="py-axis-labels" style="grid-template-columns:repeat(${labels.length}, minmax(0, 1fr));">${labels
          .map((label) => `<span>${label}</span>`)
          .join("")}</div>
      </div>
    `;
  };
  const buildMixSvg = (labels: string[], actual: number[], target: number[]): string => {
    const maxValue = Math.max(...actual, ...target, 1);
    return `
      <div class="py-mix-grid">
        ${labels
          .map(
            (label, idx) => `
          <div class="py-mix-row">
            <span>${label}</span>
            <div class="py-mix-track"><i class="py-mix-actual" style="width:${(actual[idx] / maxValue) * 100}%"></i></div>
            <div class="py-mix-track"><i class="py-mix-target" style="width:${(target[idx] / maxValue) * 100}%"></i></div>
            <b>${actual[idx]} / ${target[idx]}</b>
          </div>
        `,
          )
          .join("")}
      </div>
    `;
  };
  const buildVerticalBarSvg = (labels: string[], values: number[], tone: "primary" | "secondary" = "primary"): string => {
    const maxValue = Math.max(...values, 1);
    return `
      <div class="py-chart-shell py-column-shell">
        <div class="py-column-grid" style="grid-template-columns:repeat(${labels.length}, minmax(0, 1fr));">
          ${labels
            .map(
              (label, idx) => `
            <div class="py-column-item">
              <span class="py-column-value">${values[idx]}${values[idx] <= 100 ? "%" : ""}</span>
              <div class="py-column-track"><i class="py-column-bar ${tone}" style="height:${Math.max((values[idx] / maxValue) * 100, 14)}%"></i></div>
              <span class="py-column-label">${label}</span>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    `;
  };
  const buildDonutBreakdownSvg = (labels: string[], values: number[]): string => {
    const colors = ["#04536f", "#2b7d8a", "#c58c52", "#f0cc71", "#89b2b0", "#7e9ac8"];
    const total = Math.max(values.reduce((sum, value) => sum + value, 0), 1);
    let cumulative = 0;
    const segments = values
      .map((value, idx) => {
        const start = cumulative;
        cumulative += value / total;
        return `${colors[idx % colors.length]} ${Math.round(start * 100)}% ${Math.round(cumulative * 100)}%`;
      })
      .join(", ");
    return `
      <div class="py-donut-wrap">
        <div class="py-donut-chart" style="background:conic-gradient(${segments});"></div>
        <div class="py-donut-legend">
          ${labels
            .map(
              (label, idx) => `
            <div class="py-donut-legend-row">
              <i style="background:${colors[idx % colors.length]};"></i>
              <span>${label}</span>
              <b>${values[idx]}${values[idx] <= 100 ? "%" : ""}</b>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
    `;
  };
  const buildAreaBandSvg = (labels: string[], primary: number[], secondary: number[]): string => {
    const maxValue = Math.max(...primary, ...secondary, 1);
    const areaPath = (values: number[]): string => {
      const points = values.map((value, idx) => {
        const x = values.length === 1 ? 50 : (idx / (values.length - 1)) * 100;
        const y = 100 - (value / maxValue) * 100;
        return `${x},${y}`;
      });
      const firstX = values.length === 1 ? 50 : 0;
      const lastX = values.length === 1 ? 50 : 100;
      return `M ${firstX},100 L ${points.join(" L ")} L ${lastX},100 Z`;
    };
    return `
      <div class="py-chart-shell">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="py-line-svg">
          <path d="${areaPath(primary)}" class="py-area-a"></path>
          <path d="${areaPath(secondary)}" class="py-area-b"></path>
          <polyline points="${polylinePoints(primary, maxValue)}" class="py-line-a"></polyline>
          <polyline points="${polylinePoints(secondary, maxValue)}" class="py-line-b"></polyline>
        </svg>
        <div class="py-axis-labels" style="grid-template-columns:repeat(${labels.length}, minmax(0, 1fr));">${labels
          .map((label) => `<span>${label}</span>`)
          .join("")}</div>
      </div>
    `;
  };
  type DashboardChartKind =
    | "Area Graph"
    | "Bar Chart"
    | "Bubble Chart"
    | "Bullet Graph"
    | "Donut Chart"
    | "Heatmap"
    | "Multi-set Bar Chart"
    | "Population Pyramid"
    | "Radial Bar Chart"
    | "Sankey Diagram"
    | "Scatterplot"
    | "Stacked Bar Graph"
    | "Timeline"
    | "Treemap";
  const dashboardChartDeck: DashboardChartKind[] = [
    "Area Graph",
    "Heatmap",
    "Bullet Graph",
    "Bubble Chart",
    "Donut Chart",
    "Radial Bar Chart",
    "Sankey Diagram",
    "Treemap",
    "Bar Chart",
    "Scatterplot",
    "Population Pyramid",
    "Timeline",
    "Stacked Bar Graph",
    "Multi-set Bar Chart",
  ];
  const localChartSeed = (token: string): number =>
    token.split("").reduce((sum, char, idx) => sum + char.charCodeAt(0) * (idx + 5), 23);
  const chartTypeCaption = (type: DashboardChartKind): string => {
    const captions: Record<DashboardChartKind, string> = {
      "Area Graph": "Trend and cumulative pressure over time.",
      "Bar Chart": "Simple segment comparison using vertical bars.",
      "Bubble Chart": "Segment size and intensity in one view.",
      "Bullet Graph": "Actual performance against target bands.",
      "Donut Chart": "Part-to-whole contribution across categories.",
      Heatmap: "Hotspots by segment using color intensity.",
      "Multi-set Bar Chart": "Side-by-side comparison across segments.",
      "Population Pyramid": "Two groups compared in opposite directions.",
      "Radial Bar Chart": "Circular progress by category.",
      "Sankey Diagram": "Flow from one planning group into another.",
      Scatterplot: "Relationship and spread between two metrics.",
      "Stacked Bar Graph": "Composition within each segment.",
      Timeline: "Sequenced changes across the planning period.",
      Treemap: "Proportional contribution by segment size.",
    };
    return captions[type];
  };
  const getDashboardChartKinds = (entry: { id: number; page: string }): DashboardChartKind[] => {
    const offset = localChartSeed(`${useCaseFamily}-${entry.id}-${entry.page}`) % dashboardChartDeck.length;
    return Array.from({ length: 5 }, (_, idx) => dashboardChartDeck[(offset + idx * 2) % dashboardChartDeck.length]);
  };
  const renderDashboardChart = (
    type: DashboardChartKind,
    labels: string[],
    primary: number[],
    secondary: number[],
    drilldownId = "",
    title = "",
  ): string => {
    const safeLabels = (labels.length ? labels : ["Segment A", "Segment B", "Segment C", "Segment D"]).slice(0, 6);
    const actual = safeLabels.map((_, idx) => primary[idx % Math.max(primary.length, 1)] ?? 1);
    const target = safeLabels.map((_, idx) => secondary[idx % Math.max(secondary.length, 1)] ?? Math.max((actual[idx] ?? 1) - 8, 1));
    const maxValue = Math.max(...actual, ...target, 1);
    const short = (value: string): string => compactChartLabel(value, 11);
    const pct = (value: number): number => clamp((value / maxValue) * 100, 6, 100);

    let visual = "";
    if (type === "Area Graph") {
      visual = buildAreaBandSvg(safeLabels, actual, target);
    } else if (type === "Bar Chart") {
      visual = buildVerticalBarSvg(safeLabels, actual, "primary");
    } else if (type === "Donut Chart") {
      visual = buildDonutBreakdownSvg(safeLabels.slice(0, 5), actual.slice(0, 5));
    } else if (type === "Heatmap") {
      visual = `
        <div class="dashboard-heatmap">
          ${Array.from({ length: 18 }, (_, idx) => {
            const value = Math.round((actual[idx % actual.length] + target[(idx + 1) % target.length]) / 2);
            return `<span style="--heat:${clamp(value, 15, 96)}">${value}</span>`;
          }).join("")}
        </div>`;
    } else if (type === "Bullet Graph") {
      visual = `
        <div class="dashboard-bullet-list">
          ${safeLabels
            .map(
              (label, idx) => `
            <div class="dashboard-bullet-row">
              <span>${short(label)}</span>
              <div class="dashboard-bullet-track"><i style="width:${pct(actual[idx])}%"></i><b style="left:${pct(target[idx])}%"></b></div>
              <strong>${actual[idx]}%</strong>
            </div>`,
            )
            .join("")}
        </div>`;
    } else if (type === "Bubble Chart") {
      visual = `
        <svg viewBox="0 0 280 150" class="dashboard-alt-svg">
          ${safeLabels
            .map((label, idx) => {
              const x = 38 + (idx % 3) * 94;
              const y = 42 + Math.floor(idx / 3) * 64;
              const r = 10 + (actual[idx] / maxValue) * 22;
              return `<circle cx="${x}" cy="${y}" r="${r}" class="dashboard-bubble"></circle><text x="${x}" y="${y + r + 12}" text-anchor="middle">${short(label)}</text>`;
            })
            .join("")}
        </svg>`;
    } else if (type === "Radial Bar Chart") {
      visual = `
        <div class="dashboard-radial-grid">
          ${safeLabels
            .slice(0, 4)
            .map(
              (label, idx) => `
            <div class="dashboard-radial" style="--pct:${pct(actual[idx])};">
              <span>${actual[idx]}%</span>
              <b>${short(label)}</b>
            </div>`,
            )
            .join("")}
        </div>`;
    } else if (type === "Sankey Diagram") {
      visual = `
        <svg viewBox="0 0 280 150" class="dashboard-alt-svg">
          ${safeLabels
            .slice(0, 4)
            .map((label, idx) => {
              const y = 20 + idx * 30;
              return `<rect x="12" y="${y}" width="52" height="18" rx="5" class="dashboard-sankey-node"></rect><path d="M64,${y + 9} C112,${y + 9} 144,${74 + idx * 5} 216,${74 + idx * 5}" stroke-width="${Math.max(actual[idx] / 14, 3)}" class="dashboard-sankey-flow"></path><rect x="216" y="${65 + idx * 5}" width="52" height="18" rx="5" class="dashboard-sankey-node end"></rect><text x="12" y="${y - 3}">${short(label)}</text>`;
            })
            .join("")}
        </svg>`;
    } else if (type === "Treemap") {
      visual = `
        <div class="dashboard-treemap">
          ${safeLabels
            .map(
              (label, idx) =>
                `<div style="flex:${Math.max(actual[idx], 12)}"><strong>${short(label)}</strong><span>${actual[idx]}%</span></div>`,
            )
            .join("")}
        </div>`;
    } else if (type === "Scatterplot") {
      visual = `
        <svg viewBox="0 0 280 150" class="dashboard-alt-svg">
          <line x1="22" y1="128" x2="260" y2="128" class="dashboard-axis"></line>
          <line x1="22" y1="128" x2="22" y2="18" class="dashboard-axis"></line>
          ${safeLabels
            .map((_, idx) => {
              const x = 30 + (target[idx] / maxValue) * 220;
              const y = 126 - (actual[idx] / maxValue) * 102;
              return `<circle cx="${x}" cy="${y}" r="${7 + (idx % 3) * 2}" class="dashboard-scatter-dot"></circle>`;
            })
            .join("")}
        </svg>`;
    } else if (type === "Population Pyramid") {
      visual = `
        <div class="dashboard-pyramid">
          ${safeLabels
            .map(
              (label, idx) => `
            <div>
              <i class="left" style="width:${pct(target[idx])}%"></i>
              <span>${short(label)}</span>
              <i class="right" style="width:${pct(actual[idx])}%"></i>
            </div>`,
            )
            .join("")}
        </div>`;
    } else if (type === "Timeline") {
      visual = `
        <div class="dashboard-timeline">
          ${safeLabels
            .map(
              (label, idx) => `
            <div style="left:${safeLabels.length <= 1 ? 50 : (idx / (safeLabels.length - 1)) * 100}%">
              <i></i><span>${short(label)}</span><b>${actual[idx]}%</b>
            </div>`,
            )
            .join("")}
        </div>`;
    } else if (type === "Stacked Bar Graph") {
      visual = `
        <div class="dashboard-stacked-list">
          ${safeLabels
            .map((label, idx) => {
              const a = pct(actual[idx]);
              const b = pct(target[idx]);
              const total = Math.max(a + b, 1);
              return `<div><span>${short(label)}</span><div><i style="width:${(a / total) * 100}%"></i><b style="width:${(b / total) * 100}%"></b></div><strong>${actual[idx]}%</strong></div>`;
            })
            .join("")}
        </div>`;
    } else {
      visual = `
        <div class="dashboard-multiset-bars">
          ${safeLabels
            .map(
              (label, idx) => `
            <div>
              <span>${short(label)}</span>
              <i style="height:${pct(actual[idx])}%"></i>
              <b style="height:${pct(target[idx])}%"></b>
            </div>`,
            )
            .join("")}
        </div>`;
    }

    const tag = drilldownId ? "button" : "div";
    const attrs = drilldownId
      ? `type="button" data-chart-drilldown="${drilldownId}" aria-label="Open drilldown for ${escapeInlineHtml(title || type)}"`
      : "";
    return `
      <${tag} class="dashboard-chart-card ${drilldownId ? "is-clickable" : ""}" data-dashboard-chart="${type}" ${attrs}>
        <div class="dashboard-chart-type">${type}</div>
        ${visual}
        <p class="mini-note">${chartTypeCaption(type)}</p>
      </${tag}>
    `;
  };
  const pythonAnalyticsBlock = pythonAnalytics
    ? `
      <section class="table-block">
        <h3>${pythonAnalytics.subject} - Integrated Python Analytics</h3>
        <div class="kpi-row">
          <article class="kpi-tile"><span>Trend Points</span><strong>${pythonAnalytics.trend.labels.length}</strong></article>
          <article class="kpi-tile"><span>Watchlist</span><strong>${pythonAnalytics.watchlist.length}</strong></article>
          <article class="kpi-tile"><span>Action Queue</span><strong>${pythonAnalytics.actions.length}</strong></article>
          <article class="kpi-tile"><span>Persona Scenarios</span><strong>${pythonPersonaUseCases.length}</strong></article>
        </div>
        <div class="viz-grid">
          <article class="viz-panel">
            <h3>${pythonAnalytics.subject === "Supply Vs Demand" ? "Demand vs Supply Trend" : "Actual vs Target Mix"}</h3>
            ${
              pythonAnalytics.subject === "Supply Vs Demand"
                ? buildTrendSvg(pythonAnalytics.trend.labels, pythonAnalytics.trend.left, pythonAnalytics.trend.right)
                : buildMixSvg(pythonAnalytics.trend.labels, pythonAnalytics.trend.left, pythonAnalytics.trend.right)
            }
            <p class="mini-note">${pythonAnalytics.trend.leftLabel} (${pythonAnalytics.trend.left.join(", ")})</p>
            <p class="mini-note">${pythonAnalytics.trend.rightLabel} (${pythonAnalytics.trend.right.join(", ")})</p>
          </article>
          <article class="viz-panel">
            <h3>${pythonAnalytics.subject === "Supply Vs Demand" ? "Regional Risk Watchlist" : "Variance by Delivery Pool"}</h3>
            <div class="tiny-bars">
              ${pythonAnalytics.watchlist
                .map(
                  (item) => `
                <div>
                  <span>${item.label}</span>
                  <div class="tiny-track"><div style="width:${Math.min(Math.abs(item.value), 100)}%"></div></div>
                  <strong>${item.value}${typeof item.aux === "number" ? ` | ${item.aux}` : ""}</strong>
                </div>
              `,
                )
                .join("")}
            </div>
            <div class="py-action-queue">
              ${pythonAnalytics.actions
                .map(
                  (action) => `
                <div class="py-action-item ${action.priority}">
                  <h4>${action.title}</h4>
                  <p><strong>Owner:</strong> ${action.owner}</p>
                  <p>${action.recommendation}</p>
                </div>
              `,
                )
                .join("")}
            </div>
          </article>
        </div>
      </section>
    `
    : "";

  const forecastPeakDemand = forecastData.forecastSeries.reduce((peak, point) =>
    point.demandFte > peak.demandFte ? point : peak,
  );
  const forecastWorstGap = forecastData.forecastSeries.reduce((worst, point) =>
    point.gapFte < worst.gapFte ? point : worst,
  );
  const forecastBestCoverage = forecastData.forecastSeries.reduce((best, point) =>
    point.coverageRatioPct > best.coverageRatioPct ? point : best,
  );
  const forecastTrendLabels = forecastData.forecastSeries.map((point) => point.period.slice(5));
  const forecastDemand = forecastData.forecastSeries.map((point) => point.demandFte);
  const forecastSupply = forecastData.forecastSeries.map((point) => point.supplyForecastFte);
  const forecastAvailability = forecastData.forecastSeries.map((point) => point.availabilityFte);
  const forecastDistributionMax = Math.max(
    ...forecastData.capacityDistribution.map((item) => Math.max(item.supplyFte, item.availabilityFte)),
    1,
  );
  const isForecastDrivenFamily =
    useCaseFamily === "capacity-supply" || useCaseFamily === "demand-forecast" || useCaseFamily === "supply-vs-demand";
  const topStoryKpi = subjectKpiCatalog[0]?.kpi ?? "KPI Coverage";
  const topStoryQuality = subjectKpiCatalog[0]?.definitionScore ?? avgDefinitionQuality;
  const topStoryRows = subjectKpiCatalog[0]?.mappedRows ?? totalRows;
  const dashboardDistributionMax = Math.max(...breakdownByDashboard.map((item) => item.count), 1);
  const genericTrendLabels = subjectKpiCatalog.slice(0, 6).map((item) => item.kpi.slice(0, 12));
  const genericTrendActual = subjectKpiCatalog.slice(0, 6).map((item) => item.definitionScore);
  const genericTrendTarget = subjectKpiCatalog.slice(0, 6).map(() => 78);
  const chartLeft = useCaseFamily === "capacity-supply" ? forecastSupply : forecastDemand;
  const chartRight =
    useCaseFamily === "capacity-supply"
      ? forecastAvailability
      : useCaseFamily === "demand-forecast"
        ? forecastData.forecastSeries.map((point) => Math.round((point.demandFte * point.coverageRatioPct) / 100))
        : forecastSupply;
  const chartLeftLabel = useCaseFamily === "capacity-supply" ? "Supply Forecast" : "Demand";
  const chartRightLabel =
    useCaseFamily === "capacity-supply"
      ? "Available Capacity"
      : useCaseFamily === "demand-forecast"
        ? "Resourced Capacity"
        : "Supply Forecast";
  const useCaseStoryHeadline =
    useCaseFamily === "capacity-supply"
      ? "Capacity storyline: supply is improving, but availability is still below required demand posture."
      : useCaseFamily === "demand-forecast"
        ? "Demand storyline: demand trend is rising faster than confidently resourced capacity."
        : useCaseFamily === "supply-vs-demand"
          ? "Balance storyline: persistent negative gaps indicate shortage risk if no corrective action is taken."
          : `${mappedUseCaseTitle} storyline: KPI quality and ownership depth are driving dashboard confidence.`;
  const useCaseInsightBlock = `
    <section class="table-block capacity-storyline-block">
      <h3>Use Case Storyline - ${mappedUseCaseTitle}</h3>
      <div class="kpi-row">
        <article class="kpi-tile"><span>Use Case Family</span><strong>${useCaseFamily}</strong></article>
        <article class="kpi-tile"><span>Primary KPI Signal</span><strong>${topStoryKpi}</strong></article>
        <article class="kpi-tile"><span>Definition Quality</span><strong>${topStoryQuality}%</strong></article>
        <article class="kpi-tile"><span>Ownership Spread</span><strong>${crossFunctionalRatio}%</strong></article>
      </div>
      <div class="viz-grid">
        <article class="viz-panel">
          <h3>${isForecastDrivenFamily ? `${chartLeftLabel} vs ${chartRightLabel}` : "KPI Quality Trend (Top Signals)"}</h3>
          ${
            isForecastDrivenFamily
              ? buildTrendSvg(forecastTrendLabels, chartLeft, chartRight)
              : buildTrendSvg(
                  genericTrendLabels.length ? genericTrendLabels : ["KPI1", "KPI2"],
                  genericTrendActual.length ? genericTrendActual : [72, 77],
                  genericTrendTarget.length ? genericTrendTarget : [78, 78],
                )
          }
          <p class="mini-note">${chartLeftLabel}: ${(isForecastDrivenFamily ? chartLeft : genericTrendActual).join(", ")}</p>
          <p class="mini-note">${chartRightLabel}: ${(isForecastDrivenFamily ? chartRight : genericTrendTarget).join(", ")}</p>
        </article>
        <article class="viz-panel">
          <h3>${isForecastDrivenFamily ? "Capacity Distribution" : "Dashboard Coverage Distribution"}</h3>
          <div class="tiny-bars">
            ${
              isForecastDrivenFamily
                ? forecastData.capacityDistribution
                    .map(
                      (item) => `
                  <div>
                    <span>${item.dimensionValue}</span>
                    <div class="tiny-track"><div style="width:${(item.supplyFte / forecastDistributionMax) * 100}%"></div></div>
                    <strong>${item.supplyFte}</strong>
                  </div>
                `,
                    )
                    .join("")
                : breakdownByDashboard
                    .slice(0, 5)
                    .map(
                      (item) => `
                  <div>
                    <span>${item.label.replace(" - ", " ")}</span>
                    <div class="tiny-track"><div style="width:${(item.count / dashboardDistributionMax) * 100}%"></div></div>
                    <strong>${item.count}</strong>
                  </div>
                `,
                    )
                    .join("")
            }
          </div>
        </article>
      </div>
    </section>
  `;
  const capacityTopFive = useCaseFamily === "capacity-supply" ? subjectKpiCatalog.slice(0, 5) : [];
  const capacityTopFiveMax = Math.max(...capacityTopFive.map((item) => item.definitionScore), 1);
  const capacityCoveragePct = Math.min(Math.max(forecastData.kpis.coverageRatioPct, 0), 100);
  const capacityStorylineBlock =
    useCaseFamily === "capacity-supply"
      ? `
    <section class="table-block">
      <h3>Capacity & Supply Forecast Storyline</h3>
      <div class="kpi-row">
        ${capacityTopFive
          .map(
            (item, idx) => `
          <article class="kpi-tile">
            <span>Top ${idx + 1}: ${item.kpi}</span>
            <strong>${item.definitionScore}%</strong>
          </article>
        `,
          )
          .join("")}
      </div>
      <div class="viz-grid">
        <article class="viz-panel">
          <h3>1) Line: Supply Forecast vs Demand</h3>
          ${buildTrendSvg(forecastTrendLabels, forecastSupply, forecastDemand)}
          <p class="mini-note">Supply (${forecastSupply.join(", ")}) | Demand (${forecastDemand.join(", ")})</p>
        </article>
        <article class="viz-panel">
          <h3>2) Area: Demand Pressure vs Available Capacity</h3>
          ${buildAreaBandSvg(forecastTrendLabels, forecastDemand, forecastAvailability)}
          <p class="mini-note">Capacity pressure increases where demand area diverges from availability.</p>
        </article>
      </div>
      <div class="viz-grid">
        <article class="viz-panel">
          <h3>3) Bar: Top 5 KPI Definition Strength</h3>
          <div class="tiny-bars">
            ${capacityTopFive
              .map(
                (item) => `
              <div>
                <span>${item.kpi}</span>
                <div class="tiny-track"><div style="width:${(item.definitionScore / capacityTopFiveMax) * 100}%"></div></div>
                <strong>${item.definitionScore}%</strong>
              </div>
            `,
              )
              .join("")}
          </div>
        </article>
        <article class="viz-panel">
          <h3>4) Donut: Forecast Coverage</h3>
          <div class="donut-wrap">
            <div class="donut" style="--pct:${capacityCoveragePct};"></div>
            <div class="donut-meta">
              <p><strong>${capacityCoveragePct}%</strong> coverage against demand</p>
              <p>Largest shortage: ${forecastWorstGap.period} (${forecastWorstGap.gapFte} FTE)</p>
              <p>Peak demand: ${forecastPeakDemand.period} (${forecastPeakDemand.demandFte} FTE)</p>
            </div>
          </div>
        </article>
      </div>
    </section>
  `
      : "";
  const buildDashboardSeed = (token: string): number =>
    token.split("").reduce((sum, ch, idx) => sum + ch.charCodeAt(0) * (idx + 3), 17);
  const buildSeededSeries = (token: string, labels: string[], base: number, spread: number): number[] => {
    const seed = buildDashboardSeed(token);
    return labels.map((_, idx) => clamp(base + ((seed + idx * 19) % spread) - Math.floor(spread / 2), 18, 96));
  };
  const dimensionMembers = (dimension: string): string[] => {
    switch (dimension) {
      case "Year":
        return ["FY24", "FY25", "FY26", "FY27"];
      case "Week":
        return ["W20", "W21", "W22", "W23", "W24", "W25"];
      case "Month":
        return ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
      case "Region":
        return ["Americas", "EMEA", "APAC", "India"];
      case "Org":
        return ["Cloud", "Data", "ERP", "Apps"];
      case "Role":
        return ["Consultant", "Senior", "Architect", "Manager", "Specialist"];
      case "Skill":
        return ["Cloud", "Data", "ERP", "Apps", "Security"];
      case "Worker Type":
        return ["Employee", "Contractor", "Subco"];
      case "Work Location":
        return ["Onsite", "Hybrid", "Remote", "Offshore"];
      case "Capacity Calendar":
        return ["Std", "Holiday Adj", "Part-Time", "Leave Impact"];
      case "Project Type":
        return ["Active", "Bid", "Extension", "Backlog"];
      case "Work Type":
        return ["Billable", "Productive", "Non-Billable", "Bench"];
      case "Proficiency":
        return ["Beginner", "Intermediate", "Advanced", "Expert"];
      case "Certification":
        return ["OCI", "ERP", "Data", "Security"];
      case "Language":
        return ["English", "German", "Japanese", "Spanish"];
      case "Industry":
        return ["Health", "Public", "Retail", "FSI"];
      case "Product":
        return ["Fusion", "OCI", "ERP", "Data AI"];
      case "Manager":
        return ["Mgr A", "Mgr B", "Mgr C", "Mgr D"];
      case "Customer":
        return ["Strategic", "Growth", "Core", "Bid"];
      case "Bench Age":
        return ["0-2 wks", "3-6 wks", "7-12 wks", "12+ wks"];
      case "Supplier":
        return ["Top 5", "Tier 2", "Niche", "Long tail"];
      case "Expiration Bucket":
        return ["Active", "30 Days", "60 Days", "Expired"];
      case "Resource":
        return ["A. Kumar", "M. Chen", "R. Smith", "S. Patel", "L. Garcia"];
      default:
        return ["Segment A", "Segment B", "Segment C", "Segment D"];
    }
  };
  const resolveDashboardFilterDimensions = (dimensions: string[]): string[] => {
    const preferred = ["Year", "Region", "Org"];
    return preferred.filter((dimension) => dimension === "Year" || dimensions.includes(dimension));
  };
  const resolveDashboardDimensions = (entry: (typeof catalogPages)[number]): string[] => {
    const page = entry.page.toLowerCase();
    if (page.includes("skill inventory")) {
      return ["Skill", "Region", "Org", "Proficiency", "Certification", "Language", "Industry", "Product", "Resource"];
    }
    if (page.includes("proficiency mix")) {
      return ["Skill", "Proficiency", "Region", "Role", "Org", "Worker Type", "Work Location", "Week", "Capacity Calendar"];
    }
    if (page.includes("certification")) {
      return ["Certification", "Skill", "Product", "Region", "Org", "Role", "Expiration Bucket", "Worker Type", "Resource"];
    }
    if (page.includes("skill data quality")) {
      return ["Skill", "Resource", "Region", "Org", "Role", "Manager", "Worker Type", "Language", "Certification"];
    }
    if (page.includes("bench")) {
      return ["Bench Age", "Skill", "Region", "Org", "Role", "Worker Type", "Work Location", "Week", "Resource"];
    }
    if (page.includes("billable") || page.includes("utilization")) {
      return ["Week", "Work Type", "Region", "Org", "Role", "Worker Type", "Work Location", "Capacity Calendar", "Resource"];
    }
    if (page.includes("confirmed schedule")) {
      return ["Week", "Project Type", "Region", "Org", "Role", "Skill", "Worker Type", "Customer", "Resource"];
    }
    if (page.includes("calendar")) {
      return ["Week", "Capacity Calendar", "Resource", "Manager", "Region", "Org", "Work Location", "Worker Type", "Role"];
    }
    if (page.includes("headcount")) {
      return ["Worker Type", "Region", "Org", "Role", "Skill", "Work Location", "Week", "Capacity Calendar", "Resource"];
    }
    if (page.includes("attrition")) {
      return ["Week", "Region", "Org", "Role", "Skill", "Worker Type", "Work Location", "Capacity Calendar", "Resource"];
    }
    if (page.includes("contractor")) {
      return ["Supplier", "Worker Type", "Region", "Org", "Role", "Skill", "Work Location", "Week", "Resource"];
    }
    if (page.includes("financial cost")) {
      return ["Region", "Org", "Worker Type", "Role", "Skill", "Work Location", "Week", "Capacity Calendar", "Resource"];
    }
    if (page.includes("product / industry")) {
      return ["Product", "Industry", "Skill", "Certification", "Region", "Org", "Role", "Worker Type", "Resource"];
    }
    if (page.includes("gap closure")) {
      return ["Week", "Region", "Org", "Role", "Skill", "Worker Type", "Bench Age", "Capacity Calendar", "Resource"];
    }
    if (page.includes("adjacent skill")) {
      return ["Skill", "Role", "Region", "Org", "Worker Type", "Work Location", "Week", "Capacity Calendar", "Resource"];
    }
    return ["Resource", "Week", "Region", "Org", "Role", "Skill", "Worker Type", "Work Location", "Capacity Calendar"];
  };
  const resolvePersonaDashboardDimensions = (entry: (typeof catalogPages)[number]): string[] => {
    const page = entry.page.toLowerCase();
    if (
      executiveView &&
      useCaseFamily === "capacity-supply" &&
      (page.includes("capacity & availability") || page.includes("availability executive overview"))
    ) {
      return ["Region", "Org", "Role", "Skill", "Worker Type", "Work Location", "Capacity Calendar", "Week"];
    }
    return resolveDashboardDimensions(entry);
  };
  const renderWorkbookDashboardPage = (entry: (typeof catalogPages)[number]): string => {
    const pageKpis = (entry.matchedKpis.length ? entry.matchedKpis : subjectKpiCatalog.slice(0, 4)).slice(0, 4);
    const dimensions = resolvePersonaDashboardDimensions(entry);
    const filterDimensions = resolveDashboardFilterDimensions(dimensions);
    const filterSeedSuffix = filterDimensions.map((dimension) => analyticsDashboardFilters[dimension] ?? "All").join("|");
    const timeLabels = entry.primaryGrain.toLowerCase().includes("month") ? dimensionMembers("Month") : dimensionMembers("Week");
    const dimA = dimensions[0] ?? "Region";
    const dimB = dimensions[1] ?? "Role";
    const dimC = dimensions[2] ?? "Skill";
    const dimD = dimensions[3] ?? "Worker Type";
    const trendA = buildSeededSeries(`${entry.page}-${pageKpis[0]?.kpi ?? "trend-a"}-${filterSeedSuffix}`, timeLabels, 72, 18);
    const trendB = buildSeededSeries(`${entry.page}-${pageKpis[1]?.kpi ?? "trend-b"}-${filterSeedSuffix}`, timeLabels, 64, 20);
    const dimALabels = dimensionMembers(dimA);
    const dimBLabels = dimensionMembers(dimB);
    const dimCLabels = dimensionMembers(dimC);
    const dimDLabels = dimensionMembers(dimD);
    const dimASeries = buildSeededSeries(`${entry.page}-${dimA}-a-${filterSeedSuffix}`, dimALabels, 71, 20);
    const dimATarget = buildSeededSeries(`${entry.page}-${dimA}-b-${filterSeedSuffix}`, dimALabels, 66, 16);
    const dimBSeries = buildSeededSeries(`${entry.page}-${dimB}-a-${filterSeedSuffix}`, dimBLabels, 69, 22);
    const dimCSeries = buildSeededSeries(`${entry.page}-${dimC}-a-${filterSeedSuffix}`, dimCLabels, 74, 18);
    const dimDValues = buildSeededSeries(`${entry.page}-${dimD}-a-${filterSeedSuffix}`, dimDLabels, 58, 24);
    const tableColumns = dimensions.slice(0, 6);
    const tableRows = Array.from({ length: 5 }, (_, idx) => ({
      cols: tableColumns.map((dimension) => {
        const selectedValue = analyticsDashboardFilters[dimension];
        if (selectedValue && selectedValue !== "All") {
          return selectedValue;
        }
        return dimensionMembers(dimension)[idx % dimensionMembers(dimension).length] ?? `${dimension} ${idx + 1}`;
      }),
      metricA: `${buildSeededSeries(`${entry.page}-table-a-${idx}-${filterSeedSuffix}`, ["x"], 72, 26)[0]}%`,
      metricB: `${buildSeededSeries(`${entry.page}-table-b-${idx}-${filterSeedSuffix}`, ["x"], 61, 18)[0]}%`,
    }));
    const chartKinds = getDashboardChartKinds(entry);
    const chartConfigs = [
      {
        title: `${pageKpis[0]?.kpi ?? entry.kpisCovered[0]} vs ${pageKpis[1]?.kpi ?? entry.kpisCovered[1] ?? entry.kpisCovered[0]} by ${timeLabels[0]?.startsWith("W") ? "Week" : "Month"}`,
        type: chartKinds[0],
        labels: timeLabels,
        primary: trendA,
        secondary: trendB,
        dimension: timeLabels[0]?.startsWith("W") ? "Week" : "Month",
      },
      {
        title: `${pageKpis[2]?.kpi ?? pageKpis[0]?.kpi ?? entry.kpisCovered[0]} by ${dimA}`,
        type: chartKinds[1],
        labels: dimALabels,
        primary: dimASeries,
        secondary: dimATarget,
        dimension: dimA,
      },
      {
        title: `${pageKpis[1]?.kpi ?? pageKpis[0]?.kpi ?? entry.kpisCovered[0]} by ${dimB}`,
        type: chartKinds[2],
        labels: dimBLabels,
        primary: dimBSeries,
        secondary: dimASeries,
        dimension: dimB,
      },
      {
        title: `${pageKpis[3]?.kpi ?? pageKpis[0]?.kpi ?? entry.kpisCovered[0]} by ${dimC}`,
        type: chartKinds[3],
        labels: dimCLabels,
        primary: dimCSeries,
        secondary: dimBSeries,
        dimension: dimC,
      },
      {
        title: `${pageKpis[0]?.kpi ?? entry.kpisCovered[0]} by ${dimD}`,
        type: chartKinds[4],
        labels: dimDLabels,
        primary: dimDValues,
        secondary: dimCSeries,
        dimension: dimD,
      },
    ];
    const renderChartDrilldownPage = (chartIndex: number): string => {
      const config = chartConfigs[chartIndex] ?? chartConfigs[0];
      const drilldownStateKey = `${entry.key}:${chartIndex}`;
      const activeDrilldownFilters = analyticsDrilldownFilters[drilldownStateKey] ?? {};
      const selectedFilterEntries = filterDimensions
        .map((dimension) => ({ dimension, value: analyticsDashboardFilters[dimension] ?? "All" }))
        .filter((item) => item.value !== "All");
      const businessUnits = ["CSS", "Consulting", "Customer Success", "Delivery", "Platform"];
      const organisations = ["Cloud", "Data", "ERP", "Apps", "Industry"];
      const owners = ["Resource Mgmt", "Delivery", "Finance", "Talent", "Operations"];
      const planningMethods = ["Forecast driven", "Manual review", "Auto balanced", "Exception based"];
      const ruleGroups = ["Core allocation", "Specialist pool", "Regional reserve", "Bid coverage"];
      const scheduleGroups = ["Near-term", "Rolling 4 weeks", "Quarter plan", "Backlog"];
      const chartSeed = buildDashboardSeed(`${entry.page}-${config.title}-${filterSeedSuffix}`);
      const mockRows = Array.from({ length: Math.max(18, config.labels.length * 3) }, (_, idx) => {
        const label = config.labels[idx % config.labels.length] ?? `${config.dimension} ${idx + 1}`;
        const actual = config.primary[idx % config.primary.length] ?? 0;
        const target = config.secondary[idx % config.secondary.length] ?? 0;
        const variance = actual - target;
        const segment = selectedFilterEntries[0]?.value ?? label;
        const recordNumber = 10000 + ((chartSeed + idx * 37) % 89000);
        return {
          bu: businessUnits[(chartSeed + idx) % businessUnits.length],
          organisation: selectedFilterEntries.find((item) => item.dimension === "Org")?.value ?? organisations[(chartSeed + idx * 2) % organisations.length],
          segment,
          label,
          code: `${entry.key.slice(0, 3).toUpperCase()}-${String(recordNumber).padStart(5, "0")}`,
          description: `${entry.page} ${config.dimension.toLowerCase()} detail for ${label}`,
          actual,
          target,
          variance,
          status: variance >= 8 ? "Above target" : variance <= -8 ? "Below target" : "On watch",
          capacityEnabled: (chartSeed + idx) % 4 === 0 ? "No" : "Yes",
          buildInPlan: (chartSeed + idx * 3) % 5 === 0 ? "No" : "Yes",
          doNotRelease: variance <= -12 ? "Yes" : "No",
          planningMethod: planningMethods[(chartSeed + idx) % planningMethods.length],
          controlled: (chartSeed + idx) % 2 === 0 ? "Skill" : "Lot",
          ruleGroup: ruleGroups[(chartSeed + idx * 2) % ruleGroups.length],
          planningCode: ["STR", "MRP", "CAP", "EXC"][(chartSeed + idx) % 4],
          scheduleGroup: scheduleGroups[(chartSeed + idx) % scheduleGroups.length],
          deployable: variance <= -15 ? "Hold" : "Deployable",
          version: `WD-${1 + ((chartSeed + idx) % 4)}.${(chartSeed + idx) % 10}`,
          availability: `${clamp(actual + ((idx % 5) - 2) * 3, 0, 100)}%`,
          owner: owners[idx % owners.length],
          recordId: `RID-${recordNumber}`,
        };
      });
      type DrilldownFilterKey = "bu" | "organisation" | "label" | "status" | "owner" | "planningMethod";
      const uniqueValues = (values: string[]): string[] => Array.from(new Set(values)).filter(Boolean);
      const getDrilldownRowValue = (row: (typeof mockRows)[number], key: DrilldownFilterKey): string => {
        if (key === "bu") {
          return row.bu;
        }
        if (key === "organisation") {
          return row.organisation;
        }
        if (key === "label") {
          return row.label;
        }
        if (key === "status") {
          return row.status;
        }
        if (key === "owner") {
          return row.owner;
        }
        return row.planningMethod;
      };
      const filterDefinitions: { key: DrilldownFilterKey; label: string; values: string[] }[] = [
        { key: "label", label: config.dimension, values: uniqueValues(mockRows.map((row) => row.label)) },
        { key: "status", label: "Status", values: uniqueValues(mockRows.map((row) => row.status)) },
        { key: "owner", label: "Owner", values: uniqueValues(mockRows.map((row) => row.owner)) },
        { key: "bu", label: "BU", values: uniqueValues(mockRows.map((row) => row.bu)) },
        { key: "organisation", label: "Organisation", values: uniqueValues(mockRows.map((row) => row.organisation)) },
        { key: "planningMethod", label: "Planning Method", values: uniqueValues(mockRows.map((row) => row.planningMethod)) },
      ];
      const filteredRows = mockRows.filter((row) =>
        filterDefinitions.every((definition) => {
          const selected = activeDrilldownFilters[definition.key] ?? "All";
          return selected === "All" || getDrilldownRowValue(row, definition.key) === selected;
        }),
      );
      return `
        <section class="analytics-drilldown-page">
          <button type="button" class="subnav-btn analytics-drilldown-back" data-chart-drilldown-back>${labelWithIcon("Back to dashboard page", "back", true)}</button>
          <section class="table-block analytics-drilldown-hero">
            <div>
              <p class="analytics-home-eyebrow">Chart Drilldown</p>
              <h3>${config.title}</h3>
            </div>
          </section>
          <section class="table-block analytics-drilldown-filter-panel">
            <div class="analytics-drilldown-filter-head">
              <h3>Filters</h3>
              <span>${filteredRows.length} of ${mockRows.length} mock records</span>
            </div>
            <div class="analytics-drilldown-filter-bar" aria-label="Applied drilldown filters">
              ${filterDefinitions
                .map((definition) => {
                  const selected = activeDrilldownFilters[definition.key] ?? "All";
                  return `
                    <label class="analytics-drilldown-filter-chip">
                      <span>${escapeInlineHtml(definition.label)} (${definition.values.length})</span>
                      <select data-analytics-drilldown-filter="${definition.key}">
                        <option value="All" ${selected === "All" ? "selected" : ""}>All</option>
                        ${definition.values
                          .map(
                            (value) =>
                              `<option value="${escapeInlineHtml(value)}" ${selected === value ? "selected" : ""}>${escapeInlineHtml(value)}</option>`,
                          )
                          .join("")}
                      </select>
                    </label>
                  `;
                })
                .join("")}
              <button type="button" class="analytics-drilldown-filter-clear" data-analytics-drilldown-clear>Clear</button>
            </div>
          </section>
          <section class="table-block analytics-drilldown-table-block">
            <div class="analytics-drilldown-table-head">
              <div>
                <h3>Drilldown Detail</h3>
                <p>Mock record-level data shaped around ${escapeInlineHtml(config.title)}.</p>
              </div>
              <span>Actual, target, and variance are generated from the selected chart series.</span>
            </div>
            <div class="table-wrap analytics-drilldown-table-wrap">
              <table class="mini-table analytics-drilldown-table">
                <thead>
                  <tr>
                    <th>BU</th>
                    <th>Organisation</th>
                    <th>${escapeInlineHtml(config.dimension)}</th>
                    <th>Resource / Item Code</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Capacity Enabled</th>
                    <th>Build in Plan</th>
                    <th>Do Not Release</th>
                    <th>Planning Method</th>
                    <th>Lot / Skill Controlled</th>
                    <th>Rule Group</th>
                    <th>Planning Code</th>
                    <th>Schedule Group</th>
                    <th>Deployable</th>
                    <th>Version</th>
                    <th>Availability</th>
                    <th>Owner</th>
                    <th>Actual</th>
                    <th>Target</th>
                    <th>Variance</th>
                    <th>Record Id</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    filteredRows.length > 0
                      ? filteredRows
                    .map(
                      (row) => `
                    <tr>
                      <td>${escapeInlineHtml(row.bu)}</td>
                      <td>${escapeInlineHtml(row.organisation)}</td>
                      <td>${escapeInlineHtml(row.label)}</td>
                      <td>${escapeInlineHtml(row.code)}</td>
                      <td>${escapeInlineHtml(row.description)}</td>
                      <td><span class="analytics-drilldown-status ${row.status === "Above target" ? "is-good" : row.status === "Below target" ? "is-risk" : "is-watch"}">${row.status}</span></td>
                      <td>${row.capacityEnabled}</td>
                      <td>${row.buildInPlan}</td>
                      <td>${row.doNotRelease}</td>
                      <td>${escapeInlineHtml(row.planningMethod)}</td>
                      <td>${row.controlled}</td>
                      <td>${escapeInlineHtml(row.ruleGroup)}</td>
                      <td>${row.planningCode}</td>
                      <td>${escapeInlineHtml(row.scheduleGroup)}</td>
                      <td>${row.deployable}</td>
                      <td>${row.version}</td>
                      <td>${row.availability}</td>
                      <td>${row.owner}</td>
                      <td>${row.actual}%</td>
                      <td>${row.target}%</td>
                      <td>${row.variance >= 0 ? "+" : ""}${row.variance} pts</td>
                      <td>${row.recordId}</td>
                    </tr>
                  `,
                    )
                          .join("")
                      : `<tr><td colspan="22" class="analytics-drilldown-empty">No records match the selected filters.</td></tr>`
                  }
                </tbody>
              </table>
            </div>
          </section>
        </section>
      `;
    };
    if (analyticsChartDrilldown?.pageKey === entry.key) {
      return renderChartDrilldownPage(analyticsChartDrilldown.chartIndex);
    }
    return `
      <section class="analytics-page-shell">
        <section class="table-block analytics-page-overview">
          <div class="analytics-home-head">
            <div>
              <p class="analytics-home-eyebrow">Dashboard Page</p>
              <h3>${entry.page}</h3>
            </div>
          </div>
          <div class="analytics-dashboard-filters">
            ${filterDimensions
              .map(
                (dimension) => `
              <label>
                <span>${dimension}</span>
                <select data-analytics-dashboard-filter="${dimension}">
                  <option value="All" ${(analyticsDashboardFilters[dimension] ?? "All") === "All" ? "selected" : ""}>All</option>
                  ${dimensionMembers(dimension)
                    .map(
                      (member) =>
                        `<option value="${member}" ${(analyticsDashboardFilters[dimension] ?? "All") === member ? "selected" : ""}>${member}</option>`,
                    )
                    .join("")}
                </select>
              </label>
            `,
              )
              .join("")}
          </div>
          <div class="kpi-row">
            ${pageKpis
              .map(
                (item) => `
              <article class="kpi-tile">
                <span>${item.kpi}</span>
                <strong>${resolveKpiTileValue(item.kpi, item.mappedRows, item.dashboards, item.personaCount)}</strong>
              </article>
            `,
              )
              .join("")}
          </div>
        </section>

        <div class="viz-grid analytics-dashboard-tile-grid">
          <article class="viz-panel">
            <h3>${chartConfigs[0].title}</h3>
            ${renderDashboardChart(chartConfigs[0].type, chartConfigs[0].labels, chartConfigs[0].primary, chartConfigs[0].secondary, `${entry.key}:0`, chartConfigs[0].title)}
          </article>
          <article class="viz-panel">
            <h3>${chartConfigs[1].title}</h3>
            ${renderDashboardChart(chartConfigs[1].type, chartConfigs[1].labels, chartConfigs[1].primary, chartConfigs[1].secondary, `${entry.key}:1`, chartConfigs[1].title)}
          </article>
          <article class="viz-panel">
            <h3>${chartConfigs[2].title}</h3>
            ${renderDashboardChart(chartConfigs[2].type, chartConfigs[2].labels, chartConfigs[2].primary, chartConfigs[2].secondary, `${entry.key}:2`, chartConfigs[2].title)}
          </article>
          <article class="viz-panel">
            <h3>${chartConfigs[3].title}</h3>
            ${renderDashboardChart(chartConfigs[3].type, chartConfigs[3].labels, chartConfigs[3].primary, chartConfigs[3].secondary, `${entry.key}:3`, chartConfigs[3].title)}
          </article>
          <article class="viz-panel">
            <h3>${chartConfigs[4].title}</h3>
            ${renderDashboardChart(chartConfigs[4].type, chartConfigs[4].labels, chartConfigs[4].primary, chartConfigs[4].secondary, `${entry.key}:4`, chartConfigs[4].title)}
          </article>
          <article class="viz-panel">
            <h3>${entry.primaryGrain} Detail</h3>
            <div class="table-wrap">
              <table class="mini-table">
                <thead>
                  <tr>
                    ${tableColumns.map((column) => `<th>${column}</th>`).join("")}
                    <th>${pageKpis[0]?.kpi ?? entry.kpisCovered[0]}</th>
                    <th>${pageKpis[1]?.kpi ?? entry.kpisCovered[1] ?? entry.kpisCovered[0]}</th>
                  </tr>
                </thead>
                <tbody>
                  ${tableRows
                    .map(
                      (row) => `
                    <tr>
                      ${row.cols.map((value) => `<td>${value}</td>`).join("")}
                      <td>${row.metricA}</td>
                      <td>${row.metricB}</td>
                    </tr>
                  `,
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </article>
        </div>
      </section>
    `;
  };
  const dashboardVisualSummaryBlock = `
    <section class="analytics-triptych">
      <article class="story-card">
        <h3>${card1Title}</h3>
        <p class="metric">${card1Metric}</p>
        <div class="story-chart-grid">
          <div class="mini-panel lavender">
            <h4>Top Dashboard Tiers</h4>
            <div class="mini-col-bars">
              ${breakdownByDashboard
                .slice(0, 4)
                .map(
                  (item) => `
                <button class="mini-col" data-dash-filter="${item.label}" data-impact="${item.count}" type="button">
                  <i style="height:${Math.max((item.count / maxDashCount) * 100, 12)}%"></i>
                  <span>${item.label.replace(" - ", " ")}</span>
                </button>
              `,
                )
                .join("")}
            </div>
          </div>
          <div class="mini-panel lavender">
            <h4>Ownership Distribution</h4>
            <div class="donut-ring" style="--p:${crossFunctionalRatio};"></div>
            <p class="mini-note">${crossFunctionalRatio}% cross-functional ownership</p>
          </div>
        </div>
      </article>

      <article class="story-card">
        <h3>${card2Title}</h3>
        <p class="metric">${card2Metric}</p>
        <div class="mini-panel lavender">
          <h4>Quality Buckets</h4>
          <div class="bucket-bars">
            <div><span>0-20</span><i style="width:${Math.max((bucketLow / bucketMax) * 100, 8)}%"></i><b>${bucketLow}</b></div>
            <div><span>21-50</span><i style="width:${Math.max((bucketMid / bucketMax) * 100, 8)}%"></i><b>${bucketMid}</b></div>
            <div><span>>50</span><i style="width:${Math.max((bucketHigh / bucketMax) * 100, 8)}%"></i><b>${bucketHigh}</b></div>
          </div>
          <table class="mini-table">
            <thead><tr><th>KPI</th><th>Dashboard</th><th>Quality</th><th>Priority</th></tr></thead>
            <tbody>
              ${miniTableRows.map((row) => `<tr><td>${row.kpi}</td><td>${row.dashboard}</td><td>${row.qualityScore}%</td><td>${row.priority}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </article>

      <article class="story-card">
        <h3>${card3Title}</h3>
        <p class="metric">${card3Metric}</p>
        <div class="mini-panel lavender">
          <h4>Source Reliability</h4>
          <div class="source-list compact">
            ${sourceRows
              .slice(0, 5)
              .map(
                (item) => `
              <button type="button" class="source-row ${selectedSource === item.source ? "active" : ""}" data-source="${item.source}">
                <span>${item.source}</span>
                <div class="source-inline-bar"><i style="width:${item.linkedPct}%"></i></div>
                <b>${item.linkedRows}</b>
              </button>
            `,
              )
              .join("")}
          </div>
          <p class="mini-note">Focused source: <strong>${sourceFocus?.source ?? "-"}</strong></p>
          <h4>Detail Decile Distribution</h4>
          <div class="decile-chart">
            ${decile
              .map(
                (value, idx) => `
              <div class="decile-col">
                <i style="height:${Math.max((value / decileMax) * 100, 8)}%"></i>
                <span>${idx + 1}</span>
              </div>
            `,
              )
              .join("")}
          </div>
        </div>
      </article>
    </section>
  `;
  void dashboardOptions;
  void kpiSpotlights;
  void subjectKpis;
  void analyticsKpiQuery;
  void analyticsSortMode;
  void analyticsChartMode;
  void displayCatalog;
  void kpiCatalogCards;
  void useCaseStoryHeadline;
  void calcDrivenShare;
  void transformationCount;
  void businessRuleCount;
  void linkedSources;
  void topStoryRows;
  void forecastPeakDemand;
  void forecastWorstGap;
  void forecastBestCoverage;
  void isForecastDrivenFamily;
  void pythonAnalyticsBlock;
  void useCaseInsightBlock;
  void capacityStorylineBlock;
  void dashboardVisualSummaryBlock;
  const landingPageContent =
    catalogPages.length > 0
      ? `
    <section class="analytics-home-shell">
      <section class="table-block analytics-landing-table-block">
        <h3>${mappedUseCaseTitle} Dashboard Catalog</h3>
        <div class="table-wrap analytics-landing-table-wrap">
          <table class="analytics-landing-table">
            <thead>
              <tr>
                <th>Dashboard Page</th>
                <th>Description</th>
                <th>Questions Answered</th>
                <th>KPIs</th>
              </tr>
            </thead>
            <tbody>
              ${catalogPages
                .map(
                  (entry) => `
                <tr>
                  <td>
                    <button type="button" class="analytics-page-link" data-analytics-page="${entry.key}">${entry.page}</button>
                    <div class="analytics-table-meta">${entry.subjectArea}</div>
                  </td>
                  <td>${entry.notes || entry.primaryGrain}</td>
                  <td>
                    <div class="analytics-table-list">
                      ${entry.answeredQuestions.map((question) => `<span>${question}</span>`).join("")}
                    </div>
                  </td>
                  <td>
                    <div class="analytics-table-list">
                      ${entry.kpisCovered.map((kpi) => `<span>${kpi}</span>`).join("")}
                    </div>
                  </td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  `
      : `
    <section class="panel-card">
      <h3>${mappedUseCaseTitle}</h3>
      <p>No workbook-driven report catalog rows were found for this subject area yet.</p>
    </section>
  `;
  const activePageContent = activeCatalogPage
    ? `
    ${renderWorkbookDashboardPage(activeCatalogPage)}
  `
    : "";

  return `
    <section class="analytics-shell analytics-shell-v2">
      ${
        activeCatalogPage
          ? `
        <div class="analytics-page-tabs">
          <button type="button" class="subnav-btn" data-analytics-home>${labelWithIcon("Landing Page", "dashboard")}</button>
          ${catalogPages
            .slice(0, 6)
            .map(
              (entry) => `<button type="button" class="subnav-btn ${analyticsCatalogPage === entry.key ? "active" : ""}" data-analytics-page="${entry.key}">${labelWithIcon(entry.page, "analytics")}</button>`,
            )
            .join("")}
        </div>
      `
          : ""
      }
      ${activeCatalogPage ? activePageContent : landingPageContent}
    </section>
  `;
};

type AgenticIdea = {
  title: string;
  objective: string;
  trigger: string;
  outputs: string;
  linkedKpis: string[];
  value: string;
};

const buildAgenticIdeas = (
  useCaseKey: CanonicalUseCase,
  filteredRows: PersonaMappingRow[],
): AgenticIdea[] => {
  const normalizedUseCaseKey = useCaseKey.toLowerCase();
  const hasKpi = (keyword: string): string[] =>
    filteredRows
      .filter((row) => row.kpi.toLowerCase().includes(keyword.toLowerCase()))
      .slice(0, 3)
      .map((row) => row.kpi);

  if (normalizedUseCaseKey.includes("capacity-supply")) {
    return [
      {
        title: "Supply Shock Early Warning Agent",
        objective: "Detect incoming supply shortfall 2-4 weeks early and auto-prioritize mitigation actions.",
        trigger: "Runs daily when attrition, bench, hiring pipeline or confirmed schedule shifts beyond threshold.",
        outputs: "Ranked shortage hotspots by skill/region, with proposed actions (internal redeploy, hiring, subcontractor mix).",
        linkedKpis: unique([...hasKpi("Supply"), ...hasKpi("Attrition"), ...hasKpi("Availability"), ...hasKpi("Bench")]).slice(0, 5),
        value: "Reduces delivery risk and improves staffing response time.",
      },
      {
        title: "Bench-to-Demand Redeployment Copilot",
        objective: "Convert bench capacity into billable assignments faster.",
        trigger: "Runs when bench or under-allocation crosses weekly target.",
        outputs: "Candidate-level match list by skill adjacency, region and project urgency, with confidence score.",
        linkedKpis: unique([...hasKpi("Bench"), ...hasKpi("Cross Skill"), ...hasKpi("Skill"), ...hasKpi("Utilisation")]).slice(0, 5),
        value: "Improves utilization and lowers idle capacity cost.",
      },
      {
        title: "Hiring Pipeline Quality Agent",
        objective: "Improve predictability of hiring conversion and joining timelines.",
        trigger: "Runs on requisition updates and pre-joining attrition signals.",
        outputs: "Expected close-date drift, risk flags, and revised hiring contribution to supply forecast.",
        linkedKpis: unique([...hasKpi("Hiring"), ...hasKpi("Time to Hire"), ...hasKpi("Pre Joining"), ...hasKpi("Supply Forecast")]).slice(0, 5),
        value: "Improves forecast accuracy and avoids reactive backfills.",
      },
      {
        title: "Capacity Data Quality Guardrail Agent",
        objective: "Continuously enforce data completeness and governance in operational capacity datasets.",
        trigger: "Runs every refresh cycle across allocations, skills and hierarchy tables.",
        outputs: "DQ exceptions, ownership routing, and escalation packets for unresolved issues.",
        linkedKpis: unique([...hasKpi("Data Quality"), ...hasKpi("Missing Time"), ...hasKpi("Forecast vs Actual")]).slice(0, 5),
        value: "Raises decision confidence and reduces manual reconciliation effort.",
      },
    ];
  }

  return [
    {
      title: "Pipeline-to-Demand Conversion Agent",
      objective: "Convert opportunity pipeline into probability-weighted demand with transparent assumptions.",
      trigger: "Runs on stage movement, booking changes and backlog updates.",
      outputs: "Updated FTE demand curve by skill/level/region with confidence and variance bands.",
      linkedKpis: unique([...hasKpi("Pipeline"), ...hasKpi("Demand"), ...hasKpi("Book-to-Bill")]).slice(0, 5),
      value: "Improves planning accuracy and reduces downstream fulfillment surprises.",
    },
    {
      title: "Role-to-Skill Decomposition Agent",
      objective: "Translate commercial opportunity roles into delivery skill taxonomy at scale.",
      trigger: "Runs when opportunities cross planning threshold and role plans are updated.",
      outputs: "Decomposed demand by skill family, level and region with mapping-confidence score.",
      linkedKpis: unique([...hasKpi("Role-to-Skill"), ...hasKpi("Demand by Skill"), ...hasKpi("Planning Completeness")]).slice(0, 5),
      value: "Enables actionable staffing plans earlier in the sales cycle.",
    },
    {
      title: "Revenue-at-Risk Intervention Agent",
      objective: "Identify unresourced demand and propose targeted interventions to protect revenue.",
      trigger: "Runs daily for high-value opportunities and near-term start dates.",
      outputs: "Risk-ranked opportunities with recommended fulfill-via options and expected impact.",
      linkedKpis: unique([...hasKpi("Revenue at Risk"), ...hasKpi("Demand vs Capacity"), ...hasKpi("Forecast Accuracy")]).slice(0, 5),
      value: "Protects booked revenue and improves execution reliability.",
    },
    {
      title: "Forecast Drift Monitoring Agent",
      objective: "Detect where forecast assumptions are diverging from realized outcomes.",
      trigger: "Runs weekly comparing latest forecast, bookings, and actual start/ramp behavior.",
      outputs: "Drift alerts by region/LOB/stage with causal drivers and corrective actions.",
      linkedKpis: unique([...hasKpi("Demand Forecast Accuracy"), ...hasKpi("Demand Timing Variance"), ...hasKpi("Backlog Completeness")]).slice(0, 5),
      value: "Prevents repeated forecast errors and improves planning governance.",
    },
  ];
};

const capacitySupplyProcessSteps = [
  {
    title: "Ingest Open Role from PSRS",
    action:
      "Capture role requirement from PSRS with role, skills, location, language, clearance, start date, and schedule details.",
    checks: ["Validate mandatory fields", "Normalize role/skill taxonomy", "Map to harmonized skills dictionary"],
    outputs: "Standardized open-role requirement packet",
  },
  {
    title: "Build Candidate Universe",
    action:
      "Assemble candidates from supply pool using availability windows, assignment constraints, profile completeness, and delivery history.",
    checks: ["Exclude hard-unavailable profiles", "Flag near-release resources", "Capture profile signal quality"],
    outputs: "Candidate universe with profile enrichment",
  },
  {
    title: "Score Candidate-to-Role Fit",
    action:
      "Score fit using weighted dimensions: skill match, role match, location, language, clearance, availability, delivery context, and CV/profile signals.",
    checks: ["Separate fit mismatch vs timing mismatch", "Apply policy thresholds", "Explain score contribution per dimension"],
    outputs: "Ranked shortlist with explainable fit score",
  },
  {
    title: "Proposal / Nomination Workflow",
    action:
      "Send recommended shortlist to Resource Management and Delivery for proposal/nomination decisions with rationale and confidence.",
    checks: ["Approve/reject/review loop", "Capture rejection reasons", "Track SLA and aging on open roles"],
    outputs: "Decision-ready nomination slate",
  },
] as const;

const actionAgentProcessSteps = [
  {
    title: "Monitor shortage / surplus signals",
    action:
      "Read shortage and surplus hotspots by region, skill, and horizon using the same supply-vs-demand benchmark logic used in reporting.",
    checks: ["Refresh hotspot snapshot", "Separate shortage from surplus", "Carry forward severity from coverage variance"],
    outputs: "Ranked signal list with current gap and coverage view",
  },
  {
    title: "Compare against target thresholds",
    action:
      "Check each hotspot against the agreed coverage floor and action-trigger gap so only governed signals progress to intervention.",
    checks: ["Apply approved benchmark threshold", "Parameterize trigger by threshold profile", "Ignore healthy variance below trigger"],
    outputs: "Triggered signal set with threshold rationale",
  },
  {
    title: "Apply approved action hierarchy",
    action:
      "Sequence the response path in priority order: redeploy, cross-skill, subcontract, then hire, using the same intervention ladder each cycle.",
    checks: ["Respect action hierarchy", "Account for speed-to-fill", "Keep explanation tied to benchmark variance"],
    outputs: "Ranked interventions with expected recovery and lead time",
  },
  {
    title: "Build intervention queue",
    action:
      "Package the best actions into an execution-ready queue with owner, confidence, and expected FTE impact.",
    checks: ["Deduplicate overlapping actions", "Limit to realistic recovery", "Surface owner by action type"],
    outputs: "Action pack for resource management and delivery review",
  },
  {
    title: "Route and track follow-through",
    action:
      "Send the queue to owners, track whether actions are accepted, and keep the signal under watch until the gap returns to target.",
    checks: ["Track queued actions", "Monitor recovery after intervention", "Escalate unresolved signals"],
    outputs: "Governed action log with open vs queued interventions",
  },
] as const;

const actionHierarchy = [
  {
    key: "redeploy",
    shortageLabel: "Redeploy adjacent bench",
    surplusLabel: "Redeploy surplus capacity",
    owner: "Resource Mgmt",
    leadTimeDays: 7,
    shortageShare: 0.4,
    surplusShare: 0.46,
    confidenceBase: 84,
  },
  {
    key: "cross-skill",
    shortageLabel: "Cross-skill bridge cohort",
    surplusLabel: "Cross-skill surplus bench",
    owner: "Practice Managers",
    leadTimeDays: 16,
    shortageShare: 0.26,
    surplusShare: 0.24,
    confidenceBase: 73,
  },
  {
    key: "subcontract",
    shortageLabel: "Subcontract targeted cover",
    surplusLabel: "Reduce subcontractor cover",
    owner: "Regional Leaders",
    leadTimeDays: 11,
    shortageShare: 0.18,
    surplusShare: 0.14,
    confidenceBase: 67,
  },
  {
    key: "hire",
    shortageLabel: "Open targeted hiring",
    surplusLabel: "Hold future hiring",
    owner: "Talent Acquisition",
    leadTimeDays: 32,
    shortageShare: 0.31,
    surplusShare: 0.16,
    confidenceBase: 62,
  },
] as const;

const clampNumber = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
const hotspotDirection = (gapFte: number): "shortage" | "surplus" => (gapFte >= 0 ? "shortage" : "surplus");
const formatGapSummary = (hotspot: MockCapacityHotspot): string =>
  hotspot.gapFte >= 0 ? `${hotspot.gapFte} FTE shortage` : `${Math.abs(hotspot.gapFte)} FTE surplus`;

const buildActionAgentRecommendations = (
  hotspot: MockCapacityHotspot,
  profile: ThresholdProfile,
  queuedActions: Record<string, AgentWorkflowActionStatus>,
) => {
  const direction = hotspotDirection(hotspot.gapFte);
  const severityPenalty = hotspot.severity === "critical" ? 6 : hotspot.severity === "watch" ? 2 : -2;
  const profileShift = profile.key === "aggressive" ? -4 : profile.key === "conservative" ? 4 : 0;
  const gapMagnitude = Math.abs(hotspot.gapFte);

  return actionHierarchy.map((action) => {
    const queueKey = `${hotspot.id}:${action.key}`;
    const share = direction === "shortage" ? action.shortageShare : action.surplusShare;
    const expectedRecovery = Math.max(2, Math.round(gapMagnitude * share * profile.speedBias));
    const leadTimeDays = Math.max(4, Math.round(action.leadTimeDays / profile.speedBias));
    const confidence = clampNumber(
      action.confidenceBase + profileShift - severityPenalty + (hotspot.coveragePct > hotspot.benchmarkPct ? 3 : 0),
      56,
      95,
    );

    return {
      key: queueKey,
      action: direction === "shortage" ? action.shortageLabel : action.surplusLabel,
      expectedRecovery,
      leadTimeDays,
      confidence,
      owner: action.owner,
      status: queuedActions[queueKey] ? "queued" : "recommended",
    };
  });
};

const resetActionAgentState = (): void => {
  actionAgentStep = 0;
  actionAgentHotspotId = mockCapacityHotspots[0]?.id ?? "hs-301";
  actionThresholdProfile = "balanced";
  actionAgentRan = false;
  actionAgentActions = {};
};

const updateAgentWorkflowState = (family: AgentWorkflowFamily, patch: Partial<AgentWorkflowState>): void => {
  agentWorkflowState = {
    ...agentWorkflowState,
    [family]: {
      ...agentWorkflowState[family],
      ...patch,
    },
  };
};

const resetAgentWorkflowState = (family: AgentWorkflowFamily): void => {
  updateAgentWorkflowState(family, createAgentWorkflowState(family));
};

const resetSupplementalAgentWorkflows = (): void => {
  agentWorkflowState = createAgentWorkflowStates();
};

const renderProcessKpiGrid = (items: ProcessKpi[], className = ""): string => `
  <div class="process-kpi-grid${className ? ` ${className}` : ""}">
    ${items.map((item) => `<article class="kpi-tile"><span>${item.label}</span><strong>${item.value}</strong></article>`).join("")}
  </div>
`;

const renderAgentWorkflowStepper = (family: AgentWorkflowFamily, steps: readonly AgentProcessStep[], activeStep: number): string => `
  <div class="process-stepper">
    ${steps
      .map(
        (step, idx) => `
      <button type="button" class="process-step ${idx === activeStep ? "active" : ""}" data-agent-workflow-step="${idx}" data-agent-family="${family}">
        <span>Step ${idx + 1}</span>
        <strong>${step.title}</strong>
      </button>
    `,
      )
      .join("")}
  </div>
`;

const renderAgentWorkflowStageCard = (family: AgentWorkflowFamily, steps: readonly AgentProcessStep[], activeStep: number): string => {
  const safeStep = Math.min(Math.max(activeStep, 0), steps.length - 1);
  const currentStep = steps[safeStep];
  return `
    <article class="process-stage-card">
      <h4>Step ${safeStep + 1}: ${currentStep.title}</h4>
      <p><strong>What happens:</strong> ${currentStep.action}</p>
      <p><strong>Controls / business rules:</strong></p>
      <ul>${currentStep.checks.map((item) => `<li>${item}</li>`).join("")}</ul>
      <p><strong>User output:</strong> ${currentStep.outputs}</p>
      <div class="process-nav-row">
        <button type="button" class="process-nav-btn" data-agent-workflow-nav="prev" data-agent-family="${family}" ${safeStep === 0 ? "disabled" : ""}>${labelWithIcon("Previous", "previous", true)}</button>
        <button type="button" class="process-nav-btn" data-agent-workflow-nav="next" data-agent-family="${family}" ${safeStep === steps.length - 1 ? "disabled" : ""}>${labelWithIcon("Next", "next", true)}</button>
      </div>
    </article>
  `;
};

const renderAgentWorkflowProcess = ({
  family,
  title,
  note,
  steps,
  activeStep,
  sandbox,
  resultsTitle,
  resultsNote,
  results,
  kpis,
}: {
  family: AgentWorkflowFamily;
  title: string;
  note: string;
  steps: readonly AgentProcessStep[];
  activeStep: number;
  sandbox: string;
  resultsTitle: string;
  resultsNote: string;
  results: string;
  kpis: ProcessKpi[];
}): string => `
  <section class="table-block process-block">
    <h3>${title}</h3>
    <p class="control-note">${note}</p>
    ${renderAgentWorkflowStepper(family, steps, activeStep)}
    ${renderAgentWorkflowStageCard(family, steps, activeStep)}
    <article class="process-stage-card">
      <h4>Process Sandbox (Mock Data)</h4>
      ${sandbox}
    </article>
    <article class="process-stage-card">
      <h4>${resultsTitle}</h4>
      <p>${resultsNote}</p>
      ${results}
    </article>
    ${renderProcessKpiGrid(kpis)}
  </section>
`;

const formatSignedMetric = (value: number, suffix: string): string => {
  const rounded = Math.round(value * 10) / 10;
  const formatted = Number.isInteger(rounded) ? `${Math.abs(rounded)}` : `${Math.abs(rounded).toFixed(1)}`;
  return `${rounded > 0 ? "+" : rounded < 0 ? "-" : ""}${formatted}${suffix}`;
};

const buildDeliveryMixRecommendations = (
  scenario: MockDeliveryMixScenario,
  profile: DeliveryMixStrategyProfile,
  acceptedActions: Record<string, AgentWorkflowActionStatus>,
) => {
  const variance = Math.abs(scenario.actualMixPct - scenario.forecastMixPct);
  const riskWeight = scenario.risk === "critical" ? 1.18 : scenario.risk === "watch" ? 1 : 0.88;

  return deliveryMixActionCatalog.map((action) => {
    const key = `${scenario.id}:${profile.key}:${action.key}`;
    const rebalanceMove = Math.max(2, Math.round(variance * action.moveShare * riskWeight));
    const utilizationDelta = action.utilizationDelta * profile.utilizationBias * (scenario.utilizationPct < 80 ? 1.1 : 0.95);
    const marginDelta = action.marginDelta * profile.marginBias * (scenario.marginPct < 24 ? 1.12 : 0.96);
    const growthDelta = action.growthDelta * profile.growthBias * (scenario.growthPlanPct >= scenario.forecastMixPct ? 1.08 : 0.94);

    return {
      key,
      action: action.label,
      rebalanceMove: `${rebalanceMove} pts`,
      utilizationDelta: formatSignedMetric(utilizationDelta, " pts"),
      marginDelta: formatSignedMetric(marginDelta, " pts"),
      growthPlanImpact: formatSignedMetric(growthDelta, " pts"),
      owner: action.owner,
      status: acceptedActions[key] ? "accepted" : "recommended",
    };
  });
};

const buildDemandDecompositionRows = (
  opportunity: MockDemandOpportunity,
  profile: DemandDecompositionProfile,
  queuedActions: Record<string, AgentWorkflowActionStatus>,
) => {
  const stageBoost = opportunity.stage === "Qualified" ? 5 : opportunity.stage === "Proposal" ? 2 : opportunity.stage === "Estimate" ? 0 : -2;
  const template = demandDecompositionTemplates[profile.key as keyof typeof demandDecompositionTemplates];

  return template.map((item, idx) => {
    const key = `${opportunity.id}:${profile.key}:${item.key}`;
    const fte = Math.max(2, Math.round(opportunity.totalFte * item.share));
    const confidence = clampNumber(opportunity.confidence + profile.confidenceBoost + stageBoost - idx * 2, 56, 92);
    return {
      key,
      role: item.role,
      skill: item.skill,
      level: item.level,
      domain: item.domain,
      fte,
      confidence,
      bridgeAction: item.bridgeAction,
      status: queuedActions[key] ? "queued" : "pending",
    };
  });
};

const buildHiringWhatIfRecommendations = (
  scenario: MockHiringWhatIfScenario,
  profile: HiringPlannerProfile,
  queuedActions: Record<string, AgentWorkflowActionStatus>,
) => {
  const policyMultiplier = (channelKey: (typeof hiringChannelCatalog)[number]["key"]): number => {
    if (scenario.policy === "contractor-limited" && channelKey === "contractor") {
      return 0.45;
    }
    if (scenario.policy === "fte-preferred" && channelKey === "fte") {
      return 1.22;
    }
    if (scenario.policy === "cross-border-review" && channelKey === "inter-company") {
      return 0.58;
    }
    return 1;
  };
  const profileBias = (channelKey: (typeof hiringChannelCatalog)[number]["key"]): number => {
    if (channelKey === "fte") {
      return profile.fteBias;
    }
    if (channelKey === "contractor") {
      return profile.contractorBias;
    }
    if (channelKey === "cross-skill") {
      return profile.crossSkillBias;
    }
    return profile.interCompanyBias;
  };
  const weightedChannels = hiringChannelCatalog.map((channel) => ({
    ...channel,
    weight: channel.baseShare * profileBias(channel.key) * policyMultiplier(channel.key),
  }));
  const totalWeight = Math.max(weightedChannels.reduce((sum, channel) => sum + channel.weight, 0), 0.01);
  let remainingGap = scenario.demandGapFte;
  let remainingBudget = Math.round(scenario.budgetK * profile.budgetMultiplier);

  return weightedChannels.map((channel, idx) => {
    const idealFte = Math.round((scenario.demandGapFte * channel.weight) / totalWeight);
    const budgetCap = Math.floor(remainingBudget / channel.costPerFteK);
    const recommendedFte = Math.max(0, Math.min(remainingGap, budgetCap, idx === weightedChannels.length - 1 ? remainingGap : idealFte));
    const costK = recommendedFte * channel.costPerFteK;
    remainingGap -= recommendedFte;
    remainingBudget -= costK;
    const leadTimeDays = Math.max(7, channel.baseLeadDays + scenario.approvalDays + profile.approvalBufferDays);
    const policyStatus =
      scenario.policy === "contractor-limited" && channel.key === "contractor"
        ? "Policy capped"
        : scenario.policy === "cross-border-review" && channel.key === "inter-company"
          ? "Review needed"
          : scenario.policy === "fte-preferred" && channel.key === "fte"
            ? "Preferred"
            : "Allowed";
    const confidence = clampNumber(
      Math.round(94 - channel.approvalRisk * 18 - Math.max(leadTimeDays - 30, 0) * 0.35 + (scenario.urgency === "critical" && leadTimeDays <= 24 ? 6 : 0)),
      52,
      92,
    );
    const key = `${scenario.id}:${profile.key}:${channel.key}`;
    return {
      key,
      channel: channel.channel,
      recommendedFte,
      costK,
      leadTimeDays,
      policyStatus,
      confidence,
      owner: channel.owner,
      status: queuedActions[key] ? "queued" : "recommended",
      residualAfter: remainingGap,
    };
  });
};

const buildSkillBridgeRecommendations = (
  scenario: MockSkillBridgeScenario,
  profile: SkillBridgeProfile,
  queuedActions: Record<string, AgentWorkflowActionStatus>,
) => {
  return mockSkillBridgeResources
    .map((resource) => {
      const hasDirectAdjacency = resource.adjacentSkills.includes(scenario.targetSkill);
      const sameRegion = resource.region === scenario.region;
      const sameLevel = resource.level === scenario.level;
      const underUtilizedScore = resource.utilizationPct <= 50 ? 18 : resource.utilizationPct <= 65 ? 10 : 4;
      const benchScore = Math.min(18, Math.round(resource.benchDays / 2));
      const adjacencyScore = (hasDirectAdjacency ? 30 : 12) * profile.adjacencyBias;
      const proficiencyScore = Math.max(0, resource.proficiency - scenario.minProficiency + 16) * profile.proficiencyBias;
      const agilityScore = Math.round((resource.learningAgility - 60) * 0.55);
      const regionScore = sameRegion ? 10 : 4;
      const levelScore = sameLevel ? 8 : 3;
      const speedScore = Math.max(0, 18 - resource.releaseDays) * profile.speedBias;
      const fitScore = clampNumber(Math.round(adjacencyScore + proficiencyScore + agilityScore + underUtilizedScore + benchScore + regionScore + levelScore + speedScore), 42, 96);
      const trainingDays = Math.max(
        8,
        Math.round((hasDirectAdjacency ? 18 : 32) - (resource.learningAgility - 70) * 0.35 + Math.max(scenario.minProficiency - resource.proficiency, 0) * 0.8),
      );
      const readinessDays = Math.max(resource.releaseDays, trainingDays);
      const bridgeFte = fitScore >= 78 ? 1 : fitScore >= 68 ? 0.75 : 0.5;
      const key = `${scenario.id}:${profile.key}:${resource.id}`;
      return {
        key,
        name: resource.name,
        currentSkill: resource.currentSkill,
        targetSkill: scenario.targetSkill,
        adjacency: hasDirectAdjacency ? "Direct adjacent" : "Partial adjacent",
        region: resource.region,
        utilizationPct: resource.utilizationPct,
        proficiency: resource.proficiency,
        readinessDays,
        bridgeFte,
        fitScore,
        owner: fitScore >= 78 ? "Practice Managers" : "Learning + RM",
        status: queuedActions[key] ? "queued" : "recommended",
      };
    })
    .filter((item) => item.fitScore >= 58)
    .sort((a, b) => b.fitScore - a.fitScore || a.readinessDays - b.readinessDays)
    .slice(0, Math.max(4, scenario.gapFte));
};

const renderAgenticTab = (
  useCaseKey: CanonicalUseCase,
  useCaseFamily: string,
  filteredRows: PersonaMappingRow[],
  useCase: UseCaseRow | undefined,
  persona: Persona,
): string => {
  const executiveView = isExecutiveView(persona);
  const topRows = filteredRows.slice(0, executiveView ? 6 : 14);
  const ideas = buildAgenticIdeas(useCaseKey, filteredRows);
  const personaLabel = getPersonaLabel(persona);
  const pythonAgenticUseCases = pythonIntegration.getPersonaUseCases(personaLabel, useCaseFamily);
  const isCapacitySupply = useCaseFamily === "capacity-supply" || useCaseKey.toLowerCase().includes("capacity-supply");
  const pythonAgenticBlock = pythonAgenticUseCases.length
    ? `
      <section class="table-block">
        <h3>Integrated Python Usecases (${personaLabel})</h3>
        <div class="agent-idea-grid">
          ${pythonAgenticUseCases
            .slice(0, executiveView ? 2 : pythonAgenticUseCases.length)
            .map(
              (item) => `
            <article class="agent-idea-card">
              <h4>${item.name}</h4>
              <p><strong>Category:</strong> ${item.category}</p>
              <p><strong>Objective:</strong> ${item.objective}</p>
              <p><strong>Inputs:</strong> ${item.inputs.join(", ")}</p>
              <p><strong>Outcome:</strong> ${item.sampleOutcome}</p>
            </article>
          `,
            )
            .join("")}
        </div>
      </section>
    `
    : "";

  if (useCaseFamily === "supply-vs-demand") {
    const workflowState = agentWorkflowState["supply-vs-demand"];
    const selectedHotspot = mockCapacityHotspots.find((item) => item.id === workflowState.scenarioId) ?? mockCapacityHotspots[0];
    if (workflowState.scenarioId !== selectedHotspot.id) {
      workflowState.scenarioId = selectedHotspot.id;
    }
    const selectedProfile = thresholdProfiles.find((item) => item.key === workflowState.profileKey) ?? thresholdProfiles[0];
    if (workflowState.profileKey !== selectedProfile.key) {
      workflowState.profileKey = selectedProfile.key;
    }
    const safeStep = Math.min(Math.max(workflowState.step, 0), actionAgentProcessSteps.length - 1);
    workflowState.step = safeStep;
    const recommendations = workflowState.ran
      ? buildActionAgentRecommendations(selectedHotspot, selectedProfile, workflowState.actions)
      : [];
    const visibleRecommendations = executiveView ? recommendations.slice(0, 3) : recommendations;
    const triggeredSignals = mockCapacityHotspots.filter(
      (item) => Math.abs(item.gapFte) >= selectedProfile.gapTrigger || item.coveragePct < selectedProfile.coverageFloor,
    ).length;
    const selectedDirection = hotspotDirection(selectedHotspot.gapFte);
    const totalSuggestedRecovery = recommendations.reduce((sum, item) => sum + item.expectedRecovery, 0);
    const sandbox = `
      <div class="process-sandbox-controls">
        <label>Shortage / Surplus Signal
          <select data-agent-workflow-scenario data-agent-family="supply-vs-demand">
            ${mockCapacityHotspots
              .map(
                (hotspot) =>
                  `<option value="${hotspot.id}" ${selectedHotspot.id === hotspot.id ? "selected" : ""}>${hotspot.region} | ${hotspot.skill} | ${hotspot.horizon}</option>`,
              )
              .join("")}
          </select>
        </label>
        <label>Target Threshold Profile
          <select data-agent-workflow-profile data-agent-family="supply-vs-demand">
            ${thresholdProfiles
              .map(
                (profile) =>
                  `<option value="${profile.key}" ${selectedProfile.key === profile.key ? "selected" : ""}>${profile.label}</option>`,
              )
              .join("")}
          </select>
        </label>
        <button type="button" class="process-nav-btn" data-agent-workflow-run data-agent-family="supply-vs-demand">${labelWithIcon("Run Signal Agent", "run", true)}</button>
        <button type="button" class="process-nav-btn" data-agent-workflow-reset data-agent-family="supply-vs-demand">${labelWithIcon("Reset", "reset", true)}</button>
      </div>
      <p><strong>Selected signal:</strong> ${selectedHotspot.region} | ${selectedHotspot.skill} | ${selectedHotspot.horizon}</p>
      <div class="action-agent-meta">
        <span class="action-agent-pill ${selectedHotspot.severity}">${selectedDirection} | ${formatGapSummary(selectedHotspot)}</span>
        <span class="action-agent-pill">Coverage ${selectedHotspot.coveragePct}% vs target ${selectedHotspot.benchmarkPct}%</span>
        <span class="action-agent-pill">${selectedProfile.label}</span>
      </div>
      <p>${selectedProfile.note} The simulator monitors shortage / surplus signals, compares the selected signal with target thresholds, and recommends the next best action: redeploy, cross-skill, subcontract, or hire.</p>
      ${renderProcessKpiGrid(
        [
          { label: "Signals Monitored", value: mockCapacityHotspots.length },
          { label: "Triggered Signals", value: triggeredSignals },
          { label: "Benchmark Gap", value: `${selectedHotspot.benchmarkPct - selectedHotspot.coveragePct} pts` },
          { label: "Action Trigger", value: `${selectedProfile.gapTrigger} FTE` },
        ],
        "action-agent-preview-grid",
      )}
    `;
    const results = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Recommended Action</th>
              <th>Expected FTE Recovery</th>
              <th>Lead Time</th>
              <th>Confidence</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${
              visibleRecommendations.length
                ? visibleRecommendations
                    .map(
                      (item) => `
                <tr>
                  <td>${item.action}</td>
                  <td>${item.expectedRecovery} FTE</td>
                  <td>${item.leadTimeDays} days</td>
                  <td>${item.confidence}%</td>
                  <td>${item.owner}</td>
                  <td><span class="action-agent-status ${item.status}">${item.status}</span></td>
                  <td><button type="button" class="mini-action-btn ${item.status === "queued" ? "active" : ""}" data-agent-workflow-action="${item.key}" data-agent-family="supply-vs-demand" ${item.status === "queued" ? "disabled" : ""}>${labelWithIcon(item.status === "queued" ? "Queued" : "Queue Action", "queue", true)}</button></td>
                </tr>
              `,
                    )
                    .join("")
                : `<tr><td colspan="7">${executiveView ? "Run Signal Agent to generate the executive action view." : "Run Signal Agent to generate ranked interventions."}</td></tr>`
            }
          </tbody>
        </table>
      </div>
    `;
    return `
      <section class="agentic-shell">
        ${renderAgentWorkflowProcess({
          family: "supply-vs-demand",
          title: "Shortage / Surplus Signal Action Agent",
          note: "Monitors shortage and surplus signals, compares them with target thresholds, and recommends the next action such as redeploy, cross-skill, subcontract, or hire.",
          steps: actionAgentProcessSteps,
          activeStep: safeStep,
          sandbox,
          resultsTitle: "Recommended Next Actions",
          resultsNote: "Recommendations are ranked using signal direction, threshold breach, benchmark variance, recovery potential, lead time, and the approved action hierarchy.",
          results,
          kpis: [
            { label: "Shortage Signals", value: mockCapacityHotspots.filter((item) => item.gapFte > 0).length },
            { label: "Surplus Signals", value: mockCapacityHotspots.filter((item) => item.gapFte < 0).length },
            { label: executiveView ? "Approved Actions" : "Queued Actions", value: Object.values(workflowState.actions).filter((item) => item === "queued").length },
            { label: "Potential FTE Recovery", value: `${workflowState.ran ? totalSuggestedRecovery : 0} FTE` },
          ],
        })}
      </section>
    `;
  }

  if (isCapacitySupply) {
    const safeProcessStep = Math.min(Math.max(processStep, 0), capacitySupplyProcessSteps.length - 1);
    processStep = safeProcessStep;
    const currentStep = capacitySupplyProcessSteps[safeProcessStep];
    const selectedRole = mockOpenRoles.find((item) => item.id === processMockRoleId) ?? mockOpenRoles[0];
    if (processMockRoleId !== selectedRole.id) {
      processMockRoleId = selectedRole.id;
    }

    const scoredCandidates = mockCandidates
      .map((candidate) => {
        const skillScore = candidate.skills.includes(selectedRole.primarySkill) ? 32 : 12;
        const roleScore = candidate.role === selectedRole.role ? 20 : 10;
        const locationScore = candidate.location === selectedRole.location ? 12 : 5;
        const languageScore = candidate.languages.includes(selectedRole.language) ? 10 : 3;
        const clearanceScore = candidate.clearance === selectedRole.clearance ? 10 : 4;
        const availabilityScore = candidate.availabilityPct >= selectedRole.minAvailabilityPct ? 10 : 4;
        const timingScore = candidate.releaseInDays <= selectedRole.startInDays ? 6 : 2;
        const contextScore = ["banking", "public-sector"].includes(candidate.deliveryContext) ? 5 : 3;
        const totalScore =
          skillScore +
          roleScore +
          locationScore +
          languageScore +
          clearanceScore +
          availabilityScore +
          timingScore +
          contextScore;
        return { candidate, totalScore };
      })
      .sort((a, b) => b.totalScore - a.totalScore);

    const shortlisted = processScoringRan ? scoredCandidates.slice(0, 5) : [];
    const visibleShortlisted = executiveView ? shortlisted.slice(0, 3) : shortlisted;
    const averageFitScore = shortlisted.length
      ? Math.round(shortlisted.reduce((sum, item) => sum + item.totalScore, 0) / shortlisted.length)
      : 0;
    const actionLabel = (candidateId: string, rank: number): string => {
      const action = processCandidateActions[candidateId];
      if (action) {
        return action;
      }
      return processScoringRan && rank < 5 ? "shortlisted" : "-";
    };

    const selectedHotspot = mockCapacityHotspots.find((item) => item.id === actionAgentHotspotId) ?? mockCapacityHotspots[0];
    if (actionAgentHotspotId !== selectedHotspot.id) {
      actionAgentHotspotId = selectedHotspot.id;
    }
    const selectedProfile = thresholdProfiles.find((item) => item.key === actionThresholdProfile) ?? thresholdProfiles[0];
    if (actionThresholdProfile !== selectedProfile.key) {
      actionThresholdProfile = selectedProfile.key;
    }
    const safeActionStep = Math.min(Math.max(actionAgentStep, 0), actionAgentProcessSteps.length - 1);
    actionAgentStep = safeActionStep;
    const currentActionStep = actionAgentProcessSteps[safeActionStep];
    const actionRecommendations = actionAgentRan
      ? buildActionAgentRecommendations(selectedHotspot, selectedProfile, actionAgentActions)
      : [];
    const visibleActionRecommendations = executiveView ? actionRecommendations.slice(0, 3) : actionRecommendations;
    const triggeredSignals = mockCapacityHotspots.filter(
      (item) => Math.abs(item.gapFte) >= selectedProfile.gapTrigger || item.coveragePct < selectedProfile.coverageFloor,
    ).length;
    const selectedDirection = hotspotDirection(selectedHotspot.gapFte);
    const totalSuggestedRecovery = actionRecommendations.reduce((sum, item) => sum + item.expectedRecovery, 0);
    const openRoleMatchContent = `
      <section class="table-block process-block">
        <h3>Open Role Match Scoring Engine - End User Process</h3>
        <p class="control-note">Interactive workflow for proposal and nomination support with explainable fit scoring and no forced auto-allocation.</p>
        <div class="process-stepper">
          ${capacitySupplyProcessSteps
            .map(
              (step, idx) => `
            <button type="button" class="process-step ${idx === safeProcessStep ? "active" : ""}" data-process-step="${idx}">
              <span>Step ${idx + 1}</span>
              <strong>${step.title}</strong>
            </button>
          `,
            )
            .join("")}
        </div>
        <article class="process-stage-card">
          <h4>Step ${safeProcessStep + 1}: ${currentStep.title}</h4>
          <p><strong>What happens:</strong> ${currentStep.action}</p>
          <p><strong>Controls / business rules:</strong></p>
          <ul>${currentStep.checks.map((item) => `<li>${item}</li>`).join("")}</ul>
          <p><strong>User output:</strong> ${currentStep.outputs}</p>
          <div class="process-nav-row">
            <button type="button" class="process-nav-btn" data-process-nav="prev" ${safeProcessStep === 0 ? "disabled" : ""}>${labelWithIcon("Previous", "previous", true)}</button>
            <button type="button" class="process-nav-btn" data-process-nav="next" ${safeProcessStep === capacitySupplyProcessSteps.length - 1 ? "disabled" : ""}>${labelWithIcon("Next", "next", true)}</button>
          </div>
        </article>
        <article class="process-stage-card">
          <h4>Process Sandbox (Mock Data)</h4>
          <div class="process-sandbox-controls">
            <label>Open Role
              <select id="processRoleSelect">
                ${mockOpenRoles
                  .map(
                    (role) =>
                      `<option value="${role.id}" ${selectedRole.id === role.id ? "selected" : ""}>${role.id} | ${role.role} | ${role.location}</option>`,
                  )
                  .join("")}
              </select>
            </label>
            <button type="button" class="process-nav-btn" id="runProcessScoring">${labelWithIcon("Run Match Scoring", "run", true)}</button>
            <button type="button" class="process-nav-btn" id="resetProcessSandbox">${labelWithIcon("Reset", "reset", true)}</button>
          </div>
          <p><strong>Role requirement:</strong> ${selectedRole.role} | ${selectedRole.primarySkill} | ${selectedRole.language} | min availability ${selectedRole.minAvailabilityPct}%</p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Role/Skill</th>
                  <th>Location & Availability</th>
                  <th>Fit Score</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${
                  visibleShortlisted.length
                    ? visibleShortlisted
                        .map(
                          (item, idx) => `
                    <tr>
                      <td>${item.candidate.name}</td>
                      <td>${item.candidate.role} | ${item.candidate.skills[0]}</td>
                      <td>${item.candidate.location} | ${item.candidate.availabilityPct}%</td>
                      <td>${item.totalScore}</td>
                      <td>${actionLabel(item.candidate.id, idx)}</td>
                      <td>
                        <button type="button" class="mini-action-btn" data-candidate-action="nominated" data-candidate-id="${item.candidate.id}">${labelWithIcon("Nominate", "nominate", true)}</button>
                      </td>
                    </tr>
                  `,
                        )
                        .join("")
                    : `<tr><td colspan="6">${executiveView ? "Run Match Scoring to generate the executive shortlist." : "Run Match Scoring to generate shortlist."}</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </article>
        <div class="process-kpi-grid">
          <article class="kpi-tile"><span>Open Roles Evaluated</span><strong>${processScoringRan ? 1 : 0}</strong></article>
          <article class="kpi-tile"><span>${executiveView ? "Priority Matches" : "Shortlisted Candidates"}</span><strong>${shortlisted.length}</strong></article>
          <article class="kpi-tile"><span>Nominated</span><strong>${Object.values(processCandidateActions).filter((item) => item === "nominated").length}</strong></article>
          <article class="kpi-tile"><span>Average Fit Score</span><strong>${averageFitScore}</strong></article>
        </div>
      </section>
    `;

    const actionAgentContent = `
      <section class="table-block process-block">
        <h3>Capacity & Supply Forecast Agentic - Supply-Demand Action Agent</h3>
        <p class="control-note">Monitors shortage / surplus signals, compares them with target thresholds, and recommends the next action using the approved hierarchy of redeploy, cross-skill, subcontract, and hire.</p>
        <div class="process-stepper">
          ${actionAgentProcessSteps
            .map(
              (step, idx) => `
            <button type="button" class="process-step ${idx === safeActionStep ? "active" : ""}" data-action-agent-step="${idx}">
              <span>Step ${idx + 1}</span>
              <strong>${step.title}</strong>
            </button>
          `,
            )
            .join("")}
        </div>
        <article class="process-stage-card">
          <h4>Step ${safeActionStep + 1}: ${currentActionStep.title}</h4>
          <p><strong>What happens:</strong> ${currentActionStep.action}</p>
          <p><strong>Controls / business rules:</strong></p>
          <ul>${currentActionStep.checks.map((item) => `<li>${item}</li>`).join("")}</ul>
          <p><strong>User output:</strong> ${currentActionStep.outputs}</p>
          <div class="process-nav-row">
            <button type="button" class="process-nav-btn" data-action-agent-nav="prev" ${safeActionStep === 0 ? "disabled" : ""}>${labelWithIcon("Previous", "previous", true)}</button>
            <button type="button" class="process-nav-btn" data-action-agent-nav="next" ${safeActionStep === actionAgentProcessSteps.length - 1 ? "disabled" : ""}>${labelWithIcon("Next", "next", true)}</button>
          </div>
        </article>
        <article class="process-stage-card">
          <h4>Process Sandbox (Mock Data)</h4>
          <div class="process-sandbox-controls">
            <label>Signal Hotspot
              <select id="actionAgentSignalSelect">
                ${mockCapacityHotspots
                  .map(
                    (hotspot) =>
                      `<option value="${hotspot.id}" ${selectedHotspot.id === hotspot.id ? "selected" : ""}>${hotspot.region} | ${hotspot.skill} | ${hotspot.horizon}</option>`,
                  )
                  .join("")}
              </select>
            </label>
            <label>Threshold Profile
              <select id="actionThresholdProfileSelect">
                ${thresholdProfiles
                  .map(
                    (profile) =>
                      `<option value="${profile.key}" ${selectedProfile.key === profile.key ? "selected" : ""}>${profile.label}</option>`,
                  )
                  .join("")}
              </select>
            </label>
            <button type="button" class="process-nav-btn" id="runActionAgent">${labelWithIcon("Run Action Agent", "run", true)}</button>
            <button type="button" class="process-nav-btn" id="resetActionAgent">${labelWithIcon("Reset", "reset", true)}</button>
          </div>
          <p><strong>Selected signal:</strong> ${selectedHotspot.region} | ${selectedHotspot.skill} | ${selectedHotspot.horizon}</p>
          <div class="action-agent-meta">
            <span class="action-agent-pill ${selectedHotspot.severity}">${selectedDirection} | ${formatGapSummary(selectedHotspot)}</span>
            <span class="action-agent-pill">Coverage ${selectedHotspot.coveragePct}% vs target ${selectedHotspot.benchmarkPct}%</span>
            <span class="action-agent-pill">${selectedProfile.label}</span>
          </div>
          <p>${selectedProfile.note} This run assumes agreed thresholds, approved action hierarchy, and the same benchmark logic used in shortage-vs-surplus reporting.</p>
          <div class="process-kpi-grid action-agent-preview-grid">
            <article class="kpi-tile"><span>Signals Monitored</span><strong>${mockCapacityHotspots.length}</strong></article>
            <article class="kpi-tile"><span>Triggered Signals</span><strong>${triggeredSignals}</strong></article>
            <article class="kpi-tile"><span>Benchmark Gap</span><strong>${selectedHotspot.benchmarkPct - selectedHotspot.coveragePct} pts</strong></article>
            <article class="kpi-tile"><span>Action Trigger</span><strong>${selectedProfile.gapTrigger} FTE</strong></article>
          </div>
        </article>
        <article class="process-stage-card">
          <h4>Recommended Next Actions</h4>
          <p>Recommendations are ranked using shortage / surplus severity, benchmark variance, and the approved action hierarchy.</p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Expected FTE Recovery</th>
                  <th>Lead Time</th>
                  <th>Confidence</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  visibleActionRecommendations.length
                    ? visibleActionRecommendations
                        .map(
                          (item) => `
                    <tr>
                      <td>${item.action}</td>
                      <td>${item.expectedRecovery} FTE</td>
                      <td>${item.leadTimeDays} days</td>
                      <td>${item.confidence}%</td>
                      <td>${item.owner}</td>
                      <td><span class="action-agent-status ${item.status}">${item.status}</span></td>
                      <td><button type="button" class="mini-action-btn ${item.status === "queued" ? "active" : ""}" data-agent-queue="${item.key}" ${item.status === "queued" ? "disabled" : ""}>${labelWithIcon(item.status === "queued" ? "Queued" : "Queue Action", "queue", true)}</button></td>
                    </tr>
                  `,
                        )
                        .join("")
                    : `<tr><td colspan="7">${executiveView ? "Run Action Agent to generate the executive action view." : "Run Action Agent to generate ranked interventions."}</td></tr>`
                }
              </tbody>
            </table>
          </div>
        </article>
        <div class="process-kpi-grid">
          <article class="kpi-tile"><span>Shortage Signals</span><strong>${mockCapacityHotspots.filter((item) => item.gapFte > 0).length}</strong></article>
          <article class="kpi-tile"><span>Surplus Signals</span><strong>${mockCapacityHotspots.filter((item) => item.gapFte < 0).length}</strong></article>
          <article class="kpi-tile"><span>${executiveView ? "Approved Actions" : "Queued Actions"}</span><strong>${Object.keys(actionAgentActions).length}</strong></article>
          <article class="kpi-tile"><span>Potential FTE Recovery</span><strong>${actionAgentRan ? totalSuggestedRecovery : 0} FTE</strong></article>
        </div>
      </section>
    `;

    return `
      <section class="agentic-shell">
        <div class="agentic-subnav">
          <button type="button" class="subnav-btn ${capacitySupplyAgenticTab === "open-role-match" ? "active" : ""}" data-capacity-agentic-tab="open-role-match">${labelWithIcon("Open Role Match Scoring Engine", "nominate")}</button>
          <button type="button" class="subnav-btn ${capacitySupplyAgenticTab === "capacity-supply-agentic" ? "active" : ""}" data-capacity-agentic-tab="capacity-supply-agentic">${labelWithIcon("Capacity & Supply Forecast Agentic", "agentic")}</button>
        </div>
        ${capacitySupplyAgenticTab === "open-role-match" ? openRoleMatchContent : actionAgentContent}
      </section>
    `;
  }

  if (useCaseFamily === "delivery-mix") {
    const workflowState = agentWorkflowState["delivery-mix"];
    const selectedScenario = mockDeliveryMixScenarios.find((item) => item.id === workflowState.scenarioId) ?? mockDeliveryMixScenarios[0];
    if (workflowState.scenarioId !== selectedScenario.id) {
      workflowState.scenarioId = selectedScenario.id;
    }
    const selectedProfile = deliveryMixStrategyProfiles.find((item) => item.key === workflowState.profileKey) ?? deliveryMixStrategyProfiles[0];
    if (workflowState.profileKey !== selectedProfile.key) {
      workflowState.profileKey = selectedProfile.key;
    }
    const safeStep = Math.min(Math.max(workflowState.step, 0), deliveryMixProcessSteps.length - 1);
    workflowState.step = safeStep;
    const recommendations = workflowState.ran
      ? buildDeliveryMixRecommendations(selectedScenario, selectedProfile, workflowState.actions)
      : [];
    const visibleRecommendations = executiveView ? recommendations.slice(0, 3) : recommendations;
    const mixVariance = selectedScenario.actualMixPct - selectedScenario.forecastMixPct;
    const sandbox = `
      <div class="process-sandbox-controls">
        <label>Mix Snapshot
          <select data-agent-workflow-scenario data-agent-family="delivery-mix">
            ${mockDeliveryMixScenarios
              .map(
                (scenario) =>
                  `<option value="${scenario.id}" ${selectedScenario.id === scenario.id ? "selected" : ""}>${scenario.segment} | ${scenario.horizon}</option>`,
              )
              .join("")}
          </select>
        </label>
        <label>Strategy Objective
          <select data-agent-workflow-profile data-agent-family="delivery-mix">
            ${deliveryMixStrategyProfiles
              .map(
                (profile) =>
                  `<option value="${profile.key}" ${selectedProfile.key === profile.key ? "selected" : ""}>${profile.label}</option>`,
              )
              .join("")}
          </select>
        </label>
        <button type="button" class="process-nav-btn" data-agent-workflow-run data-agent-family="delivery-mix">${labelWithIcon("Run Strategy Advisor", "run", true)}</button>
        <button type="button" class="process-nav-btn" data-agent-workflow-reset data-agent-family="delivery-mix">${labelWithIcon("Reset", "reset", true)}</button>
      </div>
      <p><strong>Selected mix view:</strong> ${selectedScenario.segment} | ${selectedScenario.horizon}</p>
      <div class="action-agent-meta">
        <span class="action-agent-pill ${selectedScenario.risk}">${selectedScenario.risk} risk | ${Math.abs(mixVariance)} pts variance</span>
        <span class="action-agent-pill">Actual ${selectedScenario.actualMixPct}% vs forecast ${selectedScenario.forecastMixPct}%</span>
        <span class="action-agent-pill">${selectedProfile.label}</span>
      </div>
      <p>${selectedProfile.note} This run ties the rebalance recommendation to growth plan, utilization, and margin outcomes.</p>
      ${renderProcessKpiGrid(
        [
          { label: "Actual Mix", value: `${selectedScenario.actualMixPct}%` },
          { label: "Forecast Mix", value: `${selectedScenario.forecastMixPct}%` },
          { label: "Growth Plan", value: `${selectedScenario.growthPlanPct}%` },
          { label: "Current Margin", value: `${selectedScenario.marginPct}%` },
        ],
        "action-agent-preview-grid",
      )}
    `;
    const results = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Action</th>
              <th>Rebalance Move</th>
              <th>Utilization Delta</th>
              <th>Margin Delta</th>
              <th>Growth Plan Impact</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${
              visibleRecommendations.length
                ? visibleRecommendations
                    .map(
                      (item) => `
                <tr>
                  <td>${item.action}</td>
                  <td>${item.rebalanceMove}</td>
                  <td>${item.utilizationDelta}</td>
                  <td>${item.marginDelta}</td>
                  <td>${item.growthPlanImpact}</td>
                  <td>${item.owner}</td>
                  <td><span class="action-agent-status ${item.status}">${item.status}</span></td>
                  <td><button type="button" class="mini-action-btn ${item.status === "accepted" ? "active" : ""}" data-agent-workflow-action="${item.key}" data-agent-family="delivery-mix" ${item.status === "accepted" ? "disabled" : ""}>${labelWithIcon(item.status === "accepted" ? "Accepted" : "Accept Action", "accept", true)}</button></td>
                </tr>
              `,
                    )
                    .join("")
                : `<tr><td colspan="8">${executiveView ? "Run Strategy Advisor to generate the executive rebalance view." : "Run Strategy Advisor to generate rebalancing actions."}</td></tr>`
            }
          </tbody>
        </table>
      </div>
    `;
    return `
      <section class="agentic-shell">
        ${renderAgentWorkflowProcess({
          family: "delivery-mix",
          title: "Delivery Mix Strategy Advisor",
          note: "Reads actual-vs-forecast delivery mix, highlights risk patterns, and proposes rebalancing actions tied to growth plan, utilization, and margin outcomes.",
          steps: deliveryMixProcessSteps,
          activeStep: safeStep,
          sandbox,
          resultsTitle: "Recommended Rebalancing Actions",
          resultsNote: "Recommendations are ranked to close delivery mix variance while honoring the selected business objective.",
          results,
          kpis: [
            { label: "Mix Variance", value: `${Math.abs(mixVariance)} pts` },
            { label: "Growth Plan Gap", value: `${Math.max(selectedScenario.growthPlanPct - selectedScenario.actualMixPct, 0)} pts` },
            { label: executiveView ? "Approved Moves" : "Accepted Actions", value: Object.values(workflowState.actions).filter((item) => item === "accepted").length },
            { label: "Potential Margin Uplift", value: workflowState.ran ? formatSignedMetric(recommendations.reduce((sum, item) => sum + Number(item.marginDelta.replace(/[^\d.-]/g, "")), 0), " pts") : "0 pts" },
          ],
        })}
      </section>
    `;
  }

  if (useCaseFamily === "demand-forecast") {
    const workflowState = agentWorkflowState["demand-forecast"];
    const selectedOpportunity = mockDemandOpportunities.find((item) => item.id === workflowState.scenarioId) ?? mockDemandOpportunities[0];
    if (workflowState.scenarioId !== selectedOpportunity.id) {
      workflowState.scenarioId = selectedOpportunity.id;
    }
    const selectedProfile = demandDecompositionProfiles.find((item) => item.key === workflowState.profileKey) ?? demandDecompositionProfiles[0];
    if (workflowState.profileKey !== selectedProfile.key) {
      workflowState.profileKey = selectedProfile.key;
    }
    const safeStep = Math.min(Math.max(workflowState.step, 0), demandDecompositionProcessSteps.length - 1);
    workflowState.step = safeStep;
    const decompositionRows = workflowState.ran
      ? buildDemandDecompositionRows(selectedOpportunity, selectedProfile, workflowState.actions)
      : [];
    const visibleDecompositionRows = executiveView ? decompositionRows.slice(0, 4) : decompositionRows;
    const sandbox = `
      <div class="process-sandbox-controls">
        <label>Opportunity / Estimate
          <select data-agent-workflow-scenario data-agent-family="demand-forecast">
            ${mockDemandOpportunities
              .map(
                (opportunity) =>
                  `<option value="${opportunity.id}" ${selectedOpportunity.id === opportunity.id ? "selected" : ""}>${opportunity.account} | ${opportunity.region}</option>`,
              )
              .join("")}
          </select>
        </label>
        <label>Decomposition Archetype
          <select data-agent-workflow-profile data-agent-family="demand-forecast">
            ${demandDecompositionProfiles
              .map(
                (profile) =>
                  `<option value="${profile.key}" ${selectedProfile.key === profile.key ? "selected" : ""}>${profile.label}</option>`,
              )
              .join("")}
          </select>
        </label>
        <button type="button" class="process-nav-btn" data-agent-workflow-run data-agent-family="demand-forecast">${labelWithIcon("Run Decomposition Engine", "run", true)}</button>
        <button type="button" class="process-nav-btn" data-agent-workflow-reset data-agent-family="demand-forecast">${labelWithIcon("Reset", "reset", true)}</button>
      </div>
      <p><strong>Selected demand packet:</strong> ${selectedOpportunity.account} | ${selectedOpportunity.domain} | ${selectedOpportunity.horizon}</p>
      <div class="action-agent-meta">
        <span class="action-agent-pill watch">${selectedOpportunity.stage} stage | ${selectedOpportunity.totalFte} FTE</span>
        <span class="action-agent-pill">Confidence ${selectedOpportunity.confidence}%</span>
        <span class="action-agent-pill">${selectedProfile.label}</span>
      </div>
      <p>${selectedProfile.note} This run bridges from high-level commercial demand to likely resource demand even when upstream role detail is incomplete.</p>
      ${renderProcessKpiGrid(
        [
          { label: "Opportunity Demand", value: `${selectedOpportunity.totalFte} FTE` },
          { label: "Base Confidence", value: `${selectedOpportunity.confidence}%` },
          { label: "Region", value: selectedOpportunity.region },
          { label: "Domain", value: selectedOpportunity.domain },
        ],
        "action-agent-preview-grid",
      )}
    `;
    const results = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Role</th>
              <th>Skill</th>
              <th>Level</th>
              <th>Domain</th>
              <th>FTE</th>
              <th>Confidence</th>
              <th>Bridge Action</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${
              visibleDecompositionRows.length
                ? visibleDecompositionRows
                    .map(
                      (item) => `
                <tr>
                  <td>${item.role}</td>
                  <td>${item.skill}</td>
                  <td>${item.level}</td>
                  <td>${item.domain}</td>
                  <td>${item.fte}</td>
                  <td>${item.confidence}%</td>
                  <td>${item.bridgeAction}</td>
                  <td><span class="action-agent-status ${item.status}">${item.status}</span></td>
                  <td><button type="button" class="mini-action-btn ${item.status === "queued" ? "active" : ""}" data-agent-workflow-action="${item.key}" data-agent-family="demand-forecast" ${item.status === "queued" ? "disabled" : ""}>${labelWithIcon(item.status === "queued" ? "Queued" : "Queue Bridge", "bridge", true)}</button></td>
                </tr>
              `,
                    )
                    .join("")
                : `<tr><td colspan="9">${executiveView ? "Run Decomposition Engine to generate the executive demand mix." : "Run Decomposition Engine to generate role-to-skill demand."}</td></tr>`
            }
          </tbody>
        </table>
      </div>
    `;
    return `
      <section class="agentic-shell">
        ${renderAgentWorkflowProcess({
          family: "demand-forecast",
          title: "Role-to-Skill Demand Decomposition Engine",
          note: "Converts high-level opportunity or estimate demand into a likely mix of roles, skills, levels, and domains so the business can bridge from commercial demand to resource demand when upstream detail is incomplete.",
          steps: demandDecompositionProcessSteps,
          activeStep: safeStep,
          sandbox,
          resultsTitle: "Decomposed Demand Mix",
          resultsNote: "The engine produces a planning-ready role-to-skill view and highlights which rows need bridge actions before fulfillment.",
          results,
          kpis: [
            { label: "Total Demand", value: `${selectedOpportunity.totalFte} FTE` },
            { label: executiveView ? "Priority Demand Rows" : "Decomposed Rows", value: decompositionRows.length || 0 },
            {
              label: "Avg Confidence",
              value: decompositionRows.length ? `${Math.round(decompositionRows.reduce((sum, item) => sum + item.confidence, 0) / decompositionRows.length)}%` : "0%",
            },
            { label: "Queued Bridges", value: Object.values(workflowState.actions).filter((item) => item === "queued").length },
          ],
        })}
      </section>
    `;
  }

  if (useCaseFamily === "hiring-recruitment") {
    const workflowState = agentWorkflowState["hiring-recruitment"];
    const selectedScenario = mockHiringWhatIfScenarios.find((item) => item.id === workflowState.scenarioId) ?? mockHiringWhatIfScenarios[0];
    if (workflowState.scenarioId !== selectedScenario.id) {
      workflowState.scenarioId = selectedScenario.id;
    }
    const selectedProfile = hiringPlannerProfiles.find((item) => item.key === workflowState.profileKey) ?? hiringPlannerProfiles[0];
    if (workflowState.profileKey !== selectedProfile.key) {
      workflowState.profileKey = selectedProfile.key;
    }
    const safeStep = Math.min(Math.max(workflowState.step, 0), hiringWhatIfProcessSteps.length - 1);
    workflowState.step = safeStep;
    const recommendations = workflowState.ran
      ? buildHiringWhatIfRecommendations(selectedScenario, selectedProfile, workflowState.actions)
      : [];
    const visibleRecommendations = executiveView ? recommendations.slice(0, 4) : recommendations;
    const totalClosedFte = recommendations.reduce((sum, item) => sum + item.recommendedFte, 0);
    const totalCostK = recommendations.reduce((sum, item) => sum + item.costK, 0);
    const residualGap = Math.max(selectedScenario.demandGapFte - totalClosedFte, 0);
    const avgLeadTime = recommendations.length
      ? Math.round(recommendations.reduce((sum, item) => sum + item.leadTimeDays * Math.max(item.recommendedFte, 1), 0) / recommendations.reduce((sum, item) => sum + Math.max(item.recommendedFte, 1), 0))
      : 0;
    const sandbox = `
      <div class="process-sandbox-controls">
        <label>Hiring Demand Scenario
          <select data-agent-workflow-scenario data-agent-family="hiring-recruitment">
            ${mockHiringWhatIfScenarios
              .map(
                (scenario) =>
                  `<option value="${scenario.id}" ${selectedScenario.id === scenario.id ? "selected" : ""}>${scenario.demandCluster} | ${scenario.horizon}</option>`,
              )
              .join("")}
          </select>
        </label>
        <label>What-if Posture
          <select data-agent-workflow-profile data-agent-family="hiring-recruitment">
            ${hiringPlannerProfiles
              .map(
                (profile) =>
                  `<option value="${profile.key}" ${selectedProfile.key === profile.key ? "selected" : ""}>${profile.label}</option>`,
              )
              .join("")}
          </select>
        </label>
        <button type="button" class="process-nav-btn" data-agent-workflow-run data-agent-family="hiring-recruitment">${labelWithIcon("Run What-if Planner", "run", true)}</button>
        <button type="button" class="process-nav-btn" data-agent-workflow-reset data-agent-family="hiring-recruitment">${labelWithIcon("Reset", "reset", true)}</button>
      </div>
      <p><strong>Selected demand:</strong> ${selectedScenario.demandCluster} | ${selectedScenario.skill} | ${selectedScenario.horizon}</p>
      <div class="action-agent-meta">
        <span class="action-agent-pill ${selectedScenario.urgency}">${selectedScenario.urgency} | ${selectedScenario.demandGapFte} FTE gap</span>
        <span class="action-agent-pill">Budget $${selectedScenario.budgetK}K</span>
        <span class="action-agent-pill">Approval ${selectedScenario.approvalDays} days</span>
        <span class="action-agent-pill">${selectedScenario.policy.replace(/-/g, " ")}</span>
      </div>
      <p>${selectedProfile.note} The simulator tests whether the gap is better closed through FTE hiring, contractor / subcontractor usage, cross-skill supply, or inter-company supply under the selected budget, approval, and regional policy constraints.</p>
      ${renderProcessKpiGrid(
        [
          { label: "Forecast Gap", value: `${selectedScenario.demandGapFte} FTE` },
          { label: "Available Budget", value: `$${Math.round(selectedScenario.budgetK * selectedProfile.budgetMultiplier)}K` },
          { label: "Region", value: selectedScenario.region },
          { label: "Policy Constraint", value: selectedScenario.policy.replace(/-/g, " ") },
        ],
        "action-agent-preview-grid",
      )}
    `;
    const results = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Closure Channel</th>
              <th>Recommended FTE</th>
              <th>Estimated Cost</th>
              <th>Lead Time</th>
              <th>Policy Result</th>
              <th>Confidence</th>
              <th>Owner</th>
              <th>Residual After</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${
              visibleRecommendations.length
                ? visibleRecommendations
                    .map(
                      (item) => `
                <tr>
                  <td>${item.channel}</td>
                  <td>${item.recommendedFte} FTE</td>
                  <td>$${item.costK}K</td>
                  <td>${item.leadTimeDays} days</td>
                  <td>${item.policyStatus}</td>
                  <td>${item.confidence}%</td>
                  <td>${item.owner}</td>
                  <td>${item.residualAfter} FTE</td>
                  <td><span class="action-agent-status ${item.status}">${item.status}</span></td>
                  <td><button type="button" class="mini-action-btn ${item.status === "queued" ? "active" : ""}" data-agent-workflow-action="${item.key}" data-agent-family="hiring-recruitment" ${item.status === "queued" ? "disabled" : ""}>${labelWithIcon(item.status === "queued" ? "Queued" : "Queue Channel", "queue", true)}</button></td>
                </tr>
              `,
                    )
                    .join("")
                : `<tr><td colspan="10">${executiveView ? "Run What-if Planner to generate the executive closure mix." : "Run What-if Planner to simulate channel recommendations."}</td></tr>`
            }
          </tbody>
        </table>
      </div>
    `;
    return `
      <section class="agentic-shell">
        ${renderAgentWorkflowProcess({
          family: "hiring-recruitment",
          title: "Hiring Channel What-if Planner",
          note: "Simulates alternate closure paths for forecast hiring demand by testing FTE hiring, contractor / subcontractor usage, cross-skill supply, and inter-company supply under budget, approval, and regional policy constraints.",
          steps: hiringWhatIfProcessSteps,
          activeStep: safeStep,
          sandbox,
          resultsTitle: "Simulated Closure Paths",
          resultsNote: "Each row shows how much of the demand gap the channel can close, the trade-off in cost and timing, and whether policy or approval constraints affect the recommendation.",
          results,
          kpis: [
            { label: "Forecast Gap", value: `${selectedScenario.demandGapFte} FTE` },
            { label: "Simulated Closure", value: `${totalClosedFte} FTE` },
            { label: "Residual Gap", value: `${workflowState.ran ? residualGap : 0} FTE` },
            { label: "Cost / Avg Lead Time", value: workflowState.ran ? `$${totalCostK}K / ${avgLeadTime}d` : "$0K / 0d" },
          ],
        })}
      </section>
    `;
  }

  if (useCaseFamily === "skill-bench-gap") {
    const workflowState = agentWorkflowState["skill-bench-gap"];
    const selectedScenario = mockSkillBridgeScenarios.find((item) => item.id === workflowState.scenarioId) ?? mockSkillBridgeScenarios[0];
    if (workflowState.scenarioId !== selectedScenario.id) {
      workflowState.scenarioId = selectedScenario.id;
    }
    const selectedProfile = skillBridgeProfiles.find((item) => item.key === workflowState.profileKey) ?? skillBridgeProfiles[0];
    if (workflowState.profileKey !== selectedProfile.key) {
      workflowState.profileKey = selectedProfile.key;
    }
    const safeStep = Math.min(Math.max(workflowState.step, 0), skillBridgeProcessSteps.length - 1);
    workflowState.step = safeStep;
    const recommendations = workflowState.ran
      ? buildSkillBridgeRecommendations(selectedScenario, selectedProfile, workflowState.actions)
      : [];
    const visibleRecommendations = executiveView ? recommendations.slice(0, 4) : recommendations;
    const totalBridgeFte = Math.round(recommendations.reduce((sum, item) => sum + item.bridgeFte, 0) * 10) / 10;
    const avgReadiness = recommendations.length
      ? Math.round(recommendations.reduce((sum, item) => sum + item.readinessDays, 0) / recommendations.length)
      : 0;
    const avgFit = recommendations.length
      ? Math.round(recommendations.reduce((sum, item) => sum + item.fitScore, 0) / recommendations.length)
      : 0;
    const residualGap = Math.max(0, Math.round((selectedScenario.gapFte - totalBridgeFte) * 10) / 10);
    const sandbox = `
      <div class="process-sandbox-controls">
        <label>Shortage Scenario
          <select data-agent-workflow-scenario data-agent-family="skill-bench-gap">
            ${mockSkillBridgeScenarios
              .map(
                (scenario) =>
                  `<option value="${scenario.id}" ${selectedScenario.id === scenario.id ? "selected" : ""}>${scenario.shortageCluster} | ${scenario.horizon}</option>`,
              )
              .join("")}
          </select>
        </label>
        <label>Bridge Strategy
          <select data-agent-workflow-profile data-agent-family="skill-bench-gap">
            ${skillBridgeProfiles
              .map(
                (profile) =>
                  `<option value="${profile.key}" ${selectedProfile.key === profile.key ? "selected" : ""}>${profile.label}</option>`,
              )
              .join("")}
          </select>
        </label>
        <button type="button" class="process-nav-btn" data-agent-workflow-run data-agent-family="skill-bench-gap">${labelWithIcon("Run Bridge Engine", "run", true)}</button>
        <button type="button" class="process-nav-btn" data-agent-workflow-reset data-agent-family="skill-bench-gap">${labelWithIcon("Reset", "reset", true)}</button>
      </div>
      <p><strong>Selected shortage:</strong> ${selectedScenario.shortageCluster} | ${selectedScenario.targetSkill} | ${selectedScenario.level}</p>
      <div class="action-agent-meta">
        <span class="action-agent-pill ${selectedScenario.urgency}">${selectedScenario.urgency} | ${selectedScenario.gapFte} FTE gap</span>
        <span class="action-agent-pill">Min proficiency ${selectedScenario.minProficiency}%</span>
        <span class="action-agent-pill">${selectedScenario.region}</span>
        <span class="action-agent-pill">${selectedProfile.label}</span>
      </div>
      <p>${selectedProfile.note} The simulator uses adjacent-skill patterns, proficiency context, utilization / bench availability, and training feasibility to recommend who can be cross-skilled fastest into shortage skills.</p>
      ${renderProcessKpiGrid(
        [
          { label: "Skill Gap", value: `${selectedScenario.gapFte} FTE` },
          { label: "Target Skill", value: selectedScenario.targetSkill },
          { label: "Candidate Pool", value: mockSkillBridgeResources.length },
          { label: "Horizon", value: selectedScenario.horizon },
        ],
        "action-agent-preview-grid",
      )}
    `;
    const results = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Resource</th>
              <th>Current Skill</th>
              <th>Target Skill</th>
              <th>Adjacency</th>
              <th>Region</th>
              <th>Utilization</th>
              <th>Proficiency</th>
              <th>Ready In</th>
              <th>Bridge FTE</th>
              <th>Fit Score</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${
              visibleRecommendations.length
                ? visibleRecommendations
                    .map(
                      (item) => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.currentSkill}</td>
                  <td>${item.targetSkill}</td>
                  <td>${item.adjacency}</td>
                  <td>${item.region}</td>
                  <td>${item.utilizationPct}%</td>
                  <td>${item.proficiency}%</td>
                  <td>${item.readinessDays} days</td>
                  <td>${item.bridgeFte} FTE</td>
                  <td>${item.fitScore}</td>
                  <td>${item.owner}</td>
                  <td><span class="action-agent-status ${item.status}">${item.status}</span></td>
                  <td><button type="button" class="mini-action-btn ${item.status === "queued" ? "active" : ""}" data-agent-workflow-action="${item.key}" data-agent-family="skill-bench-gap" ${item.status === "queued" ? "disabled" : ""}>${labelWithIcon(item.status === "queued" ? "Queued" : "Queue Bridge", "queue", true)}</button></td>
                </tr>
              `,
                    )
                    .join("")
                : `<tr><td colspan="13">${executiveView ? "Run Bridge Engine to generate the executive bridge cohort." : "Run Bridge Engine to recommend cross-skill candidates."}</td></tr>`
            }
          </tbody>
        </table>
      </div>
    `;
    return `
      <section class="agentic-shell">
        ${renderAgentWorkflowProcess({
          family: "skill-bench-gap",
          title: "Skill Adjacency and Cross-Skill Bridge Recommendation Engine",
          note: "Uses adjacent-skill patterns, proficiency context, and training feasibility to recommend which bench or under-utilized resources can be reskilled or cross-skilled fastest into skills currently in short supply.",
          steps: skillBridgeProcessSteps,
          activeStep: safeStep,
          sandbox,
          resultsTitle: "Recommended Bridge Cohort",
          resultsNote: "Each recommendation explains the current skill, target skill, adjacency strength, readiness timing, expected FTE bridge value, and owner for follow-through.",
          results,
          kpis: [
            { label: "Skill Gap", value: `${selectedScenario.gapFte} FTE` },
            { label: "Bridge Coverage", value: `${workflowState.ran ? totalBridgeFte : 0} FTE` },
            { label: "Residual Gap", value: `${workflowState.ran ? residualGap : 0} FTE` },
            { label: "Avg Fit / Ready", value: workflowState.ran ? `${avgFit} / ${avgReadiness}d` : "0 / 0d" },
          ],
        })}
      </section>
    `;
  }

  return `
    <section class="agentic-shell">
      <div class="kpi-row">
        <article class="kpi-tile"><span>Source Inputs</span><strong>${useCase?.inputs.length ?? 0}</strong></article>
        <article class="kpi-tile"><span>${executiveView ? "Decision Flows" : "Core Transformations"}</span><strong>${useCase?.coreTransformations.length ?? 0}</strong></article>
        <article class="kpi-tile"><span>${executiveView ? "Control Gates" : "Business Rules"}</span><strong>${useCase?.businessRules.length ?? 0}</strong></article>
        <article class="kpi-tile"><span>Recommended Agents</span><strong>${ideas.length}</strong></article>
      </div>
      <section class="table-block">
        <h3>Recommended Agents</h3>
        <div class="agent-idea-grid">
          ${ideas
            .slice(0, executiveView ? 3 : ideas.length)
            .map(
              (idea) => `
            <article class="agent-idea-card">
              <h4>${idea.title}</h4>
              <p><strong>Objective:</strong> ${idea.objective}</p>
              <p><strong>Trigger:</strong> ${executiveView ? summarizeCopy(idea.trigger, 96) : idea.trigger}</p>
              <p><strong>Outputs:</strong> ${executiveView ? summarizeCopy(idea.outputs, 96) : idea.outputs}</p>
              <p><strong>Business Value:</strong> ${executiveView ? summarizeCopy(idea.value, 96) : idea.value}</p>
              <p><strong>Linked KPIs:</strong> ${(executiveView ? idea.linkedKpis.slice(0, 3) : idea.linkedKpis).join(", ") || "Derived from mapped KPIs"}</p>
            </article>
          `,
            )
            .join("")}
        </div>
      </section>

      ${pythonAgenticBlock}<div class="agentic-grid">
        <article class="panel-card">
          <h3>Business Outcome</h3>
          <p>${useCase?.businessOutcome || "Not available in source tab."}</p>
        </article>

        <article class="panel-card">
          <h3>Primary Personas</h3>
          <ul>${listToHtml(useCase?.primaryPersonas ?? [], executiveView ? 4 : 10)}</ul>
        </article>

        <article class="panel-card wide">
          <h3>Source Systems (Inputs)</h3>
          <div class="chip-grid">
            ${(useCase?.inputs ?? []).slice(0, executiveView ? 6 : useCase?.inputs.length).map((item) => `<span class="chip">${item}</span>`).join("") || '<span class="chip">Not available</span>'}
          </div>
        </article>

        <article class="panel-card">
          <h3>Core Transformations</h3>
          <ol>${(useCase?.coreTransformations ?? []).slice(0, executiveView ? 3 : useCase?.coreTransformations.length).map((item) => `<li>${item}</li>`).join("") || "<li>Not available</li>"}</ol>
        </article>

        <article class="panel-card">
          <h3>Data Quality Controls</h3>
          <ul>${listToHtml(useCase?.dataQualityControls ?? [], 8)}</ul>
        </article>

        <article class="panel-card">
          <h3>Refresh & Ownership</h3>
          <p><strong>Ownership:</strong> ${useCase?.ownership || "-"}</p>
          <p><strong>Refresh:</strong> ${useCase?.refreshFrequency || "-"}</p>
          <p><strong>Consumers:</strong> ${(useCase?.consumers ?? []).slice(0, 6).join(", ") || "-"}</p>
        </article>
      </div>

      <section class="table-block">
        <h3>Top KPI Mapping Cards</h3>
        <div class="card-grid">
          ${
            topRows.length
              ? topRows
                  .map(
                    (row) => `
            <article class="mini-card">
              <p>${row.dashboard || "Not Specified"}</p>
              <h4>${row.kpi}</h4>
              <span class="owner-pill ${getOwnerClass(row)}">${getOwnerClass(row).replace("-", " ")}</span>
            </article>
          `,
                  )
                  .join("")
              : '<p class="empty">No mapped KPI cards available.</p>'
          }
        </div>
      </section>
      
    </section>
  `;
};

const renderRecommendationsTab = (
  filteredRows: PersonaMappingRow[],
  _useCase: UseCaseRow | undefined,
  _persona: Persona,
): string => {
  const withoutDescription = filteredRows.filter((row) => !row.description.trim()).length;
  const unspecifiedDash = filteredRows.filter((row) => !row.dashboard.trim()).length;
  const totalRows = filteredRows.length;
  const describedRows = totalRows - withoutDescription;
  const descriptionCoverage = Math.round((describedRows / Math.max(totalRows, 1)) * 100);
  const dashboardCoverage = Math.round(((totalRows - unspecifiedDash) / Math.max(totalRows, 1)) * 100);
  const dqCatalogRows = reportCatalog.filter((row) => {
    const subject = `${row.subjectArea} ${row.oldSubjectArea} ${row.page}`.toLowerCase();
    return subject.includes("data quality") || subject.includes("threshold") || subject.includes("source coverage");
  });
  const dqBlueprints: Record<
    string,
    {
      check: string;
      detail: string;
      source: string;
      rule: string;
      severity: "High" | "Medium";
      priority: "P1" | "P2";
    }
  > = {
    "Data Quality Control Tower": {
      check: "Run DQ sentinel checks by source, entity, and field; capture pass count, fail count, completeness, freshness, and severity.",
      detail:
        "Create a control layer around KPI readiness so blocked KPIs are visible before leadership or agents rely on them. Use issue trend, severity matrix, and exception list to route failures to owners.",
      source: "Supply, demand, skill, hiring, capacity calendar, allocation, and project source feeds.",
      rule: "DQ rules should validate required fields, valid domain values, duplicate records, freshness SLA, orphan records, and KPI calculation prerequisites.",
      severity: "High",
      priority: "P1",
    },
    "Source Coverage & Data Availability": {
      check: "Map each KPI to required source systems, data entities, and mandatory fields; score coverage and availability for every KPI-source dependency.",
      detail:
        "Use the KPIs covered list to decide which KPI reports are feasible now and which need source onboarding or field remediation before dashboard or agent rollout.",
      source: "KPI-source-entity mapping across CDP, HR, Finance, Opportunity, Project, Skill, and RM planning sources.",
      rule: "Every KPI should have a source owner, required entity count, available entity count, missing field count, and readiness status.",
      severity: "High",
      priority: "P1",
    },
    "Threshold & Exception Configuration Report": {
      check: "Standardize threshold values, breach definitions, exception rules, alert flags, rule versions, and rule owners.",
      detail:
        "Many planning KPIs depend on consistent thresholds. Availability buckets, bench aging, opportunity thresholds, and shortage/surplus flags should not vary by report unless explicitly versioned.",
      source: "Threshold configuration reference, DQ exception rules, planning inputs, and operational alert definitions.",
      rule: "Each threshold must have a rule owner, version, effective date, KPI impact, severity, and review cadence.",
      severity: "Medium",
      priority: "P1",
    },
  };
  const dqRecommendations = dqCatalogRows.map((row) => ({
    ...row,
    ...(dqBlueprints[row.page] ?? {
      check: "Validate source completeness, ownership, refresh timing, and exception handling for the covered KPIs.",
      detail: "Use this recommendation to close DQ gaps that affect KPI trust, dashboard readiness, or agentic decision support.",
      source: "Mapped operational source systems and KPI data entities.",
      rule: "Define owner, data entity, field, threshold, severity, and issue routing for each covered KPI.",
      severity: "Medium" as const,
      priority: "P2" as const,
    }),
  }));
  const coveredKpis = unique(dqRecommendations.flatMap((item) => item.kpisCovered));
  const skillCompletenessRows = [
    { sourceSystem: "PSRS", dataEntity: "Resource Profile", field: "Primary Skill", rule: "Required field completeness", severity: "Medium", owner: "Practice Managers", subjectArea: "Skill Inventory", period: "W23", completeness: 91, missing: 126, impactedKpi: "Skill Data Completeness %" },
    { sourceSystem: "PSRS", dataEntity: "Resource Profile", field: "Secondary / Adjacent Skill", rule: "Required field completeness", severity: "High", owner: "Resource Mgmt", subjectArea: "Skill Gap & Bridge", period: "W23", completeness: 69, missing: 482, impactedKpi: "Secondary / Adjacent Skill Coverage %" },
    { sourceSystem: "HCM", dataEntity: "Worker Skill", field: "Proficiency Level", rule: "Valid domain value", severity: "High", owner: "Practice Managers", subjectArea: "Skill Inventory", period: "W24", completeness: 72, missing: 398, impactedKpi: "Proficiency Mix by Skill" },
    { sourceSystem: "Learning", dataEntity: "Certification", field: "Certification Currency", rule: "Freshness SLA", severity: "Medium", owner: "Learning Ops", subjectArea: "Skill Inventory", period: "W24", completeness: 78, missing: 244, impactedKpi: "Certification Currency %" },
    { sourceSystem: "PSRS", dataEntity: "Resource Profile", field: "Last Validated Date", rule: "Freshness SLA", severity: "High", owner: "Resource Mgmt", subjectArea: "Data Quality", period: "W25", completeness: 64, missing: 671, impactedKpi: "Skill Inventory Coverage" },
    { sourceSystem: "CDP", dataEntity: "Skill Taxonomy", field: "Skill Family Mapping", rule: "Reference mapping", severity: "High", owner: "Data Governance", subjectArea: "Skill Taxonomy", period: "W25", completeness: 76, missing: 303, impactedKpi: "Role-to-Skill Mapping Coverage" },
    { sourceSystem: "HCM", dataEntity: "Worker Assignment", field: "Current Role", rule: "Required field completeness", severity: "Medium", owner: "HR Ops", subjectArea: "Skill Gap & Bridge", period: "W25", completeness: 84, missing: 188, impactedKpi: "Redeployment Match Rate %" },
    { sourceSystem: "Learning", dataEntity: "Training Completion", field: "Training Completion Status", rule: "Status consistency", severity: "Low", owner: "Learning Ops", subjectArea: "Skill Gap & Bridge", period: "W25", completeness: 89, missing: 96, impactedKpi: "Learning Recommendation Completion %" },
  ];
  const dqFilterDefinitions = [
    { key: "sourceSystem", label: "Source system" },
    { key: "dataEntity", label: "Data entity" },
    { key: "field", label: "Field" },
    { key: "rule", label: "Rule" },
    { key: "severity", label: "Severity" },
    { key: "owner", label: "Owner" },
    { key: "subjectArea", label: "Subject area" },
    { key: "period", label: "Period" },
  ];
  const getDqValue = (row: (typeof skillCompletenessRows)[number], key: string): string =>
    String(row[key as keyof typeof row] ?? "");
  const filteredSkillRows = skillCompletenessRows.filter((row) =>
    dqFilterDefinitions.every((definition) => {
      const selected = dqSkillCompletenessFilters[definition.key] ?? "All";
      return selected === "All" || getDqValue(row, definition.key) === selected;
    }),
  );
  const filteredReadiness = filteredSkillRows.length
    ? Math.round(filteredSkillRows.reduce((sum, row) => sum + row.completeness, 0) / filteredSkillRows.length)
    : 0;
  const filteredMissing = filteredSkillRows.reduce((sum, row) => sum + row.missing, 0);
  const highSeverityRows = filteredSkillRows.filter((row) => row.severity === "High");
  const periodGroups = unique(skillCompletenessRows.map((row) => row.period)).map((period) => {
    const rows = filteredSkillRows.filter((row) => row.period === period);
    return {
      period,
      value: rows.length ? Math.round(rows.reduce((sum, row) => sum + row.completeness, 0) / rows.length) : 0,
    };
  });
  const fieldGroups = unique(filteredSkillRows.map((row) => row.field)).slice(0, 6).map((field) => {
    const rows = filteredSkillRows.filter((row) => row.field === field);
    return {
      field,
      missing: rows.reduce((sum, row) => sum + row.missing, 0),
      completeness: rows.length ? Math.round(rows.reduce((sum, row) => sum + row.completeness, 0) / rows.length) : 0,
    };
  });
  const maxMissing = Math.max(...fieldGroups.map((item) => item.missing), 1);
  const trendPoints = periodGroups
    .map((item, idx) => {
      const x = 22 + idx * 82;
      const y = 126 - item.value;
      return `${x},${y}`;
    })
    .join(" ");
  const ownerEmailBody = encodeURIComponent(
    `Please review Skill Data Completeness DQ exceptions.\n\nFiltered exceptions:\n${filteredSkillRows
      .map((row) => `- ${row.field} | ${row.sourceSystem}.${row.dataEntity} | ${row.completeness}% complete | ${row.missing} missing | ${row.severity} | Owner: ${row.owner}`)
      .join("\n")}\n\nRequested action: confirm remediation owner, target date, and source-system fix.`,
  );

  return `
    <section class="recommendations-shell">
      <div class="kpi-row">
        <article class="kpi-tile">
          <span>Mapped KPI Rows</span>
          <strong>${totalRows}</strong>
        </article>
        <article class="kpi-tile">
          <span>Description Coverage</span>
          <strong>${descriptionCoverage}%</strong>
        </article>
        <article class="kpi-tile">
          <span>Dashboard Coverage</span>
          <strong>${dashboardCoverage}%</strong>
        </article>
        <article class="kpi-tile">
          <span>DQ KPI Coverage</span>
          <strong>${coveredKpis.length}</strong>
        </article>
      </div>

      <section class="panel-card dq-skill-insight">
        <div class="recommendation-card-head">
          <div>
            <p class="recommendation-eyebrow">Skill Data Completeness</p>
            <h3>DQ Insights, Filters, and Owner Actions</h3>
          </div>
          <span class="dq-priority-pill high">High | P1</span>
        </div>
        <p class="recommendation-note">This section focuses on <strong>Skill Data Completeness %</strong>. It shows which source systems, entities, fields, rules, severities, owners, subject areas, and periods are creating risk for skill gap, redeployment, bridge, and learning KPIs.</p>
        <div class="dq-filter-grid">
          ${dqFilterDefinitions
            .map((definition) => {
              const selected = dqSkillCompletenessFilters[definition.key] ?? "All";
              const values = unique(skillCompletenessRows.map((row) => getDqValue(row, definition.key)));
              return `
                <label>
                  <span>${definition.label}</span>
                  <select data-dq-skill-filter="${definition.key}">
                    <option value="All" ${selected === "All" ? "selected" : ""}>All</option>
                    ${values
                      .map((value) => `<option value="${escapeInlineHtml(value)}" ${selected === value ? "selected" : ""}>${escapeInlineHtml(value)}</option>`)
                      .join("")}
                  </select>
                </label>
              `;
            })
            .join("")}
          <button type="button" class="process-nav-btn dq-clear-btn" data-dq-skill-clear>${labelWithIcon("Clear", "reset", true)}</button>
        </div>
        <div class="dq-skill-summary-grid">
          <article class="kpi-tile"><span>Filtered DQ Records</span><strong>${filteredSkillRows.length}</strong></article>
          <article class="kpi-tile"><span>Readiness Score</span><strong>${filteredReadiness}%</strong></article>
          <article class="kpi-tile"><span>High Severity</span><strong>${highSeverityRows.length}</strong></article>
          <article class="kpi-tile"><span>Missing Values</span><strong>${filteredMissing}</strong></article>
        </div>
        <div class="dq-skill-chart-grid">
          <article class="dq-mini-chart">
            <h4>Completeness Trend by Period</h4>
            <svg viewBox="0 0 286 132" class="dq-trend-svg" role="img" aria-label="Skill completeness trend">
              <line x1="18" y1="118" x2="272" y2="118" class="dq-axis"></line>
              <polyline points="${trendPoints}" class="dq-trend-line"></polyline>
              ${periodGroups
                .map((item, idx) => {
                  const x = 22 + idx * 82;
                  const y = 126 - item.value;
                  return `<circle cx="${x}" cy="${y}" r="4" class="dq-trend-dot"></circle><text x="${x}" y="130">${item.period}</text><text x="${x}" y="${Math.max(y - 8, 12)}">${item.value}%</text>`;
                })
                .join("")}
            </svg>
            <p>Filtered view is currently at ${filteredReadiness}% readiness against a 92% target.</p>
          </article>
          <article class="dq-mini-chart">
            <h4>Missing Values by Field</h4>
            <div class="dq-field-bars">
              ${fieldGroups
                .map(
                  (item) => `
                <div>
                  <span>${item.field}</span>
                  <i><b style="width:${(item.missing / maxMissing) * 100}%"></b></i>
                  <strong>${item.missing}</strong>
                </div>
              `,
                )
                .join("") || `<p class="recommendation-note">No records match the selected filters.</p>`}
            </div>
            <p>Largest missing-value fields should be routed first because they affect matching, bridge, and skill inventory KPIs.</p>
          </article>
        </div>
        <div class="table-wrap dq-skill-table-wrap">
          <table class="mini-table">
            <thead>
              <tr><th>Source System</th><th>Data Entity</th><th>Field</th><th>Rule</th><th>Severity</th><th>Owner</th><th>Subject Area</th><th>Period</th><th>Completeness</th><th>Missing</th><th>Impacted KPI</th></tr>
            </thead>
            <tbody>
              ${filteredSkillRows.length
                ? filteredSkillRows
                    .map(
                      (row) => `
                <tr>
                  <td>${row.sourceSystem}</td>
                  <td>${row.dataEntity}</td>
                  <td>${row.field}</td>
                  <td>${row.rule}</td>
                  <td><span class="dq-priority-pill ${row.severity.toLowerCase()}">${row.severity}</span></td>
                  <td>${row.owner}</td>
                  <td>${row.subjectArea}</td>
                  <td>${row.period}</td>
                  <td>${row.completeness}%</td>
                  <td>${row.missing}</td>
                  <td>${row.impactedKpi}</td>
                </tr>
              `,
                    )
                    .join("")
                : `<tr><td colspan="11">No DQ records match the selected filters.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div class="dq-action-row">
          <a class="process-nav-btn dq-action-link" href="mailto:skill-data-owners@example.com?subject=Skill%20Data%20Completeness%20DQ%20Remediation&body=${ownerEmailBody}">${labelWithIcon("Email Data Owners", "email", true)}</a>
          <button type="button" class="process-nav-btn">${labelWithIcon("Create Remediation Task", "queue", true)}</button>
          <button type="button" class="process-nav-btn">${labelWithIcon("Export Filtered Exceptions", "download", true)}</button>
        </div>
      </section>

    </section>
  `;
};

const useCaseSectionByFamily: Partial<Record<string, keyof UseCaseSectionsMap>> = {
  "supply-vs-demand": "supplyVsDemand",
  "delivery-mix": "deliveryMix",
  "capacity-supply": "capacitySupply",
  "skill-bench-gap": "skillBenchGap",
  "hiring-recruitment": "hiringRecruitment",
  "demand-forecast": "demandForecast",
};

const getDecisionInsightSection = (useCaseFamily: string): UseCaseSectionData | null => {
  const sectionKey = useCaseSectionByFamily[useCaseFamily];
  return sectionKey ? useCaseSections[sectionKey] : null;
};

const getSectionKpiActual = (section: UseCaseSectionData, name: string): number =>
  section.kpis.find((item) => item.name === name)?.sample.actual ?? 0;

const getSectionKpiTarget = (section: UseCaseSectionData, name: string): number =>
  section.kpis.find((item) => item.name === name)?.sample.target ?? 0;

const getDecisionInsightMeta = (useCase: UseCaseRow | undefined) => ({
  inputCount: useCase?.inputs?.length ?? 12,
  qualityControlCount: useCase?.dataQualityControls?.length ?? 3,
});

const buildDecisionInsightIntro = (
  useCaseFamily: string,
  section: UseCaseSectionData | null,
  persona: Persona,
): string => {
  const title = section?.title ?? "this use case";
  const leadIn = isExecutiveView(persona)
    ? "Executive signal view"
    : "Operational warning view";
  switch (useCaseFamily) {
    case "capacity-supply":
      return `${leadIn} for ${title}, using current supply, availability, attrition, and forecast-governance signals.`;
    case "skill-bench-gap":
      return `${leadIn} for ${title}, using skill deficit, bench aging, bridge readiness, and demand-visibility signals.`;
    case "hiring-recruitment":
      return `${leadIn} for ${title}, using hiring need, coverage, cycle-time, and funnel-quality signals.`;
    case "demand-forecast":
      return `${leadIn} for ${title}, using demand build, confidence, forecast accuracy, and capacity-exposure signals.`;
    case "supply-vs-demand":
      return `${leadIn} for ${title}, using coverage ratio, imbalance flags, intervention readiness, and data-completeness signals.`;
    case "delivery-mix":
      return `${leadIn} for ${title}, using mix drift, subcontractor dependency, utilization posture, and rebalance-impact signals.`;
    default:
      return `${leadIn} for ${title}, using the latest KPI, quality, and planning signals.`;
  }
};

const toChartNumber = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const compactChartLabel = (value: string, max = 14): string => {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= max) {
    return normalized;
  }
  return `${normalized.slice(0, max - 1).trimEnd()}...`;
};

const escapeInlineHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatChartValue = (value: number, unit: string): string => {
  const rounded = Number.isInteger(value) ? value : Number(value.toFixed(1));
  const cleanUnit = unit.trim();
  if (!cleanUnit) {
    return `${rounded}`;
  }
  if (cleanUnit === "%") {
    return `${rounded}%`;
  }
  if (cleanUnit === "pts") {
    return `${rounded} pts`;
  }
  return `${rounded}${cleanUnit.startsWith("/") ? cleanUnit : ` ${cleanUnit}`}`;
};

const getDecisionChartRoleExplanation = (chart: DecisionCardChart, role: "main" | "supporting"): string => {
  const prefix = role === "main" ? "Main chart" : "Supporting chart";
  if (chart.kind === "line") {
    const latestIndex = Math.max(chart.labels.length - 1, 0);
    const latestLabel = chart.labels[latestIndex] ?? "latest period";
    const actual = chart.leftSeries[latestIndex] ?? chart.leftSeries.at(-1) ?? 0;
    const target = chart.rightSeries[latestIndex] ?? chart.rightSeries.at(-1) ?? 0;
    const direction = actual >= target ? "above" : "below";
    return `${prefix}: ${chart.title} tracks how ${chart.leftLabel} is moving against ${chart.rightLabel}. At ${latestLabel}, the signal is ${formatChartValue(actual, chart.unit)}, which is ${formatChartValue(Math.abs(actual - target), chart.unit)} ${direction} the comparison line.`;
  }
  if (chart.kind === "compare") {
    const largestGap = chart.rows.reduce(
      (winner: { label: string; gap: number; left: number; right: number }, row) => {
        const gap = Math.abs(row.left - row.right);
        return gap > winner.gap ? { label: row.label, gap, left: row.left, right: row.right } : winner;
      },
      { label: "", gap: -1, left: 0, right: 0 },
    );
    return `${prefix}: ${chart.title} compares ${chart.leftLabel} with ${chart.rightLabel}. The biggest gap is ${largestGap.label || "the leading segment"} at ${formatChartValue(Math.abs(largestGap.left - largestGap.right), chart.unit)}, so that segment is the clearest place to inspect first.`;
  }
  const highest = chart.rows.reduce(
    (winner, row) => (Math.abs(row.value) > Math.abs(winner.value) ? row : winner),
    chart.rows[0] ?? { label: "the leading segment", value: 0 },
  );
  return `${prefix}: ${chart.title} ranks segment values from the current KPI set. The strongest signal is ${highest.label} at ${formatChartValue(highest.value, chart.unit)}, which indicates where the tile's warning is most concentrated.`;
};

const getDecisionTileFocusExplanation = (card: ForesightCard): string => {
  const mainSignal = getDecisionChartRoleExplanation(card.chart, "main");
  const supportSignals = card.supportingCharts
    .map((chart) => getDecisionChartRoleExplanation(chart, "supporting"))
    .join(" ");
  return `${mainSignal}${supportSignals ? ` ${supportSignals}` : ""}`;
};

const getDecisionTilePlainExplanation = (card: ForesightCard): string => {
  const title = card.title.toLowerCase();
  if (title.includes("replacement")) {
    return "This tile is about whether people expected to leave can be replaced quickly enough. If expected exits are higher than the hiring pipeline, the business may not have enough people with the right skills when work is ready to start.";
  }
  if (title.includes("availability")) {
    return "This tile is about the difference between people who appear in the supply forecast and people who are actually free to work. A high pressure signal means capacity exists on paper, but schedules, partial availability, or location constraints may stop it from being usable.";
  }
  if (title.includes("confidence") || title.includes("readiness")) {
    return "This tile is about whether the underlying data is reliable enough to make a decision. It highlights the checks, assumptions, or missing details that should be cleaned up before leaders act on the signal.";
  }
  if (title.includes("hiring") || title.includes("cycle-time")) {
    return "This tile is about whether hiring can close the resource gap in time. It shows where open roles, slow approvals, offer risk, or long hiring cycles could delay planned capacity.";
  }
  if (title.includes("demand") || title.includes("capacity exposure")) {
    return "This tile is about whether future demand is growing faster than the available team can support. It helps identify where unfilled demand could turn into delivery risk or revenue at risk.";
  }
  if (title.includes("skill") || title.includes("bench") || title.includes("bridge")) {
    return "This tile is about matching available people to the skills the business needs. It points out where bench resources, skill gaps, or redeployment options need attention before demand becomes harder to cover.";
  }
  if (title.includes("mix") || title.includes("margin") || title.includes("utilization")) {
    return "This tile is about whether work is being delivered through the intended mix of local, global, and subcontractor capacity. A warning here means the delivery model may be drifting in a way that affects cost, margin, or utilization.";
  }
  if (title.includes("shortage") || title.includes("coverage")) {
    return "This tile is about where demand and supply are out of balance. It helps show which shortages or surpluses are large enough to need action before they affect delivery.";
  }
  return "This tile highlights the main warning signal for the selected subject area. It explains what is changing, what part of the plan is under pressure, and why the team should review it before making the next decision.";
};

const renderDecisionInfoButton = (card: ForesightCard, index: number): string => {
  const tooltipId = `decision-info-${index}`;
  const detailSummary = card.detailSummary ?? card.summary;
  const plainExplanation = getDecisionTilePlainExplanation(card);
  const chartExplanation = getDecisionTileFocusExplanation(card);
  return `
    <div class="foresight-info-wrap">
      <button class="foresight-info-btn" type="button" aria-label="Explain ${escapeInlineHtml(card.title)} tile" aria-describedby="${tooltipId}">i</button>
      <div class="foresight-info-popover" id="${tooltipId}" role="tooltip">
        <strong>${escapeInlineHtml(card.title)}</strong>
        <span>${escapeInlineHtml(plainExplanation)}</span>
        <span><b>Tile headline:</b> ${escapeInlineHtml(card.headline)}</span>
        <span><b>What the charts show:</b> ${escapeInlineHtml(chartExplanation)}</span>
        <span><b>Why it matters:</b> ${escapeInlineHtml(detailSummary)}</span>
      </div>
    </div>
  `;
};

const buildFallbackDecisionChart = (useCase: UseCaseRow | undefined): DecisionCardChart => {
  const inputCount = useCase?.inputs?.length ?? 0;
  const transformations = useCase?.coreTransformations?.length ?? 0;
  const controls = useCase?.dataQualityControls?.length ?? 0;
  return {
    kind: "bar",
    title: "Use Case Signal Snapshot",
    unit: " count",
    rows: [
      { label: "Inputs", value: inputCount },
      { label: "Transforms", value: transformations },
      { label: "Controls", value: controls },
    ],
  };
};

const normalizeStorylineChart = (chart: UseCaseSectionStoryChart | undefined): DecisionCardChart | null => {
  if (!chart) {
    return null;
  }
  if (chart.type === "line") {
    return {
      kind: "line",
      title: chart.title,
      labels: chart.labels.slice(0, 8),
      leftSeries: chart.leftSeries.slice(0, 8).map(toChartNumber),
      rightSeries: chart.rightSeries.slice(0, 8).map(toChartNumber),
      leftLabel: chart.leftLabel ?? "Actual",
      rightLabel: chart.rightLabel ?? "Target",
      unit: chart.unit ?? "",
    };
  }
  if (chart.type === "dual") {
    return {
      kind: "compare",
      title: chart.title,
      unit: chart.unit ?? "",
      leftLabel: chart.leftLabel ?? "Demand",
      rightLabel: chart.rightLabel ?? "Supply",
      rows: chart.rows.slice(0, 6).map((row) => ({
        label: row.label,
        left: toChartNumber(row.demand),
        right: toChartNumber(row.supply),
      })),
    };
  }
  if (chart.type === "stacked-pair") {
    const actualByPool = new Map(chart.actual.map((row) => [row.pool, toChartNumber(row.value)]));
    const targetByPool = new Map(chart.target.map((row) => [row.pool, toChartNumber(row.value)]));
    const pools = Array.from(new Set([...actualByPool.keys(), ...targetByPool.keys()])).slice(0, 6);
    return {
      kind: "compare",
      title: chart.title,
      unit: chart.unit ?? "%",
      leftLabel: "Actual",
      rightLabel: "Target",
      rows: pools.map((pool) => ({
        label: pool,
        left: actualByPool.get(pool) ?? 0,
        right: targetByPool.get(pool) ?? 0,
      })),
    };
  }
  if (chart.type === "compare") {
    const hasTargets = chart.rows.some((row) => row.target !== undefined);
    if (hasTargets) {
      return {
        kind: "compare",
        title: chart.title,
        unit: chart.unit ?? "",
        leftLabel: "Actual",
        rightLabel: "Target",
        rows: chart.rows.slice(0, 6).map((row) => ({
          label: row.label,
          left: toChartNumber(row.actual ?? row.value),
          right: toChartNumber(row.target),
        })),
      };
    }
    return {
      kind: "bar",
      title: chart.title,
      unit: chart.unit ?? "",
      rows: chart.rows.slice(0, 6).map((row) => ({
        label: row.label,
        value: toChartNumber(row.actual ?? row.value),
      })),
    };
  }
  return {
    kind: "bar",
    title: chart.title,
    unit: chart.unit ?? "",
    rows: chart.rows.slice(0, 6).map((row) => ({
      label: row.label,
      value: toChartNumber(row.actual ?? row.value),
    })),
  };
};

const buildKpiTrendCardChart = (section: UseCaseSectionData | null, useCase: UseCaseRow | undefined): DecisionCardChart => {
  if (!section || !section.kpis.length) {
    return buildFallbackDecisionChart(useCase);
  }
  const ranked = [...section.kpis].sort(
    (a, b) => Math.abs(b.sample.actual - b.sample.target) - Math.abs(a.sample.actual - a.sample.target),
  );
  const focus = ranked[0];
  const trend = focus.sample.trend.length ? focus.sample.trend : [focus.sample.actual];
  const labels = trend.map((_, idx) => `P${idx + 1}`);
  return {
    kind: "line",
    title: `${compactChartLabel(focus.name, 34)} trend vs target`,
    labels,
    leftSeries: trend.map(toChartNumber),
    rightSeries: labels.map(() => toChartNumber(focus.sample.target)),
    leftLabel: compactChartLabel(focus.name, 16),
    rightLabel: "Target",
    unit: focus.sample.unit ?? "",
  };
};

const buildKpiActualTargetChart = (section: UseCaseSectionData | null, useCase: UseCaseRow | undefined): DecisionCardChart => {
  if (!section || !section.kpis.length) {
    return buildFallbackDecisionChart(useCase);
  }
  const ranked = [...section.kpis]
    .sort((a, b) => Math.abs(b.sample.actual - b.sample.target) - Math.abs(a.sample.actual - a.sample.target))
    .slice(0, 4);
  return {
    kind: "compare",
    title: "Actual vs target pressure",
    unit: ranked[0]?.sample.unit ?? "",
    leftLabel: "Actual",
    rightLabel: "Target",
    rows: ranked.map((item) => ({
      label: compactChartLabel(item.name, 14),
      left: toChartNumber(item.sample.actual),
      right: toChartNumber(item.sample.target),
    })),
  };
};

const buildKpiVarianceSnapshotChart = (
  section: UseCaseSectionData | null,
  useCase: UseCaseRow | undefined,
): DecisionCardChart => {
  if (!section || !section.kpis.length) {
    return buildFallbackDecisionChart(useCase);
  }
  const ranked = [...section.kpis]
    .map((item) => ({
      label: compactChartLabel(item.name, 14),
      value: Math.round(toChartNumber(item.sample.actual) - toChartNumber(item.sample.target)),
    }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 5);
  return {
    kind: "bar",
    title: "Variance from target",
    unit: section.kpis[0]?.sample.unit ?? "",
    rows: ranked,
  };
};

const getSupportingDecisionCharts = (
  section: UseCaseSectionData | null,
  useCase: UseCaseRow | undefined,
  storyCharts: DecisionCardChart[],
  cardIndex: number,
): DecisionCardChart[] => {
  const supportPool = [
    storyCharts[cardIndex + 1],
    storyCharts[cardIndex + 2],
    buildKpiActualTargetChart(section, useCase),
    buildKpiVarianceSnapshotChart(section, useCase),
    buildKpiTrendCardChart(section, useCase),
  ].filter((chart): chart is DecisionCardChart => Boolean(chart));
  return supportPool.slice(0, 2);
};

const attachDecisionInsightCharts = (
  cards: ForesightCardDraft[],
  section: UseCaseSectionData | null,
  useCase: UseCaseRow | undefined,
): ForesightCard[] => {
  const storyCharts = (section?.storylines ?? [])
    .slice(0, 2)
    .flatMap((storyline) => [storyline.signalChart, storyline.patternChart])
    .map((chart) => normalizeStorylineChart(chart))
    .filter((chart): chart is DecisionCardChart => chart !== null);
  const cardCharts: DecisionCardChart[] = [
    storyCharts[0] ?? buildKpiTrendCardChart(section, useCase),
    storyCharts[1] ?? buildKpiTrendCardChart(section, useCase),
    buildKpiTrendCardChart(section, useCase),
  ];
  return cards.map((card, idx) => ({
    ...card,
    chart: cardCharts[idx] ?? buildFallbackDecisionChart(useCase),
    supportingCharts: getSupportingDecisionCharts(section, useCase, storyCharts, idx),
  }));
};

const decisionChartLinePoints = (values: number[], min: number, max: number): string => {
  const range = Math.max(max - min, 1);
  return values
    .map((value, index) => {
      const x = values.length <= 1 ? 72 : 8 + (index / (values.length - 1)) * 128;
      const y = 56 - ((value - min) / range) * 48;
      return `${x},${y}`;
    })
    .join(" ");
};

const renderDecisionCardChart = (chart: DecisionCardChart): string => {
  if (chart.kind === "line") {
    const values = [...chart.leftSeries, ...chart.rightSeries];
    const min = Math.min(...values, 0);
    const max = Math.max(...values, 0, 1);
    const zeroY = 56 - ((0 - min) / Math.max(max - min, 1)) * 48;
    return `
      <div class="foresight-mini-chart">
        <p class="foresight-mini-title">${chart.title}</p>
        <svg viewBox="0 0 144 58" class="foresight-mini-svg" aria-hidden="true">
          <line x1="8" y1="${zeroY}" x2="136" y2="${zeroY}" class="foresight-mini-zero"></line>
          <polyline points="${decisionChartLinePoints(chart.leftSeries, min, max)}" class="foresight-mini-line-a"></polyline>
          <polyline points="${decisionChartLinePoints(chart.rightSeries, min, max)}" class="foresight-mini-line-b"></polyline>
        </svg>
        <div class="foresight-mini-axis">
          ${chart.labels.map((label) => `<span>${compactChartLabel(label, 8)}</span>`).join("")}
        </div>
        <div class="foresight-mini-legend">
          <span><i class="tone-a"></i>${chart.leftLabel}</span>
          <span><i class="tone-b"></i>${chart.rightLabel}</span>
        </div>
      </div>
    `;
  }

  if (chart.kind === "compare") {
    const all = chart.rows.flatMap((row) => [row.left, row.right]);
    const min = Math.min(...all, 0);
    const max = Math.max(...all, 1);
    const range = Math.max(max - min, 1);
    const zeroY = 56 - ((0 - min) / range) * 48;
    const groupWidth = 124 / Math.max(chart.rows.length, 1);
    return `
      <div class="foresight-mini-chart">
        <p class="foresight-mini-title">${chart.title}</p>
        <svg viewBox="0 0 144 58" class="foresight-mini-svg" aria-hidden="true">
          <line x1="8" y1="${zeroY}" x2="136" y2="${zeroY}" class="foresight-mini-zero"></line>
          ${chart.rows
            .map((row, idx) => {
              const baseX = 10 + idx * groupWidth;
              const leftY = 56 - ((row.left - min) / range) * 48;
              const rightY = 56 - ((row.right - min) / range) * 48;
              const leftHeight = Math.abs(zeroY - leftY);
              const rightHeight = Math.abs(zeroY - rightY);
              const leftRectY = Math.min(leftY, zeroY);
              const rightRectY = Math.min(rightY, zeroY);
              return `
                <rect x="${baseX}" y="${leftRectY}" width="${Math.max(groupWidth * 0.32, 3)}" height="${leftHeight}" class="foresight-mini-bar-a"></rect>
                <rect x="${baseX + groupWidth * 0.38}" y="${rightRectY}" width="${Math.max(groupWidth * 0.32, 3)}" height="${rightHeight}" class="foresight-mini-bar-b"></rect>
              `;
            })
            .join("")}
        </svg>
        <div class="foresight-mini-axis">
          ${chart.rows.map((row) => `<span>${compactChartLabel(row.label, 8)}</span>`).join("")}
        </div>
        <div class="foresight-mini-legend">
          <span><i class="tone-a"></i>${chart.leftLabel}</span>
          <span><i class="tone-b"></i>${chart.rightLabel}</span>
        </div>
      </div>
    `;
  }

  const values = chart.rows.map((row) => row.value);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const range = Math.max(max - min, 1);
  const zeroY = 56 - ((0 - min) / range) * 48;
  const barWidth = 124 / Math.max(chart.rows.length, 1);
  return `
    <div class="foresight-mini-chart">
      <p class="foresight-mini-title">${chart.title}</p>
      <svg viewBox="0 0 144 58" class="foresight-mini-svg" aria-hidden="true">
        <line x1="8" y1="${zeroY}" x2="136" y2="${zeroY}" class="foresight-mini-zero"></line>
        ${chart.rows
          .map((row, idx) => {
            const y = 56 - ((row.value - min) / range) * 48;
            const height = Math.abs(zeroY - y);
            const rectY = Math.min(y, zeroY);
            return `<rect x="${10 + idx * barWidth}" y="${rectY}" width="${Math.max(barWidth * 0.64, 4)}" height="${height}" class="foresight-mini-bar-a"></rect>`;
          })
          .join("")}
      </svg>
      <div class="foresight-mini-axis">
        ${chart.rows.map((row) => `<span>${compactChartLabel(row.label, 8)}</span>`).join("")}
      </div>
      <div class="foresight-mini-legend">
        <span><i class="tone-a"></i>Value (${chart.unit.trim() || "units"})</span>
      </div>
    </div>
  `;
};

const getDecisionChartRows = (chart: DecisionCardChart): Array<{ label: string; actual: number; target: number }> => {
  if (chart.kind === "line") {
    return chart.labels.map((label, idx) => ({
      label,
      actual: chart.leftSeries[idx] ?? 0,
      target: chart.rightSeries[idx] ?? 0,
    }));
  }
  if (chart.kind === "compare") {
    return chart.rows.map((row) => ({
      label: row.label,
      actual: row.left,
      target: row.right,
    }));
  }
  return chart.rows.map((row) => ({
    label: row.label,
    actual: row.value,
    target: Math.round(row.value * 0.9),
  }));
};

const buildDecisionInsightCards = (useCaseFamily: string, useCase: UseCaseRow | undefined): ForesightCardDraft[] => {
  const section = getDecisionInsightSection(useCaseFamily);
  const { inputCount, qualityControlCount } = getDecisionInsightMeta(useCase);
  if (!section) {
    return [
      {
        statusLabel: "Needs Attention",
        title: "Planning Signal Insight",
        headline: `${inputCount} inputs still shape the current planning view`,
        question: "Which assumptions need to be stabilized before the next planning cycle is locked?",
        summary: `${qualityControlCount} quality controls still gate action timing, so decisions should stay anchored to the most stable signals first.`,
      },
      {
        statusLabel: "Needs Attention",
        title: "Execution Risk Insight",
        headline: `${qualityControlCount} controls still influence downstream decisions`,
        question: "Which dependencies should be cleared first so the next action path is reliable?",
        summary: `The current use case is still sensitive to data completeness, planning assumptions, and decision latency in the underlying workflow.`,
      },
      {
        statusLabel: "Needs Attention",
        title: "Confidence Insight",
        headline: `${Math.max(inputCount - qualityControlCount, 1)} signals remain action-relevant today`,
        question: "Which of the remaining stable signals should planners trust first?",
        summary: `Use the most stable KPI clusters first while the remaining planning controls continue to mature.`,
      },
    ];
  }

  switch (useCaseFamily) {
    case "capacity-supply": {
      const supplyForecast = getSectionKpiActual(section, "Supply Forecast");
      const availability = getSectionKpiActual(section, "Availability");
      const confirmedSchedule = getSectionKpiActual(section, "Confirmed Schedule");
      const tentativeAttrition = getSectionKpiActual(section, "Tentative Attrition Forecast");
      const hiringPipeline = getSectionKpiActual(section, "Hiring Pipeline");
      const replacementGap = Math.max(tentativeAttrition - hiringPipeline, 0);
      return [
        {
          statusLabel: "Needs Attention",
          title: "Availability Pressure Insight",
          headline: `${confirmedSchedule} FTE constrained before the next demand wave`,
          question: "Which regions and skill pools need schedule protection before availability slips further below target?",
          summary: `Supply forecast is ${supplyForecast} FTE, but only ${availability} FTE is usable today. Confirmed schedules are locking ${confirmedSchedule} FTE and keeping coverage below target in EMEA and APAC.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Replacement Capacity Insight",
          headline: `${replacementGap} FTE replacement gap in the next 8 weeks`,
          question: "Which specialist roles need cross-skill or hiring action before exits outpace the confirmed pipeline?",
          summary: `Tentative attrition is tracking at ${tentativeAttrition} FTE against a hiring pipeline of ${hiringPipeline} FTE. Cyber and Cloud Data remain the highest-risk replacement clusters.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Forecast Confidence Insight",
          headline: `${qualityControlCount} confidence gates still weaken forecast decisions`,
          question: "Which data and threshold assumptions must be stabilized before planners act on the latest supply signal?",
          summary: `${inputCount} source inputs feed the forecast, but completeness checks, active-vs-bid compliance, and duplicate removal are still gating controls. Partial-availability thresholds remain inconsistent across regions.`,
        },
      ];
    }
    case "skill-bench-gap": {
      const skillGapCount = getSectionKpiActual(section, "Skill Gap Count");
      const skillGapTarget = getSectionKpiTarget(section, "Skill Gap Count");
      const demandVisibility = getSectionKpiActual(section, "Demand Skill Visibility %");
      const demandVisibilityTarget = getSectionKpiTarget(section, "Demand Skill Visibility %");
      const benchAging = getSectionKpiActual(section, "Bench Aging");
      const benchAgingTarget = getSectionKpiTarget(section, "Bench Aging");
      const timeToBridge = getSectionKpiActual(section, "Time-to-Bridge (Days)");
      const bridgeScore = getSectionKpiActual(section, "Bridge Score");
      const redeployMatch = getSectionKpiActual(section, "Redeployment Match Rate %");
      const redeployTarget = getSectionKpiTarget(section, "Redeployment Match Rate %");
      return [
        {
          statusLabel: "Needs Attention",
          title: "Trusted Deficit Insight",
          headline: `${skillGapCount} skill gaps are now concentrated in the most visible demand clusters`,
          question: "Which skills should be prioritized first now that demand visibility is strong enough to trust the deficit?",
          summary: `Skill gap count has climbed to ${skillGapCount} against a target of ${skillGapTarget}, while demand skill visibility is ${demandVisibility}%. The deficit is accumulating in the skill families where demand detail is clearest.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Bench Bridgeability Insight",
          headline: `${benchAging}-day bench aging is outrunning the ${timeToBridge}-day bridge path`,
          question: "Which adjacent bench segments should move first so aging inventory becomes bridgeable supply instead of idle capacity?",
          summary: `Bench aging is ${benchAging} days against a ${benchAgingTarget}-day target, while time-to-bridge is still ${timeToBridge} days and bridge score sits at ${bridgeScore}. Fastest-to-bridge segments should move first.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Skill Visibility Confidence Insight",
          headline: `${Math.max(redeployTarget - redeployMatch, 0)} redeployment match points still block action-ready coverage`,
          question: "Which domains still lack enough role-to-skill clarity to support confident redeploy and bridge decisions?",
          summary: `Redeployment match rate is ${redeployMatch}% against a ${redeployTarget}% target, and demand visibility is still ${Math.max(demandVisibilityTarget - demandVisibility, 0)} points below the action-ready threshold. ${qualityControlCount} planning controls still gate aggressive redeploy action.`,
        },
      ];
    }
    case "hiring-recruitment": {
      const hiringNeed = getSectionKpiActual(section, "Hiring Need");
      const coverageRate = getSectionKpiActual(section, "Hiring Coverage Rate (Plan vs Demand Gap)");
      const coverageTarget = getSectionKpiTarget(section, "Hiring Coverage Rate (Plan vs Demand Gap)");
      const timeToHire = getSectionKpiActual(section, "Time-to-Hire (Days)");
      const timeToHireTarget = getSectionKpiTarget(section, "Time-to-Hire (Days)");
      const requisitionAging = getSectionKpiActual(section, "Requisition Aging");
      const offerAcceptance = getSectionKpiActual(section, "Offer Acceptance Rate %");
      const offerAcceptanceTarget = getSectionKpiTarget(section, "Offer Acceptance Rate %");
      const preJoinAttrition = getSectionKpiActual(section, "Pre-Join Attrition %");
      const preJoinTarget = getSectionKpiTarget(section, "Pre-Join Attrition %");
      return [
        {
          statusLabel: "Needs Attention",
          title: "Residual Hiring Need Insight",
          headline: `${Math.max(coverageTarget - coverageRate, 0)} coverage points still leave ${hiringNeed} roles exposed`,
          question: "Which regions and skill families should absorb requisition volume first after bridge levers are exhausted?",
          summary: `Hiring coverage rate is ${coverageRate}% against a ${coverageTarget}% target while hiring need has climbed to ${hiringNeed} roles. Residual external demand is still concentrated in the same clusters where internal closure is weakest.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Cycle-Time Drag Insight",
          headline: `${timeToHire}-day time-to-hire is adding a ${Math.max(timeToHire - timeToHireTarget, 0)}-day fill delay`,
          question: "Which regions need cycle-time intervention before requisition aging slows supply conversion further?",
          summary: `Time-to-hire has stretched to ${timeToHire} days against a ${timeToHireTarget}-day target, and requisition aging is already ${requisitionAging} days. Slow approval, sourcing, and conversion loops are delaying realized supply in the most constrained regions.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Hiring Execution Confidence Insight",
          headline: `${Math.max(offerAcceptanceTarget - offerAcceptance, 0)} acceptance points and ${Math.max(preJoinAttrition - preJoinTarget, 0)} pre-join points still weaken the plan`,
          question: "Which parts of the funnel need stabilization before planners rely on the current hiring plan as committed coverage?",
          summary: `Offer acceptance is ${offerAcceptance}% against a ${offerAcceptanceTarget}% target, and pre-join attrition has risen to ${preJoinAttrition}%. ${inputCount} hiring inputs still depend on clean funnel updates before coverage can be treated as committed.`,
        },
      ];
    }
    case "demand-forecast": {
      const totalDemand = getSectionKpiActual(section, "Total Demand (FTE)");
      const totalDemandTarget = getSectionKpiTarget(section, "Total Demand (FTE)");
      const demandConfidence = getSectionKpiActual(section, "Demand Confidence Score");
      const demandConfidenceTarget = getSectionKpiTarget(section, "Demand Confidence Score");
      const forecastAccuracy = getSectionKpiActual(section, "Demand Forecast Accuracy");
      const capacityGap = Math.abs(getSectionKpiActual(section, "Demand vs Capacity Gap"));
      const revenueAtRisk = getSectionKpiActual(section, "Revenue at Risk");
      const pipelineCoverage = getSectionKpiActual(section, "Pipeline Coverage Ratio");
      return [
        {
          statusLabel: "Needs Attention",
          title: "Demand Build Pressure Insight",
          headline: `${Math.max(totalDemand - totalDemandTarget, 0)} FTE of incremental demand has built above plan`,
          question: "Which horizons and segments should be pre-positioned first before rising demand outruns confident supply plans?",
          summary: `Total demand has reached ${totalDemand} FTE against a ${totalDemandTarget} target, while demand confidence has slipped to ${demandConfidence}%. The build-up is strongest in longer-horizon demand where the pipeline is least settled.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Capacity Exposure Insight",
          headline: `${capacityGap} FTE of demand is still uncovered by current capacity`,
          question: "Which demand segments create the largest avoidable exposure if the current resource posture is left unchanged?",
          summary: `Demand vs capacity gap is ${capacityGap} FTE and revenue at risk has risen to ${revenueAtRisk}. Exposure is now concentrated in segments where forecast misses create the biggest staffing consequences.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Forecast Confidence Horizon Insight",
          headline: `${Math.max(demandConfidenceTarget - demandConfidence, 0)} confidence points still separate the forecast from action-ready planning`,
          question: "Which assumptions must be recalibrated before the business treats the outer-horizon demand signal as ready to act on?",
          summary: `Demand confidence is ${demandConfidence}% against a ${demandConfidenceTarget}% target, forecast accuracy is ${forecastAccuracy}%, and pipeline coverage ratio is ${pipelineCoverage}%. ${inputCount} pipeline and backlog inputs still need tighter stage discipline.`,
        },
      ];
    }
    case "supply-vs-demand": {
      const supplyDemandRatio = getSectionKpiActual(section, "Supply-Demand Ratio %");
      const supplyDemandTarget = getSectionKpiTarget(section, "Supply-Demand Ratio %");
      const fteGap = Math.abs(getSectionKpiActual(section, "Supply-Demand FTE Gap"));
      const benchmarkVariance = Math.abs(getSectionKpiActual(section, "Benchmark Variance vs Target Ratio"));
      const completeness = getSectionKpiActual(section, "Supply / Demand Data Completeness %");
      const completenessTarget = getSectionKpiTarget(section, "Supply / Demand Data Completeness %");
      const actionableFlags = getSectionKpiActual(section, "Actionable Shortage / Surplus Flag Count");
      const futureImbalance = getSectionKpiActual(section, "Predicted Future Imbalance");
      return [
        {
          statusLabel: "Needs Attention",
          title: "Coverage Deterioration Insight",
          headline: `${fteGap} FTE shortage is now visible in the active plan`,
          question: "Which regions and skill clusters need immediate protection before coverage slips further below target?",
          summary: `Supply-demand ratio is ${supplyDemandRatio}% against a ${supplyDemandTarget}% target, and predicted future imbalance has climbed to ${futureImbalance}. The current gap is no longer diffuse; it is operationally visible in the planning view.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Shortage Concentration Insight",
          headline: `${actionableFlags} shortage / surplus flags now require immediate triage`,
          question: "Which shortage clusters should be triaged first so the largest imbalances do not absorb the next recovery cycle?",
          summary: `Actionable imbalance flags have risen to ${actionableFlags} while benchmark variance remains ${benchmarkVariance} points away from target. The largest pressure still sits in specialist shortage pockets rather than across the whole portfolio.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Intervention Readiness Insight",
          headline: `${Math.max(completenessTarget - completeness, 0)} completeness points still block action-ready intervention`,
          question: "Which data and threshold assumptions need to be stabilized before planners commit to a closure path?",
          summary: `Supply / demand data completeness is ${completeness}% against a ${completenessTarget}% target, and ${qualityControlCount} data-quality controls still gate action timing. Threshold governance is still uneven even where shortage signals are already clear.`,
        },
      ];
    }
    case "delivery-mix": {
      const actualMix = getSectionKpiActual(section, "Actual vs Forecast Delivery Mix");
      const actualMixTarget = getSectionKpiTarget(section, "Actual vs Forecast Delivery Mix");
      const benchmarkVariance = Math.abs(getSectionKpiActual(section, "Benchmark Variance by Delivery Pool"));
      const localMix = getSectionKpiActual(section, "Local vs Exported / Imported Hours %");
      const localMixTarget = getSectionKpiTarget(section, "Local vs Exported / Imported Hours %");
      const globalContribution = getSectionKpiActual(section, "GSE / Global Contribution %");
      const subcontractorContribution = getSectionKpiActual(section, "Subcontractor Contribution %");
      const subcontractorTarget = getSectionKpiTarget(section, "Subcontractor Contribution %");
      const scenarioImpact = getSectionKpiActual(section, "Delivery-Mix Scenario Impact");
      const scenarioImpactTarget = getSectionKpiTarget(section, "Delivery-Mix Scenario Impact");
      return [
        {
          statusLabel: "Needs Attention",
          title: "Mix Drift Insight",
          headline: `${Math.max(actualMixTarget - actualMix, 0)} mix points have drifted away from the intended model`,
          question: "Which delivery pools should be rebalanced first before the operating model drifts further from plan?",
          summary: `Actual vs forecast delivery mix is ${actualMix}% against a ${actualMixTarget}% target, and benchmark variance by delivery pool is ${benchmarkVariance} points off plan. Mix drift is still concentrated in the most cost-sensitive pools.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Margin / Utilization Tradeoff Insight",
          headline: `${subcontractorContribution}% subcontractor contribution is still pressuring margin-sensitive pools`,
          question: "Which delivery pools need rebalance before utilization and margin move further out of plan?",
          summary: `Subcontractor contribution is ${subcontractorContribution}% versus a ${subcontractorTarget}% target while local vs exported / imported hours have slipped to ${localMix}% against ${localMixTarget}%. The current mix is protecting short-term coverage but weakening the intended utilization posture.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Rebalancing Confidence Insight",
          headline: `${Math.max(scenarioImpactTarget - scenarioImpact, 0)} scenario-impact points still separate the mix from plan`,
          question: "Which rebalancing moves are safe to activate without creating new delivery risk?",
          summary: `Delivery-mix scenario impact is ${scenarioImpact} against an ${scenarioImpactTarget} target, and GSE / global contribution is already at ${globalContribution}%. ${qualityControlCount} mix-control checks still gate confident rebalancing decisions.`,
        },
      ];
    }
    default:
      return [
        {
          statusLabel: "Needs Attention",
          title: "Planning Pressure Insight",
          headline: `${section.title} still needs tighter planning control`,
          question: "Which assumptions need to be stabilized before the next decision cycle?",
          summary: `${inputCount} inputs and ${qualityControlCount} controls are still shaping the confidence of this planning view.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Execution Readiness Insight",
          headline: `${section.kpis.length} KPIs are currently shaping this use case`,
          question: "Which KPI clusters should planners trust first when setting priorities?",
          summary: `Start with the clearest warning KPIs and delay lower-confidence intervention until the underlying controls stabilize.`,
        },
        {
          statusLabel: "Needs Attention",
          title: "Confidence Insight",
          headline: `${section.storylines.length} storyline patterns are driving the current warning view`,
          question: "Which storyline should frame the next action decision?",
          summary: `Use the strongest storyline signal first while the remaining planning assumptions continue to mature.`,
        },
      ];
  }
};

const adaptDecisionInsightCards = (
  cards: ForesightCardDraft[],
  persona: Persona,
  useCaseFamily: string,
  section: UseCaseSectionData | null,
): ForesightCardDraft[] => {
  if (!isExecutiveView(persona)) {
    return cards;
  }
  const familyPrompt: Record<string, string> = {
    "capacity-supply": "What capacity decision should leadership prioritize next?",
    "skill-bench-gap": "Where should leadership focus the next bridge investment?",
    "hiring-recruitment": "Which hiring constraint needs executive intervention first?",
    "demand-forecast": "Which demand segment should leadership commit to first?",
    "supply-vs-demand": "Which imbalance needs the next executive action?",
    "delivery-mix": "Which mix shift should leadership approve first?",
  };

  return cards.map((card) => ({
    ...card,
    detailSummary: card.detailSummary ?? card.summary,
    headline: summarizeCopy(roundHeadlineNumbers(card.headline), 54),
    question: familyPrompt[useCaseFamily] ?? `What decision should leadership make next for ${section?.title ?? "this view"}?`,
    summary: summarizeCopy(card.summary, 116),
  }));
};

const renderForesightTab = (useCase: UseCaseRow | undefined, useCaseFamily: string, persona: Persona): string => {
  const section = getDecisionInsightSection(useCaseFamily);
  const cardDrafts = adaptDecisionInsightCards(buildDecisionInsightCards(useCaseFamily, useCase), persona, useCaseFamily, section);
  const cards = attachDecisionInsightCharts(cardDrafts, section, useCase);
  const intro = buildDecisionInsightIntro(useCaseFamily, section, persona);
  const renderForesightDetailPage = (cardIndex: number): string => {
    const card = cards[cardIndex] ?? cards[0];
    const mainRows = getDecisionChartRows(card.chart);
    const supportRows = card.supportingCharts.flatMap((chart) =>
      getDecisionChartRows(chart).slice(0, 4).map((row) => ({ ...row, chartTitle: chart.title })),
    );
    const detailRows = [...mainRows.map((row) => ({ ...row, chartTitle: card.chart.title })), ...supportRows]
      .slice(0, 12)
      .map((row, idx) => {
        const variance = row.actual - row.target;
        return {
          ...row,
          variance,
          owner: ["Resource Mgmt", "Practice Managers", "Delivery", "Talent Acquisition", "Finance"][idx % 5],
          action: variance < -8 ? "Escalate remediation" : variance > 8 ? "Validate upside" : "Monitor next refresh",
          status: variance < -8 ? "At risk" : variance > 8 ? "Ahead" : "Watch",
          recordId: `DI-${useCaseFamily.slice(0, 3).toUpperCase()}-${cardIndex + 1}${String(idx + 1).padStart(2, "0")}`,
        };
      });
    const atRiskCount = detailRows.filter((row) => row.status === "At risk").length;
    const avgVariance = detailRows.length
      ? Math.round(detailRows.reduce((sum, row) => sum + row.variance, 0) / detailRows.length)
      : 0;
    const detailSummary = card.detailSummary ?? card.summary;

    return `
      <section class="simple-tab foresight-detail-page">
        <button type="button" class="subnav-btn foresight-detail-back" data-foresight-detail-back>${labelWithIcon("Back to Decision Insights", "back", true)}</button>
        <section class="table-block foresight-detail-hero">
          <div>
            <p class="analytics-home-eyebrow">Decision Insight Detail</p>
            <h3>${escapeInlineHtml(card.title)}</h3>
            <p>${escapeInlineHtml(getDecisionTilePlainExplanation(card))}</p>
          </div>
          <div class="process-kpi-grid">
            <article class="kpi-tile"><span>Status</span><strong>${escapeInlineHtml(card.statusLabel)}</strong></article>
            <article class="kpi-tile"><span>At-Risk Rows</span><strong>${atRiskCount}</strong></article>
            <article class="kpi-tile"><span>Avg Variance</span><strong>${avgVariance >= 0 ? "+" : ""}${avgVariance}</strong></article>
            <article class="kpi-tile"><span>Mock Records</span><strong>${detailRows.length}</strong></article>
          </div>
        </section>
        <div class="foresight-detail-grid">
          <article class="viz-panel">
            <h3>Main Signal</h3>
            ${renderDecisionCardChart(card.chart)}
          </article>
          <article class="viz-panel">
            <h3>Supporting Signals</h3>
            <div class="foresight-supporting-charts">
              ${card.supportingCharts.map((chart) => renderDecisionCardChart(chart)).join("")}
            </div>
          </article>
          <article class="viz-panel">
            <h3>What This Means</h3>
            <ul class="story-bullets">
              <li>${escapeInlineHtml(card.headline)}</li>
              <li>${escapeInlineHtml(detailSummary)}</li>
              <li>${escapeInlineHtml(getDecisionTileFocusExplanation(card))}</li>
            </ul>
          </article>
        </div>
        <section class="table-block foresight-detail-table-block">
          <h3>Mock Drilldown Data</h3>
          <div class="table-wrap">
            <table class="mini-table foresight-detail-table">
              <thead>
                <tr>
                  <th>Record Id</th>
                  <th>Signal</th>
                  <th>Segment</th>
                  <th>Actual</th>
                  <th>Target</th>
                  <th>Variance</th>
                  <th>Status</th>
                  <th>Owner</th>
                  <th>Recommended Action</th>
                </tr>
              </thead>
              <tbody>
                ${detailRows
                  .map(
                    (row) => `
                  <tr>
                    <td>${row.recordId}</td>
                    <td>${escapeInlineHtml(row.chartTitle)}</td>
                    <td>${escapeInlineHtml(row.label)}</td>
                    <td>${row.actual}</td>
                    <td>${row.target}</td>
                    <td>${row.variance >= 0 ? "+" : ""}${row.variance}</td>
                    <td><span class="action-agent-status ${row.status === "At risk" ? "pending" : row.status === "Ahead" ? "accepted" : "recommended"}">${row.status}</span></td>
                    <td>${row.owner}</td>
                    <td>${row.action}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    `;
  };

  if (persona === "resourceMgmt" && foresightDetailDrilldown?.useCaseFamily === useCaseFamily) {
    return renderForesightDetailPage(foresightDetailDrilldown.cardIndex);
  }

  return `
    <section class="simple-tab foresight-panel">
      <h3>Decision Insights</h3>
      <p class="foresight-panel-copy">${intro}</p>
      <div class="foresight-card-grid">
        ${cards
          .map(
            (card, index) => `
          <article class="foresight-card">
            <div class="foresight-card-topline">
              <span class="alert-pill">${card.statusLabel}</span>
              ${renderDecisionInfoButton(card, index)}
            </div>
            <h4>${card.title}</h4>
            <p class="foresight-card-headline">${card.headline}</p>
            ${renderDecisionCardChart(card.chart)}
            <div class="foresight-supporting-charts">
              ${card.supportingCharts.map((chart) => renderDecisionCardChart(chart)).join("")}
            </div>
            <p class="foresight-card-copy"><strong>Question:</strong> ${card.question}</p>
            <p class="foresight-card-copy"><strong>Summary:</strong> ${card.summary}</p>
            ${
              persona === "resourceMgmt"
                ? `<button type="button" class="process-nav-btn foresight-detail-btn" data-foresight-detail="${useCaseFamily}:${index}">${labelWithIcon("Click here for more details", "analytics", true)}</button>`
                : ""
            }
          </article>
        `,
          )
          .join("")}
      </div>
    </section>
  `;
};

const renderDashboard = (): void => {
  unmountUseCaseSection(activeSectionMount);
  activeSectionMount = null;
  const active = getActiveModel();
  const useCase = active.useCase;
  const personaRows = getRowsForPersona(active.mappingRows, viewPersona).filter(
    (row) => row.dashboard.trim().length > 0,
  );

  const validDashboards = new Set(["all", ...personaRows.map((row) => row.dashboard)]);
  if (!validDashboards.has(dashboardFilter)) {
    dashboardFilter = "all";
  }

  const filteredRows = personaRows.filter((row) => {
    if (dashboardFilter === "all") {
      return true;
    }
    return row.dashboard === dashboardFilter;
  });

  const personaTitle = getPersonaLabel(viewPersona);
  const leftNavOrder: Record<string, number> = {
    "capacity-supply": 0,
    "demand-forecast": 1,
    "hiring-recruitment": 2,
    "skill-bench-gap": 3,
    "supply-vs-demand": 4,
    "delivery-mix": 5,
  };
  const useCaseTabs = models
    .filter((item) => item.title !== "Open Roles Fulfilment")
    .sort((a, b) => {
      const rankA = leftNavOrder[a.family] ?? 99;
      const rankB = leftNavOrder[b.family] ?? 99;
      return rankA - rankB || a.title.localeCompare(b.title);
    })
    .map(
      (item) => `
      <button class="left-nav-item ${item.key === active.key ? "active" : ""}" data-usecase="${item.key}">
        ${labelWithIcon(item.title, getUseCaseIcon(item.family))}
      </button>
    `,
    )
    .join("");

  const primaryTabs: Array<{ key: PrimaryTab; label: string }> =
    viewPersona === "cssEvp"
      ? [
          { key: "foresight", label: "Decision Insights" },
          { key: "analytics", label: "Analytics" },
        ]
      : [
          { key: "foresight", label: "Decision Insights" },
          { key: "analytics", label: "Analytics" },
          { key: "agentic", label: "Agents" },
          { key: "recommendations", label: "DQ Recommendations" },
        ];
  const visiblePrimaryTabKeys = new Set(primaryTabs.map((item) => item.key));
  if (!visiblePrimaryTabKeys.has(activePrimaryTab)) {
    activePrimaryTab = primaryTabs[0]?.key ?? "foresight";
  }

  const topNav = primaryTabs
    .map(
      (item) =>
        `<button class="primary-nav-btn ${activePrimaryTab === item.key ? "active" : ""}" data-tab="${item.key}">${labelWithIcon(item.label, getPrimaryTabIcon(item.key))}</button>`,
    )
    .join("");
  const showAIChat = isAIChatPrimaryTab(activePrimaryTab);
  if (!showAIChat && aiChatState.isOpen) {
    aiChatState = { ...aiChatState, isOpen: false };
  }

  const mainContent =
    activePrimaryTab === "analytics"
      ? renderAnalyticsTab(active.family, filteredRows, personaRows, useCase, getPersonaLabel(viewPersona))
      : activePrimaryTab === "agentic"
        ? renderAgenticTab(active.key, active.family, filteredRows, useCase, viewPersona)
        : activePrimaryTab === "recommendations"
          ? renderRecommendationsTab(filteredRows, useCase, viewPersona)
          : renderForesightTab(useCase, active.family, viewPersona);
  const headerOutcome = sanitizeHeaderOutcome(useCase?.businessOutcome);
  const aiChatMarkup = showAIChat ? renderAIChat(aiChatState) : "";

  app.innerHTML = `
    <main class="template-shell">
      <aside class="left-rail">
        <div class="brand-panel">
          <span class="brand-kicker">Resource Management Analytics</span>
          <h1>Resource Management Portal</h1>
          <p>Oracle-inspired KPI governance, AI/ML orchestration, and agentic decision support in one executive canvas.</p>
          <div class="brand-pulse-row">
            <span>Insight-led</span>
            <span>AI-assisted</span>
            <span>Action-ready</span>
          </div>
        </div>
        <nav class="left-nav">${useCaseTabs}</nav>
        <section class="left-meta">
          <p>Portfolio Lens</p>
          <ul>
            <li>Account persona: ${getPersonaLabel(loginPersona)}</li>
            <li>Viewing as: ${personaTitle}</li>
            <li>Total KPI rows: ${personaRows.length}</li>
            <li>Use Case Inputs: ${useCase?.inputs.length ?? 0}</li>
          </ul>
        </section>
      </aside>

      <section class="main-stage">
        <div class="portal-mini-header">
          <div class="portal-mini-header-copy">
            <span>Executive Resource Analytics</span>
            <strong>${getPersonaLabel(viewPersona)} View</strong>
          </div>
          <div class="portal-mini-header-meta">
            <span>Oracle FY26 inspired</span>
            <span>AI + ML + Agentic</span>
          </div>
        </div>
        <header class="top-head top-head-image" style="--top-head-image: url('${headerImage}');">
          <div class="top-head-copy">
            <span class="top-head-brandline">Resource Management Analytics</span>
            <h2>${active.title}</h2>
            ${headerOutcome ? `<p>${headerOutcome}</p>` : ""}
          </div>
          <div class="session-tools">
            <span class="tag top-head-persona-tag">${getPersonaLabel(viewPersona)}</span>
            <label class="session-select">
              <span>View Persona</span>
              <select id="viewPersonaSelect">
                <option value="cssEvp" ${viewPersona === "cssEvp" ? "selected" : ""}>CSS EVP</option>
                <option value="resourceMgmt" ${viewPersona === "resourceMgmt" ? "selected" : ""}>Resource Mgmt</option>
              </select>
            </label>
            <button class="logout-btn" id="logoutBtn" type="button">${labelWithIcon("Logout", "logout", true)}</button>
          </div>
        </header>

        <div class="primary-nav">${topNav}</div>

        <section class="content-stage ${isPersonaSwitching ? "persona-switching" : ""}">${mainContent}</section>
        <footer class="portal-footer">
          <div class="portal-footer-copy">
            <strong>Resource Management Analytics Portal</strong>
            <span>Unified KPI visibility, scenario intelligence, and guided actioning.</span>
          </div>
          <div class="portal-footer-meta">
            <span>Template cues: Oracle FY26, sustainability, KPI alignment</span>
          </div>
        </footer>
      </section>
    </main>
    ${aiChatMarkup}
  `;

  app.querySelectorAll<HTMLButtonElement>("[data-usecase]").forEach((button) => {
    button.addEventListener("click", () => {
      activeKey = button.dataset.usecase as CanonicalUseCase;
      dashboardFilter = "all";
      selectedSource = "all";
      analyticsKpiQuery = "";
      analyticsSortMode = "mapped";
      analyticsChartMode = "mix";
      analyticsFocusKpi = "all";
      analyticsCatalogPage = "landing";
      analyticsChartDrilldown = null;
      foresightDetailDrilldown = null;
      resetAnalyticsDashboardFilters();
      resetAnalyticsDrilldownFilters();
      capacitySupplyAgenticTab = "open-role-match";
      processStep = 0;
      processScoringRan = false;
      processCandidateActions = {};
      resetActionAgentState();
      resetSupplementalAgentWorkflows();
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      activePrimaryTab = button.dataset.tab as PrimaryTab;
      resetAnalyticsDashboardFilters();
      resetAnalyticsDrilldownFilters();
      analyticsChartDrilldown = null;
      if (activePrimaryTab !== "foresight") {
        foresightDetailDrilldown = null;
      }
      if (activePrimaryTab !== "agentic") {
        capacitySupplyAgenticTab = "open-role-match";
        resetActionAgentState();
        resetSupplementalAgentWorkflows();
      }
      if (!isAIChatPrimaryTab(activePrimaryTab)) {
        aiChatState = { ...aiChatState, isOpen: false };
      }
      renderDashboard();
    });
  });

  const viewPersonaSelect = app.querySelector<HTMLSelectElement>("#viewPersonaSelect");
  viewPersonaSelect?.addEventListener("change", () => {
    const nextPersona = viewPersonaSelect.value as Persona;
    if (nextPersona === viewPersona) {
      return;
    }
    viewPersona = nextPersona;
    dashboardFilter = "all";
    analyticsKpiQuery = "";
    analyticsFocusKpi = "all";
    analyticsCatalogPage = "landing";
    resetAnalyticsDashboardFilters();
    resetAnalyticsDrilldownFilters();
    analyticsChartDrilldown = null;
    foresightDetailDrilldown = null;
    triggerPersonaSwitch();
  });

  const filterSelect = app.querySelector<HTMLSelectElement>("#dashboardFilter");
  filterSelect?.addEventListener("change", () => {
    dashboardFilter = filterSelect.value;
    renderDashboard();
  });

  app.querySelectorAll<HTMLButtonElement>("[data-dash-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      dashboardFilter = button.dataset.dashFilter ?? "all";
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-source]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedSource = button.dataset.source ?? "all";
      renderDashboard();
    });
  });

  const clearFilterBtn = app.querySelector<HTMLButtonElement>("#clearDashboardFilter");
  clearFilterBtn?.addEventListener("click", () => {
    dashboardFilter = "all";
    renderDashboard();
  });

  const kpiSearch = app.querySelector<HTMLInputElement>("#kpiSearch");
  kpiSearch?.addEventListener("input", () => {
    analyticsKpiQuery = kpiSearch.value;
    renderDashboard();
  });

  const kpiSort = app.querySelector<HTMLSelectElement>("#kpiSort");
  kpiSort?.addEventListener("change", () => {
    analyticsSortMode = kpiSort.value as "mapped" | "alpha" | "risk";
    renderDashboard();
  });

  app.querySelectorAll<HTMLButtonElement>("[data-chart-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      analyticsChartMode = button.dataset.chartMode as "mix" | "line" | "bar" | "gauge" | "stacked";
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-focus-kpi]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.focusKpi ?? "all";
      analyticsFocusKpi = analyticsFocusKpi === target ? "all" : target;
      renderDashboard();
    });
  });

  const clearKpiFiltersBtn = app.querySelector<HTMLButtonElement>("#clearKpiFilters");
  clearKpiFiltersBtn?.addEventListener("click", () => {
    analyticsKpiQuery = "";
    analyticsSortMode = "mapped";
    analyticsChartMode = "mix";
    analyticsFocusKpi = "all";
    renderDashboard();
  });

  app.querySelectorAll<HTMLButtonElement>("[data-analytics-page]").forEach((button) => {
    button.addEventListener("click", () => {
      analyticsCatalogPage = button.dataset.analyticsPage ?? "landing";
      resetAnalyticsDashboardFilters();
      resetAnalyticsDrilldownFilters();
      analyticsChartDrilldown = null;
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-analytics-home]").forEach((button) => {
    button.addEventListener("click", () => {
      analyticsCatalogPage = "landing";
      resetAnalyticsDashboardFilters();
      resetAnalyticsDrilldownFilters();
      analyticsChartDrilldown = null;
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-chart-drilldown]").forEach((button) => {
    button.addEventListener("click", () => {
      const [pageKey, chartIndex] = (button.dataset.chartDrilldown ?? "").split(":");
      if (!pageKey) {
        return;
      }
      analyticsChartDrilldown = { pageKey, chartIndex: Number(chartIndex ?? 0) };
      const drilldownKey = `${pageKey}:${Number(chartIndex ?? 0)}`;
      analyticsDrilldownFilters[drilldownKey] = {};
      renderDashboard();
    });
  });

  app.querySelector<HTMLButtonElement>("[data-chart-drilldown-back]")?.addEventListener("click", () => {
    analyticsChartDrilldown = null;
    renderDashboard();
  });

  app.querySelectorAll<HTMLButtonElement>("[data-foresight-detail]").forEach((button) => {
    button.addEventListener("click", () => {
      const [useCaseFamily, cardIndex] = (button.dataset.foresightDetail ?? "").split(":");
      if (!useCaseFamily) {
        return;
      }
      foresightDetailDrilldown = { useCaseFamily, cardIndex: Number(cardIndex ?? 0) };
      renderDashboard();
    });
  });

  app.querySelector<HTMLButtonElement>("[data-foresight-detail-back]")?.addEventListener("click", () => {
    foresightDetailDrilldown = null;
    renderDashboard();
  });

  app.querySelectorAll<HTMLSelectElement>("[data-analytics-dashboard-filter]").forEach((select) => {
    select.addEventListener("change", () => {
      const dimension = select.dataset.analyticsDashboardFilter ?? "";
      if (dimension) {
        analyticsDashboardFilters[dimension] = select.value;
      }
      resetAnalyticsDrilldownFilters();
      analyticsChartDrilldown = null;
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLSelectElement>("[data-analytics-drilldown-filter]").forEach((select) => {
    select.addEventListener("change", () => {
      if (!analyticsChartDrilldown) {
        return;
      }
      const filterKey = select.dataset.analyticsDrilldownFilter ?? "";
      if (!filterKey) {
        return;
      }
      const drilldownStateKey = `${analyticsChartDrilldown.pageKey}:${analyticsChartDrilldown.chartIndex}`;
      const nextFilters = { ...(analyticsDrilldownFilters[drilldownStateKey] ?? {}) };
      if (select.value === "All") {
        delete nextFilters[filterKey];
      } else {
        nextFilters[filterKey] = select.value;
      }
      analyticsDrilldownFilters[drilldownStateKey] = nextFilters;
      renderDashboard();
    });
  });

  app.querySelector<HTMLButtonElement>("[data-analytics-drilldown-clear]")?.addEventListener("click", () => {
    if (!analyticsChartDrilldown) {
      return;
    }
    const drilldownStateKey = `${analyticsChartDrilldown.pageKey}:${analyticsChartDrilldown.chartIndex}`;
    analyticsDrilldownFilters[drilldownStateKey] = {};
    renderDashboard();
  });

  app.querySelectorAll<HTMLSelectElement>("[data-dq-skill-filter]").forEach((select) => {
    select.addEventListener("change", () => {
      const filterKey = select.dataset.dqSkillFilter ?? "";
      if (!filterKey) {
        return;
      }
      if (select.value === "All") {
        delete dqSkillCompletenessFilters[filterKey];
      } else {
        dqSkillCompletenessFilters[filterKey] = select.value;
      }
      renderDashboard();
    });
  });

  app.querySelector<HTMLButtonElement>("[data-dq-skill-clear]")?.addEventListener("click", () => {
    resetDqSkillCompletenessFilters();
    renderDashboard();
  });

  app.querySelectorAll<HTMLButtonElement>("[data-capacity-agentic-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      capacitySupplyAgenticTab = button.dataset.capacityAgenticTab as CapacitySupplyAgenticTab;
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-process-step]").forEach((button) => {
    button.addEventListener("click", () => {
      processStep = Number(button.dataset.processStep ?? 0);
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-process-nav]").forEach((button) => {
    button.addEventListener("click", () => {
      const direction = button.dataset.processNav;
      processStep = direction === "next" ? processStep + 1 : processStep - 1;
      renderDashboard();
    });
  });

  const processRoleSelect = app.querySelector<HTMLSelectElement>("#processRoleSelect");
  processRoleSelect?.addEventListener("change", () => {
    processMockRoleId = processRoleSelect.value;
    processScoringRan = false;
    processCandidateActions = {};
    renderDashboard();
  });

  const runProcessScoring = app.querySelector<HTMLButtonElement>("#runProcessScoring");
  runProcessScoring?.addEventListener("click", () => {
    processScoringRan = true;
    renderDashboard();
  });

  const resetProcessSandbox = app.querySelector<HTMLButtonElement>("#resetProcessSandbox");
  resetProcessSandbox?.addEventListener("click", () => {
    processScoringRan = false;
    processCandidateActions = {};
    renderDashboard();
  });

  app.querySelectorAll<HTMLButtonElement>("[data-candidate-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const candidateId = button.dataset.candidateId ?? "";
      const action = button.dataset.candidateAction as "shortlisted" | "nominated";
      if (candidateId) {
        processCandidateActions[candidateId] = action;
      }
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-action-agent-step]").forEach((button) => {
    button.addEventListener("click", () => {
      actionAgentStep = Number(button.dataset.actionAgentStep ?? 0);
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-action-agent-nav]").forEach((button) => {
    button.addEventListener("click", () => {
      const direction = button.dataset.actionAgentNav;
      actionAgentStep = direction === "next" ? actionAgentStep + 1 : actionAgentStep - 1;
      renderDashboard();
    });
  });

  const actionAgentSignalSelect = app.querySelector<HTMLSelectElement>("#actionAgentSignalSelect");
  actionAgentSignalSelect?.addEventListener("change", () => {
    actionAgentHotspotId = actionAgentSignalSelect.value;
    actionAgentRan = false;
    actionAgentActions = {};
    renderDashboard();
  });

  const actionThresholdProfileSelect = app.querySelector<HTMLSelectElement>("#actionThresholdProfileSelect");
  actionThresholdProfileSelect?.addEventListener("change", () => {
    actionThresholdProfile = actionThresholdProfileSelect.value as ThresholdProfileKey;
    actionAgentRan = false;
    actionAgentActions = {};
    renderDashboard();
  });

  const runActionAgent = app.querySelector<HTMLButtonElement>("#runActionAgent");
  runActionAgent?.addEventListener("click", () => {
    actionAgentRan = true;
    renderDashboard();
  });

  const resetActionAgent = app.querySelector<HTMLButtonElement>("#resetActionAgent");
  resetActionAgent?.addEventListener("click", () => {
    resetActionAgentState();
    renderDashboard();
  });

  app.querySelectorAll<HTMLButtonElement>("[data-agent-queue]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.agentQueue ?? "";
      if (key) {
        actionAgentActions[key] = "queued";
      }
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-agent-workflow-step]").forEach((button) => {
    button.addEventListener("click", () => {
      const family = button.dataset.agentFamily as AgentWorkflowFamily;
      updateAgentWorkflowState(family, { step: Number(button.dataset.agentWorkflowStep ?? 0) });
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-agent-workflow-nav]").forEach((button) => {
    button.addEventListener("click", () => {
      const family = button.dataset.agentFamily as AgentWorkflowFamily;
      const direction = button.dataset.agentWorkflowNav;
      const step = agentWorkflowState[family]?.step ?? 0;
      updateAgentWorkflowState(family, { step: direction === "next" ? step + 1 : step - 1 });
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLSelectElement>("[data-agent-workflow-scenario]").forEach((select) => {
    select.addEventListener("change", () => {
      const family = select.dataset.agentFamily as AgentWorkflowFamily;
      updateAgentWorkflowState(family, {
        scenarioId: select.value,
        ran: false,
        actions: {},
      });
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLSelectElement>("[data-agent-workflow-profile]").forEach((select) => {
    select.addEventListener("change", () => {
      const family = select.dataset.agentFamily as AgentWorkflowFamily;
      updateAgentWorkflowState(family, {
        profileKey: select.value,
        ran: false,
        actions: {},
      });
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-agent-workflow-run]").forEach((button) => {
    button.addEventListener("click", () => {
      const family = button.dataset.agentFamily as AgentWorkflowFamily;
      updateAgentWorkflowState(family, { ran: true });
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-agent-workflow-reset]").forEach((button) => {
    button.addEventListener("click", () => {
      const family = button.dataset.agentFamily as AgentWorkflowFamily;
      resetAgentWorkflowState(family);
      renderDashboard();
    });
  });

  app.querySelectorAll<HTMLButtonElement>("[data-agent-workflow-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const family = button.dataset.agentFamily as AgentWorkflowFamily;
      const key = button.dataset.agentWorkflowAction ?? "";
      if (!key) {
        return;
      }
      updateAgentWorkflowState(family, {
        actions: {
          ...agentWorkflowState[family].actions,
          [key]: family === "delivery-mix" ? "accepted" : "queued",
        },
      });
      renderDashboard();
    });
  });

  const openAIChat = app.querySelector<HTMLButtonElement>("[data-ai-chat-open]");
  openAIChat?.addEventListener("click", () => {
    aiChatState = { ...aiChatState, isOpen: true };
    renderDashboard();
  });

  const closeAIChat = app.querySelector<HTMLButtonElement>("[data-ai-chat-close]");
  closeAIChat?.addEventListener("click", () => {
    aiChatState = { ...aiChatState, isOpen: false };
    renderDashboard();
  });

  const aiChatInput = app.querySelector<HTMLTextAreaElement>("[data-ai-chat-input]");
  const aiChatSend = app.querySelector<HTMLButtonElement>("[data-ai-chat-send]");
  aiChatInput?.addEventListener("input", () => {
    aiChatState = { ...aiChatState, chatDraft: aiChatInput.value };
    if (aiChatSend) {
      aiChatSend.disabled = !aiChatInput.value.trim();
    }
    resizeAIChatInput(aiChatInput);
  });
  aiChatInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      aiChatState = { ...aiChatState, chatDraft: aiChatInput.value };
      sendAIChatMessage();
    }
  });
  aiChatSend?.addEventListener("click", () => {
    aiChatState = { ...aiChatState, chatDraft: aiChatInput?.value ?? aiChatState.chatDraft };
    sendAIChatMessage();
  });

  const sectionMount = app.querySelector<HTMLDivElement>("#useCaseSectionMount");
  if (sectionMount && activePrimaryTab === "analytics" && isMigratedUseCaseFamily(active.family)) {
    activeSectionMount = sectionMount;
    mountUseCaseSection(sectionMount, active.family, viewPersona);
  }

  syncAIChatUI();

  const analyticsTooltip = app.querySelector<HTMLDivElement>("#analyticsTooltip");
  const bindTooltip = (target: HTMLElement, textBuilder: () => string): void => {
    target.addEventListener("mouseenter", (event) => {
      if (!analyticsTooltip) {
        return;
      }
      analyticsTooltip.innerHTML = textBuilder();
      analyticsTooltip.classList.remove("hidden");
      const mouse = event as MouseEvent;
      analyticsTooltip.style.left = `${mouse.clientX + 12}px`;
      analyticsTooltip.style.top = `${mouse.clientY + 12}px`;
    });
    target.addEventListener("mousemove", (event) => {
      if (!analyticsTooltip) {
        return;
      }
      const mouse = event as MouseEvent;
      analyticsTooltip.style.left = `${mouse.clientX + 12}px`;
      analyticsTooltip.style.top = `${mouse.clientY + 12}px`;
    });
    target.addEventListener("mouseleave", () => {
      analyticsTooltip?.classList.add("hidden");
    });
  };

  app.querySelectorAll<HTMLElement>("[data-dash-filter]").forEach((item) => {
    bindTooltip(item, () => {
      const label = item.querySelector<HTMLElement>("span")?.textContent ?? "";
      const impact = item.getAttribute("data-impact") ?? item.querySelector<HTMLElement>("b")?.textContent ?? "0";
      return `<strong>${label}</strong><br/>Impact index: ${impact}<br/>Click to filter`;
    });
  });

  app.querySelectorAll<HTMLElement>("[data-trend-month][data-trend-value][data-trend-type]").forEach((item) => {
    bindTooltip(item, () => {
      const month = item.dataset.trendMonth ?? "";
      const value = item.dataset.trendValue ?? "0";
      const type = item.dataset.trendType ?? "";
      return `<strong>${month}</strong><br/>${type}: ${value}%`;
    });
  });

  app.querySelectorAll<HTMLElement>(".source-row").forEach((item) => {
    bindTooltip(item, () => {
      const source = item.dataset.source ?? "";
      const linked = item.querySelector<HTMLElement>("b")?.textContent ?? "0";
      return `<strong>${source}</strong><br/>Linked KPI rows: ${linked}`;
    });
  });

  app.querySelectorAll<HTMLElement>(".scatter-bubble").forEach((item) => {
    bindTooltip(item, () => {
      const source = item.dataset.bubble ?? "";
      const c = item.dataset.completeness ?? "0";
      const s = item.dataset.consistency ?? "0";
      const t = item.dataset.timeliness ?? "0";
      return `<strong>${source}</strong><br/>Completeness: ${c}%<br/>Consistency: ${s}%<br/>Timeliness: ${t}%`;
    });
  });

  app.querySelectorAll<HTMLElement>(".heat-cell").forEach((item) => {
    bindTooltip(item, () => {
      const label = item.dataset.heatLabel ?? "";
      const metric = item.dataset.heatMetric ?? "";
      const value = item.dataset.heatValue ?? "0";
      return `<strong>${label}</strong><br/>${metric}: ${value}%`;
    });
  });

  app.querySelectorAll<HTMLElement>("[data-transform]").forEach((item) => {
    bindTooltip(item, () => {
      const name = item.dataset.transform ?? "";
      const auto = item.dataset.auto ?? "0";
      const quality = item.dataset.quality ?? "0";
      const cycle = item.dataset.cycle ?? "0";
      const lift = item.dataset.lift ?? "0";
      return `<strong>${name}</strong><br/>Automation: ${auto}%<br/>Quality: ${quality}%<br/>Cycle: ${cycle}h<br/>Lift: ${lift}x`;
    });
  });

  app.querySelectorAll<HTMLElement>("[data-rule]").forEach((item) => {
    bindTooltip(item, () => {
      const rule = item.dataset.rule ?? "";
      const compliance = item.dataset.comp ?? "0";
      const breaches = item.dataset.violations ?? "0";
      const criticality = item.dataset.criticality ?? "0";
      return `<strong>${rule}</strong><br/>Compliance: ${compliance}%<br/>Breaches: ${breaches}<br/>Criticality: ${criticality}%`;
    });
  });

  const logoutBtn = app.querySelector<HTMLButtonElement>("#logoutBtn");
  logoutBtn?.addEventListener("click", () => {
    clearSession();
    resetAIChat();
    resetSupplementalAgentWorkflows();
    resetAnalyticsDashboardFilters();
    resetAnalyticsDrilldownFilters();
    loginPersona = "cssEvp";
    viewPersona = "cssEvp";
    isPersonaSwitching = false;
    window.clearTimeout(personaSwitchTimer);
    renderLogin();
  });
};

const renderLogin = (errorMessage = ""): void => {
  unmountUseCaseSection(activeSectionMount);
  activeSectionMount = null;
  app.innerHTML = `
    <main class="login-shell">
      <section class="login-card">
        <span class="login-kicker">Oracle FY26 Inspired Experience</span>
        <h1>Persona Login</h1>
        <p>Sign in to open a persona-specific dashboard view.</p>
        <form id="loginForm" class="login-form">
          <label>
            Username
            <input id="username" type="text" placeholder="evp.user or rm.user" required />
          </label>
          <label>
            Password
            <input id="password" type="password" placeholder="Enter password" required />
          </label>
          <button type="submit">${labelWithIcon("Login", "login", true)}</button>
          <p class="login-help">Sample users: <code>evp.user / evp123</code>, <code>rm.user / rm123</code></p>
          <p class="login-error ${errorMessage ? "" : "hidden"}">${errorMessage}</p>
        </form>
      </section>
    </main>
  `;

  const form = app.querySelector<HTMLFormElement>("#loginForm");
  const userInput = app.querySelector<HTMLInputElement>("#username");
  const passInput = app.querySelector<HTMLInputElement>("#password");

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = userInput?.value.trim().toLowerCase() ?? "";
    const password = passInput?.value ?? "";

    const matched = loginAccounts.find((item) => item.username === username && item.password === password);
    if (!matched) {
      renderLogin("Invalid credentials. Please use one of the sample persona accounts.");
      return;
    }

    loginPersona = matched.persona;
    viewPersona = matched.persona;
    activePrimaryTab = "foresight";
    dashboardFilter = "all";
    analyticsCatalogPage = "landing";
    resetAnalyticsDashboardFilters();
    resetAnalyticsDrilldownFilters();
    resetAIChat();
    capacitySupplyAgenticTab = "open-role-match";
    processStep = 0;
    processScoringRan = false;
    processCandidateActions = {};
    resetActionAgentState();
    resetSupplementalAgentWorkflows();
    writeSession({ persona: matched.persona, displayName: matched.displayName });
    renderDashboard();
  });
};

const session = readSession();
if (session) {
  loginPersona = session.persona;
  viewPersona = session.persona;
  renderDashboard();
} else {
  renderLogin();
}
