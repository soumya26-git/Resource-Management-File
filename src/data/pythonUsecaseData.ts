export type PythonSubjectArea = "Supply Vs Demand" | "Delivery Mix";

export type PythonPersonaFocus = {
  name: string;
  category: string;
  objective: string;
  inputs: string[];
  sampleOutcome: string;
};

export type PythonWatchItem = {
  label: string;
  value: number;
  aux?: number;
  risk: "critical" | "watch" | "healthy";
};

export type PythonActionItem = {
  title: string;
  owner: string;
  priority: "critical" | "watch" | "healthy";
  recommendation: string;
};

export type PythonSubjectData = {
  subject: PythonSubjectArea;
  trend: { labels: string[]; left: number[]; right: number[]; leftLabel: string; rightLabel: string };
  watchlist: PythonWatchItem[];
  actions: PythonActionItem[];
};

export const pythonSubjectData: Record<PythonSubjectArea, PythonSubjectData> = {
  "Supply Vs Demand": {
    subject: "Supply Vs Demand",
    trend: {
      labels: ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"],
      left: [960, 1010, 1045, 1080, 1115, 1140],
      right: [1015, 1002, 998, 981, 974, 992],
      leftLabel: "Demand",
      rightLabel: "Supply",
    },
    watchlist: [
      { label: "EMEA", value: 89, aux: -62, risk: "critical" },
      { label: "North America", value: 95, aux: -21, risk: "watch" },
      { label: "India", value: 107, aux: 48, risk: "healthy" },
      { label: "APAC", value: 91, aux: -19, risk: "watch" },
    ],
    actions: [
      {
        title: "Close EMEA cloud-engineering shortage",
        owner: "Regional Leaders",
        priority: "critical",
        recommendation: "Run gap-closure simulator with redeploy, subcontract, and hire mix before weekly review.",
      },
      {
        title: "Escalate Q+1 imbalance risk",
        owner: "CSS EVP",
        priority: "critical",
        recommendation: "Trigger action-agent playbook for top shortage clusters and monitor weekly.",
      },
      {
        title: "Tighten benchmark thresholds",
        owner: "GBO",
        priority: "watch",
        recommendation: "Review ratio tolerance bands and align with the next 13-week planning cycle.",
      },
    ],
  },
  "Delivery Mix": {
    subject: "Delivery Mix",
    trend: {
      labels: ["Local", "Inter-Region", "GSE/Global", "Subcontractor"],
      left: [42, 14, 26, 18],
      right: [48, 16, 24, 12],
      leftLabel: "Actual %",
      rightLabel: "Target %",
    },
    watchlist: [
      { label: "Local", value: -6, risk: "critical" },
      { label: "Inter-Region", value: -2, risk: "watch" },
      { label: "GSE/Global", value: 2, risk: "healthy" },
      { label: "Subcontractor", value: 6, risk: "critical" },
    ],
    actions: [
      {
        title: "Reduce subcontractor dependency",
        owner: "Practice Managers",
        priority: "watch",
        recommendation: "Shift low-complexity work back to local pools via rebalancing simulator.",
      },
      {
        title: "Rebalance local vs global contribution",
        owner: "Finance",
        priority: "critical",
        recommendation: "Use optimization model to target margin-safe pool changes before forecast lock.",
      },
      {
        title: "Control export/import dependence",
        owner: "Regional Leaders",
        priority: "watch",
        recommendation: "Run strategy advisor and align sharing to utilization thresholds.",
      },
    ],
  },
};

export const pythonPersonaUseCaseFocus: Record<string, Record<PythonSubjectArea, PythonPersonaFocus[]>> = {
  "CSS EVP": {
    "Supply Vs Demand": [
      {
        name: "Predictive Supply-Demand Risk Score",
        category: "AI/ML",
        objective: "Predicts future imbalance risk from demand timing, attrition, and hiring lead-time signals.",
        inputs: ["Demand Forecast output", "Supply Forecast output", "Hiring pipeline"],
        sampleOutcome: "Produces ranked risk clusters with expected gap impact by horizon.",
      },
      {
        name: "Supply-Demand Action Agent",
        category: "Agentic",
        objective: "Monitors thresholds and recommends redeploy, cross-skill, subcontract, or hire actions.",
        inputs: ["Supply-demand KPI outputs", "Threshold configuration", "Recommendation outputs"],
        sampleOutcome: "Creates a decision-ready action pack with owner and priority.",
      },
    ],
    "Delivery Mix": [
      {
        name: "Delivery Mix Optimization Model",
        category: "AI/ML",
        objective: "Recommends balanced pool mix for margin, growth, and utilization outcomes.",
        inputs: ["PSRS actual/forecast reports", "Finance margin data", "Regional mapping"],
        sampleOutcome: "Generates optimized mix strategy by region and practice.",
      },
      {
        name: "Delivery Mix Strategy Advisor",
        category: "Agentic",
        objective: "Highlights mix-risk patterns and proposes governed rebalancing actions.",
        inputs: ["Delivery mix KPI outputs", "Finance views", "Forecast reports"],
        sampleOutcome: "Produces action sequence with expected business impact.",
      },
    ],
  },
  "Resource Mgmt": {
    "Supply Vs Demand": [
      {
        name: "Supply-Demand Gap Closure Simulator",
        category: "What-if",
        objective: "Simulates closure options using redeploy, cross-skill, subcontract, and hiring levers.",
        inputs: ["Demand Forecast output", "Capacity & Supply Forecast output", "Skill Gap output"],
        sampleOutcome: "Shows closure path by speed, cost, and risk.",
      },
      {
        name: "Supply-Demand Action Agent",
        category: "Agentic",
        objective: "Turns threshold breaches into execution-ready interventions.",
        inputs: ["Supply-demand KPI outputs", "Thresholds", "Planning data"],
        sampleOutcome: "Builds prioritized intervention queue with owners.",
      },
    ],
    "Delivery Mix": [
      {
        name: "Delivery Mix Rebalancing Simulator",
        category: "What-if",
        objective: "Tests pool-shift scenarios and their utilization/margin trade-offs.",
        inputs: ["PSRS actual/forecast reports", "Benchmark data", "Finance data"],
        sampleOutcome: "Provides recommended phased mix shift.",
      },
      {
        name: "Delivery Mix Optimization Model",
        category: "AI/ML",
        objective: "Suggests better pool composition using historical plus forecast behavior.",
        inputs: ["Forecast reports", "Delivery pool definitions", "Margin data"],
        sampleOutcome: "Outputs optimized pool targets with confidence.",
      },
    ],
  },
};
