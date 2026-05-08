export type PersonaMappingRow = {
  useCase: string;
  dashboard: string;
  kpi: string;
  description: string;
  cssEvp: boolean;
  regionalLeaders: boolean;
  gboGlobalRegional: boolean;
  resourceMgmt: boolean;
  practiceManagers: boolean;
  hr: boolean;
  finance: boolean;
  deliveryPm: boolean;
  talentAcquisition: boolean;
  sales: boolean;
};

export type UseCaseRow = {
  useCase: string;
  businessOutcome: string;
  primaryPersonas: string[];
  inputs: string[];
  coreTransformations: string[];
  businessRules: string[];
  kpisMetrics: string[];
  outputs: string[];
  dataModel: string[];
  dataElements: string[];
  dataQualityControls: string[];
  prerequisites: string[];
  ownership: string;
  refreshFrequency: string;
  consumers: string[];
  notes: string;
};

export type KpiDetailRow = {
  subjectArea: string;
  kpi: string;
  description: string;
  constraints: string;
  dataSourceInfo: string;
  tentativeDataEntities: string;
  commentsQuestionAction: string;
  mlOrUiUseCase: string;
  byAttributes: string[];
};

export type DataSourceRow = {
  dataSource: string;
  description: string;
  notes: string;
};

export const personaMapping: PersonaMappingRow[] = [
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L2",
    "kpi": "FTE",
    "description": "Headcount. Employee vs Subco break down",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L2",
    "kpi": "New Joiners",
    "description": "Confirmed joiners with offered approved and confirmed start dates",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L2",
    "kpi": "Hiring Pipeline",
    "description": "where Hiring is on progress. \nOpen positions/requisitions likely to convert into supply.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L2",
    "kpi": "Actual Attrition",
    "description": "People already lost from supply.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L2",
    "kpi": "Tentative Attrition Forecast",
    "description": "Calculate the tentative future Attrition based on certain data points. Have to be a break up of FTE and contractor..\nExpected future exits based on trend or ML logic.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L1",
    "kpi": "Supply",
    "description": "FTE + Contractors + New Joiners + Hiring pipeline - Actual Attrition",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L1",
    "kpi": "Supply Forecast",
    "description": "FTE + Contractors + New Joiners + Hiring pipeline - Tentative Attrition",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L2",
    "kpi": "Confirmed Schedule",
    "description": "Scheduled hours or allocation already committed in PSRS/DMS\nSchedule in PSRS against active project and for a BID project. Consider the open role against active project or a BID project. Need to have a break down as well on active or bid project.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L1",
    "kpi": "Availability",
    "description": "Supply - Confirmed Schedule",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Skill View - L2",
    "kpi": "Availibility by Skill Buckets",
    "description": "Need to define weightage for Expert, Intermediate, Beginer, Discovery to be used in the calculations. Exists in PSRS need to map with other source data as well.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L2",
    "kpi": "Availability - Full, Partial with buckets",
    "description": "Can be full or partial. Need to define standard thresholds for all source data. \nFor Ex: Below 30% is underallocated etc.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L2",
    "kpi": "Availability - billable type",
    "description": "Billable vs Productive vs Non Billable. Can get from Timesheet or schedules data. The categorization is available in PSRS.\nBillable - CO/CI - Timesheet data\nProductive - Productive work/Internal work - Timesheet data\nNon Billable - Training, Admin, Vacation - Timesheet data",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Hiring & Attrition - L2",
    "kpi": "Time to Hire",
    "description": "This parameter can differ country wise depending on how much time it takes. \nThe time between the raising the requisition to hire until the moment the candidate joins.\nNeed to have this parameter to calculate more accurate Hiring Pipeline. Ex: we have 20 requisitions, we can expect these to get closed in certain timeline based on the time to hire parameter and use that to calculate the final hiring pipeline",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Hiring & Attrition - L2",
    "kpi": "Pre Joining Attrition",
    "description": "Based on the historical data we get the actual pre joining attrition and keep an average value as well to calculate more accurate Hiring Pipeline",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Hiring & Attrition - L1",
    "kpi": "Attrition Trend",
    "description": "candidate attrition rows",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Capacity & Utilization - L1",
    "kpi": "Utilisation",
    "description": "",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Capacity & Utilization - L2",
    "kpi": "Bench",
    "description": "Resources below threshold utilization..\nIf candidate has below 25% of util then should be considered on bench. This threshold need to be standardised",
    "cssEvp": false,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Capacity & Utilization - L2",
    "kpi": "Bench Aging",
    "description": "How long a person was reported on bench",
    "cssEvp": false,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "",
    "kpi": "Capacity Planning",
    "description": "without demand this would be inaccurate. Should we do this once we have the demand data  Need to discuss more on this . Open as of now.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": false,
    "resourceMgmt": false,
    "practiceManagers": false,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Skill View - L2",
    "kpi": "Cross Skill",
    "description": "Certain skills are more utilised. People can shift from related skill family.\nAllocation data can give us the skills in demand and the bench and if we can derive a suggestion for  a  candidate who is on bench (or not) who can be cross skilled to another skill which is related to his profile to a certain extent and also in demand.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": false,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Skill View - L2",
    "kpi": "Skill / Domain Heatmap",
    "description": "How many people /headcount we have by Skill, Skill Profile or LOB. How much utlization by Skill",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L2",
    "kpi": "Delivery Mix",
    "description": "Regional ( Inter , Intra Region) /Local, Global, Subco, XLOB\nFrom all delivered hours, under Gary how many people are local, subcontractors, how many are  from GSC, coming from other LOBs. Split on delivered days .",
    "cssEvp": false,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L2",
    "kpi": "Pyramid",
    "description": "FTE By Level",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L2",
    "kpi": "Forecast vs Actual",
    "description": "snapshot view is needed here. Need to capture the forecast and actual snashots for comparisons to be done later.",
    "cssEvp": false,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Supply & Availability - L2",
    "kpi": "Cost of Supply",
    "description": "Total supply cost using rate / DBC data.\nDBC parameter. We have DBC for all emloyees available in PSRS. Cost rates are coming from Finance master data",
    "cssEvp": false,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "",
    "kpi": "Capacity Gap Closure/Aging",
    "description": "It may need demand data. This we can clarify later when we do capacity planning discussion",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": false,
    "resourceMgmt": false,
    "practiceManagers": false,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Hiring & Attrition - L1",
    "kpi": "Attrition Trend",
    "description": "Can be connected to Utlization, complexity of the project, skill, level, region etc and see if what parameters affect the attrition more to understand the cause better.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "",
    "kpi": "Shortage vs Surplus",
    "description": "Gap between supply and demand.\nIt may need demand data. This we can clarify later when we do capacity planning discussion",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": false,
    "resourceMgmt": false,
    "practiceManagers": false,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "Capacity & Utilization - L2",
    "kpi": "Missing Time",
    "description": "Capacity vs Actual Time Gap. There is acapcity defined for each consultant, for that same week what is the actual allocation recorded. If there is a gap in this we need to get this data in details. Not why but need to track the what is the gap.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Capacity & Supply Planning",
    "dashboard": "DQ checks",
    "kpi": "Data Quality checks",
    "description": "Flag the absence of Allocation data\nFlag  the data for completion checks . For ex: 3000 ppl under someone but 200 have not filled the skills yet.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Total Demand (FTE)",
    "description": "Total forecasted demand in FTE after combining confirmed bookings, weighted pipeline, and active backlog burn.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Weighted Pipeline Demand (FTE)",
    "description": "Pipeline demand converted into expected FTE using Pipeline × Win Probability by Stage.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Unweighted Pipeline Demand (FTE)",
    "description": "Full FTE demand from pipeline opportunities without probability reduction.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Confirmed Bookings Demand (FTE)",
    "description": "FTE demand coming from booked / won work.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Active Backlog Burn Demand (FTE)",
    "description": "Demand expected from active backlog based on burn assumptions over time.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Top-Down FTE Demand",
    "description": "High-level FTE estimate derived from Revenue Demand ÷ Avg Bill Rate ÷ Utilisation Target.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Demand by Skill / Level / Region / Month",
    "description": "Time-phased demand split into actual staffing dimensions.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Demand Confidence Score",
    "description": "Confidence rating for demand based on stage, booking maturity, planning completeness, and timing stability.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Pipeline Coverage Ratio",
    "description": "Ratio of pipeline-driven demand coverage across pillars / engagements relative to expected demand or target.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Book-to-Bill Ratio",
    "description": "Compares bookings against revenue / demand burn to show whether incoming work replenishes demand.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Demand vs Capacity Gap",
    "description": "Difference between forecasted demand and available supply/capacity.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Demand Forecast Accuracy",
    "description": "Compares forecasted demand against actual realized demand over time.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Revenue at Risk",
    "description": "Revenue tied to demand that is forecasted but not sufficiently planned or not resourced.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Demand by Project Type",
    "description": "Splits demand into new, extension, backlog, pre-work, post-work, etc.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "% Opportunities Above Threshold with Project Code",
    "description": "Percentage of opportunities above planning threshold (60%, or 40% in some orgs) that have a PFM project code.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "% Forecast Demand with Staff Plan",
    "description": "Share of forecast demand that has a staff plan / role plan attached.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "% Forecast Demand Decomposed to Skill / Level / Region",
    "description": "Share of demand that can be broken into actionable fulfilment dimensions.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Planning Completeness Gap",
    "description": "Gap between total forecast demand and demand that is actually plannable in PSRS/PFM.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Forecasted Opportunities Missing Planning",
    "description": "Count or value of forecasted opportunities that have no project code, no BPW, or no usable staffing plan.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Role-to-Skill Mapping Coverage",
    "description": "Percentage of demand roles successfully mapped into skill families / specializations.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Backlog Completeness",
    "description": "Extent to which active backlog has complete role / resource lines representing future work.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Demand Forecast",
    "dashboard": "",
    "kpi": "Demand Timing Variance",
    "description": "Difference between expected demand timing and actual project start / ramp timing.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": true
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Hiring Need",
    "description": "Net external hiring demand after accounting for supply-demand gap closure options. Used to estimate how many roles actually need hiring action.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Open PIN / Open Requisition by Status",
    "description": "Tracks approved PINs and open requisitions across the recruitment lifecycle to show current hiring inventory and progress.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Hiring Plan vs Actual",
    "description": "Compares planned hires against actual hires delivered over the same period to measure forecast realism and execution performance.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": true,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Time-to-Hire (Days)",
    "description": "Average elapsed time from raising the requisition to the candidate joining.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Offer Acceptance Rate %",
    "description": "Percentage of extended offers that are accepted by candidates.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": false,
    "practiceManagers": false,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Pre-Join Attrition %",
    "description": "Percentage of accepted candidates who do not actually join.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Cost per Hire",
    "description": "Average acquisition cost per hire, used to compare hiring choices and overall recruitment efficiency.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": false,
    "practiceManagers": false,
    "hr": true,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Pyramid Compliance %",
    "description": "Measures how closely the current or planned hiring mix aligns to the ideal level pyramid for that region / practice / LOB.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Hiring Coverage Rate (Plan vs Demand Gap)",
    "description": "Measures how much of the forecasted demand gap is covered by the hiring plan.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": true,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Requisition Aging",
    "description": "Tracks how long requisitions remain open before being closed or filled.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Hiring Type Mix",
    "description": "Breaks planned hiring into new demand hires, replacement / backfill, conversions, internal transfers, and preemptive pipeline building.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": true,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Employee vs Contractor Fill Mix",
    "description": "Shows how much of the hiring plan is expected to be filled through employees versus subcontractors / contractors.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": true,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "dashboard": "",
    "kpi": "Headcount Budget Utilization",
    "description": "Tracks planned or actual hires against the approved annual headcount budget.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": false,
    "practiceManagers": false,
    "hr": true,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Skill Inventory Coverage",
    "description": "Shows how many people exist by primary skill, secondary skill, language, industry, certification, and related competency dimensions.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Secondary / Adjacent Skill Coverage %",
    "description": "Measures the proportion of resources with usable secondary or adjacent skills that could support redeployment or cross-skilling options.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Proficiency Mix by Skill",
    "description": "Distribution of resources by proficiency level for each skill or competency area.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Certification Coverage %",
    "description": "Percentage of the relevant workforce that holds the required certification for a given skill, product, or domain.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Certification Currency %",
    "description": "Shows the percentage of certifications that are currently active versus expired or inactive.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Skill Data Completeness %",
    "description": "Measures whether the underlying skill profile, proficiency, certification, and related fields are populated enough to drive gap analysis.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Skill Gap Count",
    "description": "Counts the number of missing or under-supplied skills relative to demand requirements and open roles.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Demand Skill Visibility %",
    "description": "Percentage of relevant demand or open roles that contain enough skill-level detail to support reliable gap analysis.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Bench Gap %",
    "description": "Measures bench concentration by skill against an expected healthy buffer or benchmark.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Bench Aging",
    "description": "Tracks how long resources remain continuously on the bench within a skill or competency segment.",
    "cssEvp": false,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Bridge Score",
    "description": "Composite score indicating the feasibility of closing a gap through redeployment, cross-skilling, training, or hiring alternatives.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Time-to-Bridge (Days)",
    "description": "Estimated time needed to close a skill gap through upskilling, cross-skilling, or retraining.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Redeployment Match Rate %",
    "description": "Percentage of bench or underutilized resources that have a close enough adjacent-skill match to be redeployed into current demand.",
    "cssEvp": false,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "High / Low Demand Skill Trends",
    "description": "Shows which skills are rising or falling in demand and utilization over recent quarters.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "dashboard": "",
    "kpi": "Learning Recommendation Completion %",
    "description": "Tracks completion progress of recommended training / IDP actions generated from the bridge action plan.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": true,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Open Roles Fulfilment Agent",
    "dashboard": "",
    "kpi": "Open Role Fulfilment Ratio",
    "description": "Measures how many open roles are fulfilled, nominated, overdue, or closed on time versus the total open-role population.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Open Roles Fulfilment Agent",
    "dashboard": "",
    "kpi": "Open Role Recommendation Acceptance %",
    "description": "Tracks the share of agent-proposed candidates that convert into approved nominations or final allocations.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Open Roles Fulfilment Agent",
    "dashboard": "",
    "kpi": "Open Role Rejection Reason Completeness %",
    "description": "Measures the percentage of rejected or expired recommendations that have a structured reason explaining why the candidate was not finally allocated.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Open Roles Fulfilment Agent",
    "dashboard": "",
    "kpi": "Forecast Utilisation %",
    "description": "Projected utilization based on confirmed schedules, proposed nominations, open-role fulfilment assumptions, and planned capacity over the next planning horizon.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Open Roles Fulfilment Agent",
    "dashboard": "",
    "kpi": "Open Roles by Status",
    "description": "Tracks the open-role population by status such as open, proposed / nominated, overdue, filled, and closed.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Open Roles Fulfilment Agent",
    "dashboard": "",
    "kpi": "Open Role Fulfilment Aging",
    "description": "Measures the aging of open roles and proposed matches to show where fulfilment is slowing down or going past due.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Open Roles Fulfilment Agent",
    "dashboard": "",
    "kpi": "Nomination-to-Allocation Conversion %",
    "description": "Measures how many nominated / proposed candidates are eventually converted into final allocations.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Open Roles Fulfilment Agent",
    "dashboard": "",
    "kpi": "No-Match / Escalation Rate",
    "description": "Shows the share of open roles where no suitable internal match is found and the case must escalate to alternate channels such as GSE, cross-region, subcontractor, or hire.",
    "cssEvp": false,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": false,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Supply Vs Demand",
    "dashboard": "",
    "kpi": "Supply-Demand Ratio %",
    "description": "Compares available / effective supply to demand as a ratio or percentage to show whether coverage is within the desired operating band.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Supply Vs Demand",
    "dashboard": "",
    "kpi": "Supply-Demand FTE Gap",
    "description": "Measures the absolute FTE difference between effective supply and forecast demand after schedule commitments are considered.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Supply Vs Demand",
    "dashboard": "",
    "kpi": "Benchmark Variance vs Target Ratio",
    "description": "Measures how far the current supply-demand ratio deviates from the agreed target or benchmark for that organization segment.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Supply Vs Demand",
    "dashboard": "",
    "kpi": "Supply / Demand Data Completeness %",
    "description": "Measures the completeness of critical data elements used in the supply-vs-demand calculation across both supply and demand pipelines.",
    "cssEvp": false,
    "regionalLeaders": false,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": false,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Supply Vs Demand",
    "dashboard": "",
    "kpi": "Actionable Shortage / Surplus Flag Count",
    "description": "Counts the number of shortage or surplus situations that cross the action threshold and therefore require intervention.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Supply Vs Demand",
    "dashboard": "",
    "kpi": "Predicted Future Imbalance",
    "description": "Forecasts where supply-demand imbalance is expected to emerge in the future based on current demand signals and planned supply changes.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": true,
    "sales": false
  },
  {
    "useCase": "Delivery Mix",
    "dashboard": "",
    "kpi": "Actual vs Forecast Delivery Mix",
    "description": "Compares actual delivery-pool usage with forecast delivery mix to show whether the business is moving toward the intended resource mix.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Delivery Mix",
    "dashboard": "",
    "kpi": "Benchmark Variance by Delivery Pool",
    "description": "Measures how far each delivery pool such as local, inter-region, global / GSE, subcontractor, or XLOB is from the benchmark mix target.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Delivery Mix",
    "dashboard": "",
    "kpi": "Local vs Exported / Imported Hours %",
    "description": "Shows how much work is delivered by local resources versus exported / imported capacity across geographies.",
    "cssEvp": false,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": true,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Delivery Mix",
    "dashboard": "",
    "kpi": "GSC / Global Contribution %",
    "description": "Measures the share of delivery performed through GSE / global pool resources.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": true,
    "deliveryPm": false,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Delivery Mix",
    "dashboard": "",
    "kpi": "Subcontractor Contribution %",
    "description": "Measures the share of delivery performed through subcontractor resources.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  },
  {
    "useCase": "Delivery Mix",
    "dashboard": "",
    "kpi": "Delivery-Mix Scenario Impact",
    "description": "Measures the projected impact of changing delivery-pool usage on cost, margin, utilization, bench, and demand coverage.",
    "cssEvp": true,
    "regionalLeaders": true,
    "gboGlobalRegional": true,
    "resourceMgmt": true,
    "practiceManagers": false,
    "hr": false,
    "finance": true,
    "deliveryPm": true,
    "talentAcquisition": false,
    "sales": false
  }
];

export const useCaseData: UseCaseRow[] = [
  {
    "useCase": "Capacity & Supply Forecast",
    "businessOutcome": "",
    "primaryPersonas": [
      "CSS EVP",
      "Regional Leaders",
      "GBO - Global & Regional",
      "Resource Mgmt",
      "Practice Managers",
      "HR",
      "Finance",
      "Delivery / PM",
      "Talent Acquisition"
    ],
    "inputs": [
      "HCM",
      "ORC",
      "HPM",
      "TMS",
      "CRT",
      "PSRS",
      "DMS",
      "PFM",
      "BOAT",
      "Holiday Calander",
      "Capacity Calander",
      "LOA - Assignments"
    ],
    "coreTransformations": [
      "Supply = FTE + New Joiners + Hiring pipeline - Tentative Attrition",
      "Availability = Supply - Confirmed Schedules"
    ],
    "businessRules": [
      "Regional Compliance - GDPR, Worker Council",
      "Skill Buckets - Discovery, Beginner , Intermediate , Expert",
      "Availability - Full, Partial with buckets like 25%, 50%, 75%",
      "Availability - Billable vs Productive Vs Non Billable",
      "Schedule on Active Vs Bid Projects",
      "Language, Certification , Job Profile, Industry, Domain",
      "Global Vs Inter Region Pool",
      "Time to Hire, Pre-Join attrition, Attrition Trend, Emp Vs Subco"
    ],
    "kpisMetrics": [
      "Available Capacity, Utilisation - Billable, productive, work types",
      "Bench, Bench Aging",
      "Capacity Planning / Hiring Needs - Own Vs Subco",
      "Cross Skill",
      "Skill / Domain Heatmap",
      "Delivery Mix - Regional (Inter- Intra Region) / local, Global, Subco, XLOB",
      "Forecast Vs Actual Snapshot / Trends",
      "Cost of Supply",
      "Capacity Gap Closure / Aging",
      "Attrition  - Trends, any relationship with other KPI",
      "Shortage vs Surplus - Indicators",
      "Missing Time - Trends",
      "Capacity VS Actual time - Gap",
      "BY Level, Skill, Domain, Country / Region, Global / Region, Language, Industry, Tenure, Age bucket"
    ],
    "outputs": [
      "Previous Column+",
      "Supply  / Heatmap, Shortage / Surplus, capacity view, UTL, Hiring input",
      "BY Level, Skill, Domain, Country / Region, Global / Region, Language, Industry, Tenure, Age Bucket"
    ],
    "dataModel": [
      "Resource, Assignment, Calendar, Engagement, Hiring, Regional Compliance",
      "Hierarchy, Skill / Domain, Subcontractor"
    ],
    "dataElements": [
      "Resource Basic Detail",
      "Role",
      "Employment Type",
      "Country",
      "Region",
      "Skill",
      "Domain",
      "Level",
      "Project Type",
      "Opp Details / Probability",
      "Calendar",
      "Hiring",
      "Attrition",
      "Resource Past project / Delivery / Industry details",
      "Language",
      "Subco end dates",
      "Certification"
    ],
    "dataQualityControls": [
      "Completeness / Checks on Data elements",
      "process compliance like Project availability Active vs Bid",
      "Duplicate removal"
    ],
    "prerequisites": [
      "Data Element completeness"
    ],
    "ownership": "GBO Team / Resource Mgmt / Regional",
    "refreshFrequency": "Realtime - If not possible Daily",
    "consumers": [
      "CSS EVP",
      "Regional Leaders",
      "GBO - Global & Regional",
      "Resource Mgmt Team incl RMO",
      "Managers",
      "HR",
      "Finance",
      "Delivery / PM"
    ],
    "notes": ""
  },
  {
    "useCase": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "businessOutcome": "Identify skill gaps vs demand requirements and surface bridge actions (redeployment, training, hiring) for bench resources and at-risk roles",
    "primaryPersonas": [
      "HR",
      "Resource Mgmt",
      "Practice Leads",
      "Delivery",
      "Finance",
      "People / Talent Management",
      "Talent Acquisition"
    ],
    "inputs": [
      "HCM",
      "PSRS (Skills Inventory)",
      "DMS",
      "TMS",
      "Capacity Forecast output",
      "Demand Forecast"
    ],
    "coreTransformations": [
      "Skill Gap = Required Skills (from demand / Open Roles) - Available Skills (from supply)",
      "Bench Gap = Bench headcount by skill vs required buffer",
      "Bridge Score =  Redeployment Match/Cross Skill",
      "Lead time / Training Completion Probability",
      "Hiring Lead Time) weighted by cost & urgency"
    ],
    "businessRules": [
      "Skill alignment (consistent skill naming across systems)",
      "Proficiency levels: Discovery, Beginner, Intermediate, Expert",
      "Certification",
      "Bench aging thresholds by level and region",
      "Minimum bench buffer % by practice & inform Stakeholders to balance"
    ],
    "kpisMetrics": [
      "Skill Gap Count by Level / Domain / Region / Country / Qtr (Forcast - Snapshot)",
      "Bench Gap % (actual bench vs Forecast) - Trend Vs Future",
      "Time-to-Bridge (days) by bridge type (upskill/retraning/cross-skill)",
      "Skill Heatmap - surplus vs deficit",
      "Bench Aging by bucket (0-30, 30-60, 60-90, 90+ days) and by skill/pillar/domain & By region",
      "Redeployment Match Rate %",
      "High & Low Demand Skill trends"
    ],
    "outputs": [
      "Skill Gap Dashboard",
      "Bench Redeployment Recommendations",
      "Bridge Action Plan (per resource / role)",
      "Skill Heatmap Report",
      "L&D Demand Signal",
      "BY Level, Skill, Domain, Region"
    ],
    "dataModel": [
      "Resource",
      "Skill / Domain",
      "Demand",
      "Bench",
      "Learning",
      "Assignment"
    ],
    "dataElements": [
      "Resource ID",
      "Current Skills",
      "Proficiency Level",
      "Required Skills (from demand)",
      "Gap Flag",
      "Bench Status",
      "Bench Aging Days",
      "Redeployment Fit Score",
      "Training Plan ID",
      "Bridge Action Type",
      "OU Certificate / Non OU certificate",
      "Learning / OU Learning path",
      "Trainings"
    ],
    "dataQualityControls": [
      "Skill profile completeness checks",
      "Proficiency validation (self-assessment vs manager confirmed)",
      "Bench status accuracy",
      "Duplicate skill entry removal",
      "Gap calculation consistency with demand forecast"
    ],
    "prerequisites": [
      "Skills taxonomy / skills registry",
      "Employee skills profiles (up-to-date in HCM)",
      "Demand skill requirements",
      "OU, L&D catalog and availability",
      "Capacity & demand forecast outputs"
    ],
    "ownership": "GBO Team / Resource Mgmt",
    "refreshFrequency": "Weekly / On-demand (triggered by bench aging threshold breach)",
    "consumers": [
      "Resource Mgmt",
      "Practice Leads",
      "L&D",
      "HR",
      "Delivery Leads",
      "Talent Acquisition",
      "Regional Leaders"
    ],
    "notes": "Skill profiles assumed up-to-date in HCM - often lagging\nProficiency self-assessment accuracy varies significantly\nBridge recommendations dependent on availability and budget\nRedeployment eligibility subject to project manager approval"
  },
  {
    "useCase": "Hiring & Recruitment Forecast",
    "businessOutcome": "Forecast future hiring needs based on demand signals, attrition trends, pyramid targets, and time-to-hire policies to produce a phased hiring plan",
    "primaryPersonas": [
      "Talent Acquisition",
      "HR",
      "Finance",
      "Resource Mgmt",
      "Regional Leaders",
      "CSS EVP",
      "Practice Managers"
    ],
    "inputs": [
      "HCM",
      "HPM",
      "ORC",
      "Capacity Forecast output",
      "Demand Forecast output",
      "Attrition data",
      "PFM",
      "Skill Gap"
    ],
    "coreTransformations": [
      "Hiring Need = Supply Demand Gap -  Redeployment / Cross Skill - Approved Subco - Delivery Mix",
      "Factor - Prejoin Attrition + Lead time to Hire",
      "Pyramid-adjusted hiring need by level and practice",
      "Subco vs FTE split governed by policy thresholds",
      "Phased hiring plan = Hiring Need by month × Time-to-Hire lead time",
      "Adjusted for Pre-join attrition rate and offer decline rate"
    ],
    "businessRules": [
      "Pyramid ratios by practice / region",
      "Time-to-hire SLAs by level and location",
      "FTE vs Subco policy thresholds",
      "Headcount freeze / approval gates",
      "Budget constraints and compensation band compliance",
      "Pre-join attrition adjustments",
      "Employee vs Subco classification rules",
      "Regional Compliance - SA, SG etc"
    ],
    "kpisMetrics": [
      "PIN / Open Requisitions by Status",
      "Hiring Plan vs Actual (volume & timing)",
      "Time-to-Hire (days) by level / region",
      "Offer Accept Rate %",
      "Pre-join Attrition %",
      "Cost-per-Hire",
      "Pyramid Compliance %",
      "Hiring Coverage Rate (plan vs demand gap)",
      "Requisition Aging"
    ],
    "outputs": [
      "Supply Vs Demand Vs Bench Vs Cross Skill Vs Subco Approval",
      "Hiring Plan by Role / Level / Region / Month",
      "Recruiter Workload View",
      "TA Pipeline Dashboard",
      "Headcount Budget Reconciliation",
      "BY Level, Skill, Domain, Region, Time Horizon"
    ],
    "dataModel": [
      "Hiring",
      "Resource",
      "Demand",
      "Pyramid",
      "Attrition",
      "Finance / Budget"
    ],
    "dataElements": [
      "Req ID",
      "Role",
      "Level",
      "Region",
      "Start Date Required",
      "Time-to-Hire estimate",
      "FTE vs Subco flag",
      "Budget Approved",
      "Hiring Status",
      "Source Channel",
      "Linked Demand Opportunity"
    ],
    "dataQualityControls": [
      "Demand-to-hiring traceability (req linked to demand gap)",
      "Duplicate requisition checks",
      "Budget approval validation before req creation",
      "Attrition rate data integrity",
      "Time-to-hire benchmark refresh"
    ],
    "prerequisites": [
      "Approved headcount plan",
      "Pyramid targets by practice / region",
      "Time-to-hire benchmarks by level / region",
      "Compensation bands",
      "Capacity & demand forecast outputs"
    ],
    "ownership": "Talent Acquisition / HR / GBO",
    "refreshFrequency": "Weekly (pipeline); Monthly (plan review)",
    "consumers": [
      "Talent Acquisition",
      "HR",
      "Finance",
      "Regional Leaders",
      "Resource Mgmt",
      "Practice Managers",
      "CSS EVP"
    ],
    "notes": "Time-to-hire varies significantly by region and seniority level\nPre-join attrition not consistently captured in all regions\nPyramid targets may conflict with urgent point-in-time demand\nSubco availability and rate accuracy subject to market conditions"
  },
  {
    "useCase": "Demand Forecast",
    "businessOutcome": "Translate pipeline, bookings, and backlog into a forward-looking resource demand signal by skill, level, and region to drive supply and hiring decisions",
    "primaryPersonas": [
      "Sales",
      "Delivery",
      "Resource Mgmt",
      "Finance",
      "Practice Leaders",
      "GBO / Regional Ops",
      "Regional Leaders",
      "CSS EVP"
    ],
    "inputs": [
      "Sales Cloud / Pipeline",
      "CPQ",
      "PSRS",
      "DMS",
      "epact",
      "ICET",
      "DAS",
      "IPD",
      "BOAT",
      "PFM",
      "OM",
      "Backlog tracker",
      "BPW"
    ],
    "coreTransformations": [
      "Demand (FTE) = Confirmed Bookings + (Pipeline × Win Probability by Stage) + Active Backlog burn",
      "Top Down View for Revenue org (FTE Demand = Revenue Demand ÷ Avg Bill Rate ÷ Utilisation Target)",
      "Also try for Global / Resource Org",
      "Demand phased by Bid Close date &  project start date, ramp curve, and duration (Current Year)",
      "Skill demand decomposed using role-to-skill mapping (Estimation to delivery mapping)",
      "Adjusted for LOB / regional allocation rules"
    ],
    "businessRules": [
      "Pipeline probability thresholds by stage (e.g., Stage ≥ 3 = 60%+)",
      "Booking confirmation lag - Trend (Histroy , region wise, bid win vs start date)",
      "Backlog burn rate assumptions by project type FP / TM / Hyb",
      "By delivery / solution type",
      "Role-to-skill mapping rules (maintained in reference data)",
      "Region / LOB allocation logic",
      "Delivery Mix",
      "Revenue recognition and scheduling policies",
      "Minimum project duration threshold for inclusion"
    ],
    "kpisMetrics": [
      "Total Demand (FTE) by Skill / Level / Region / Month",
      "Demand Confidence Score (weighted by pipeline stage)",
      "Pipeline Coverage Ratio - Cross Piller engagements",
      "Book-to-Bill Ratio - Revenue vs booking",
      "Demand vs Capacity Gap (linked to supply forecast)",
      "Demand Forecast Accuracy (actual vs forecast, lagged)",
      "Revenue at Risk (unresourced demand)",
      "Demand by project type (new, extension, backlog)"
    ],
    "outputs": [
      "Demand Forecast Report by Skill / Level / Region / Time horizon",
      "Supply-Demand Gap view",
      "Sales-to-Delivery Handoff Pack",
      "Rolling 13-week Demand View",
      "BY Level, Skill, Domain, Region, Global / Local, LOB"
    ],
    "dataModel": [
      "Opportunity",
      "Project",
      "Booking",
      "Backlog",
      "Resource Role Mapping",
      "Engagement",
      "Regional Hierarchy"
    ],
    "dataElements": [
      "Opp ID",
      "Stage",
      "Win Probability",
      "Revenue",
      "Start Date",
      "Duration",
      "Required Roles",
      "Skill",
      "Level",
      "Region",
      "Booking Status",
      "Backlog Volume",
      "LOB",
      "Project Type"
    ],
    "dataQualityControls": [
      "Pipeline stage accuracy validation",
      "Duplicate opportunity / booking checks",
      "Booking confirmation integrity",
      "Revenue vs headcount consistency checks",
      "Win probability override governance",
      "Reco between Pipeline value vs the role plan on all opp above 60%"
    ],
    "prerequisites": [
      "CRM data quality and pipeline hygiene",
      "Win rate history by stage / region / LOB",
      "Role-to-skill mapping table",
      "Bill rate / utilisation assumptions",
      "Org hierarchy and LOB definitions"
    ],
    "ownership": "Sales Ops / Delivery / GBO",
    "refreshFrequency": "Weekly (pipeline refresh); Daily (bookings & backlog)",
    "consumers": [
      "Resource Mgmt",
      "Delivery",
      "Finance",
      "Regional Leaders",
      "Practice Managers",
      "Talent Acquisition",
      "CSS EVP"
    ],
    "notes": "Pipeline win probabilities are sales-owner estimates and may be optimistic\nBacklog burn rate varies by project type and client behaviour\nDemand decomposition into skills requires accurate and maintained role-to-skill mapping\nLate-stage deal changes (scope, timing) can cause sudden demand shifts"
  },
  {
    "useCase": "Open Roles Fulfilment Agent\n• Search for skills, roles\n- Map availability, other project needs\n• Soft Allocation",
    "businessOutcome": "Resource Mgmt, Practice Manager, Project Manager, Delivery Leader,  GBO / Regional",
    "primaryPersonas": [
      "PSRS",
      "PFM",
      "DMS",
      "BOAT",
      "HCM"
    ],
    "inputs": [
      "Open Roles Fulfilment",
      "• Search for skills, roles, Map availability, other project needs, Past project details, CV, Industry, Language",
      "• Soft Allocation"
    ],
    "coreTransformations": [
      "Open Role fulfillement = Open role parameter match, available capacity, Past data on project variable - Solution, Delivery, Industry, Skill family, complexity, region, CV",
      "Open role Fulfillment Status - By Period, region, skill, inustry, level"
    ],
    "businessRules": [
      "Open role fulfillement Ratio",
      "Recommendation success factor"
    ],
    "kpisMetrics": [
      "Open role fulfillement reommendations"
    ],
    "outputs": [
      "Open role",
      "Project",
      "Opportunity",
      "Industry",
      "skill",
      "language",
      "profeciency",
      "Past experience"
    ],
    "dataModel": [
      "Open role details",
      "Resource Basic Detail",
      "Role",
      "Employment Type",
      "Country",
      "Region",
      "Skill",
      "Domain",
      "Level",
      "Project Type",
      "Opp Details / Probability",
      "Calendar",
      "Hiring",
      "Attrition",
      "Resource Past project / Delivery / Industry details",
      "Language",
      "Subco end dates",
      "Certification"
    ],
    "dataElements": [
      "Compleness of schedule updates",
      "Open role definition",
      "Skill data"
    ],
    "dataQualityControls": [
      "Data Element completeness"
    ],
    "prerequisites": [
      "Resource Mgmt",
      "Practice Manager",
      "Project Manager",
      "Delivery Leader"
    ],
    "ownership": "Daily update",
    "refreshFrequency": "",
    "consumers": [],
    "notes": ""
  },
  {
    "useCase": "Supply Vs Demand",
    "businessOutcome": "CSS EVP, Regional Leaders, GBO - Global & Regional, Resource Mgmt, Practice Managers, HR, Finance, Delivery / PM, Talent Acquisition",
    "primaryPersonas": [
      "HCM",
      "ORC",
      "HPM",
      "TMS",
      "CRT",
      "PSRS",
      "DMS",
      "PFM",
      "BOAT",
      "Holiday Calander",
      "Capacity Calander",
      "LOA - Assignments"
    ],
    "inputs": [
      "Demand = Demand Forecast ( backlog + Pipeline)",
      "Supply = FTE + New Joiners + Hiring pipeline - Tentative Attrition",
      "Availability = Supply - Confirmed Schedules"
    ],
    "coreTransformations": [
      "Both top down and bottom up approach - At org / region / country / practice / Skill / HR Level",
      "Consider the Key business rule of Availability & Demand forecast use case"
    ],
    "businessRules": [
      "Ratio / Gap across Org / skill / region / month parameter - both forward looking and trend - Prediction for future",
      "* Data completeness highlights on both Demand & Supply",
      "Forward looking should give insights on the improvement info on both supply & demand",
      "Parameterise & flag the ratio",
      "Consider the Key business rule of Availability & Demand forecast use case"
    ],
    "kpisMetrics": [
      "Supply vs Demand across all parameters",
      "Consider the Key business rule of Availability & Demand forecast use case"
    ],
    "outputs": [
      "Resource, Assignment, Calendar, Engagement, Hiring, Regional Compliance",
      "Hierarchy, Skill / Domain, Subcontractor",
      "Opportunity, Project, Booking, Backlog, Resource Role Mapping, Engagement, Regional Hierarchy"
    ],
    "dataModel": [
      "Resource Basic Detail, Role, Employment Type, Country, Region, Skill, Domain, Level, Project Type, Opp Details / Probability,  Calendar, Hiring , Attrition , Resource Past project / Delivery / Industry details,  Language, Subco end dates, Certification",
      "Opp ID, Stage, Win Probability, Revenue, Start Date, Duration, Required Roles, Skill, Level, Region, Booking Status, Backlog Volume, LOB, Project Type"
    ],
    "dataElements": [
      "Compleness of key datapoints"
    ],
    "dataQualityControls": [
      "Data Element completeness"
    ],
    "prerequisites": [
      "EVO",
      "Regional Leaders",
      "GBO / Resource mgmt"
    ],
    "ownership": "Weekly",
    "refreshFrequency": "",
    "consumers": [],
    "notes": ""
  },
  {
    "useCase": "Delivery Mix",
    "businessOutcome": "EVP, Regional Leaders, GBO - Global & Regional, Resource Mgmt, Practice Managers, Finance, Delivery / PM",
    "primaryPersonas": [
      "PFM. PSRS",
      "HCM",
      "BOAT",
      "DMS"
    ],
    "inputs": [
      "Regional view on Delivery mix and showcase optimal delivery mix associated with trend, cost, demand, forecasr",
      "Delivery mix and related KPI like topline, margin, growth plan",
      "Regional resouce controbution to local delivery vs, inter region, intra region - Impact to UTL, sunk cost, growth plan, Re-balance the delivery mix across regional (inter - intra) , global, subco, XLOB."
    ],
    "coreTransformations": [
      "Delivery mix across own, subco, global & XLOB resource. Own can also include Inter & intra reqgion",
      "benchmark ratios for each pool type (e.g., what % should be local vs. inter-region vs. global vs. subco)"
    ],
    "businessRules": [
      "Delivery mix ratio's, trends, forecast",
      "Regional resouce controbution to local delivery vs, inter region, intra region - Impact to UTL, sunk cost, growth plan, Re-balance the delivery mix across regional (inter - intra) , global, subco, XLOB",
      "Scenario on rebalancing usage of delivery pool",
      "Delivery mix - Split & Trend - Region, CLuster, practice, skill",
      "Resource Plan insights - Delivery mix by project"
    ],
    "kpisMetrics": [
      "Optimal delivery mix and action to meet the benchmark ratio"
    ],
    "outputs": [
      "Resoirce Assignment",
      "Projects",
      "Regional Hierarchy",
      "Delivery Pool"
    ],
    "dataModel": [
      "Resource ID",
      "Name",
      "Employment Type (FTE / Subco)",
      "Resource Region",
      "Resource Country",
      "Resource Practice",
      "Level",
      "Skill",
      "Pool Eligibility (Local / Inter-Region / Global / XLOB)",
      "Active Status. Project ID",
      "Client Name",
      "Delivery Region",
      "Delivery Country",
      "Project Status",
      "Start Date",
      "End Date"
    ],
    "dataElements": [
      "Compleness of key datapoints"
    ],
    "dataQualityControls": [
      "Data Element completeness"
    ],
    "prerequisites": [
      "Regional Leaders",
      "GBO / Resource mgmt"
    ],
    "ownership": "Weekly",
    "refreshFrequency": "",
    "consumers": [],
    "notes": ""
  }
];

export const kpiDetails: KpiDetailRow[] = [
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "FTE",
    "description": "Headcount. Employee vs Subco break down",
    "constraints": "Workers Council -Ex: Cannot share the consultant level data, they are excluded from the totals as well.\nGDPR - None of the EU data would be shared without their consent. Ex: the EU consultant CV should be shared without their consent. Can choose to either upload or not. Can be used only internally we can add the Oracle Internal Tag as well to simplfy.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Employee Data,Contractor Data",
    "commentsQuestionAction": "Documentation to be given for constraints.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "Language",
      "Certification",
      "Job Profile - Combination of skill and role. Need to normalize the skill and job profile data from all systems",
      "Industry",
      "Domain - Pillar . Part of Job Profile",
      "Global,Region, Inter Region",
      "Emp Type - Emp Vs Subco",
      "Skill",
      "Skill Buckets",
      "Level",
      "Country/Region",
      "Tenure",
      "Age Bucket",
      "Work Types - Billable , productive, non billable types"
    ]
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "New Joiners",
    "description": "Confirmed joiners with offered approved and confirmed start dates",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Recruitment data, Employee Data",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Hiring Pipeline",
    "description": "where Hiring is on progress. \nOpen positions/requisitions likely to convert into supply.",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Recruitment data,Recruiting Stage History",
    "commentsQuestionAction": "Rule - likely to convert to supply",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Actual Attrition",
    "description": "People already lost from supply.",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Attrition Data (from HCM)",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Tentative Attrition Forecast",
    "description": "Calculate the tentative future Attrition based on certain data points. Have to be a break up of FTE and contractor..\nExpected future exits based on trend or ML logic.",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Attrition Data (from HCM)",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "ML use case - Tentative Attrition Forecast - next 3 to 6 months what could be my tentative attrition even if I don't have actual data. Current quarter and next 2 quarters. Can show actual attrition and forecasted which will be calculated based on the parameters considered.",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Supply",
    "description": "FTE + Contractors + New Joiners + Hiring pipeline - Actual Attrition",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Employee Data,Contractor Data, Recruitment data, Attrition Data",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Supply Forecast",
    "description": "FTE + Contractors + New Joiners + Hiring pipeline - Tentative Attrition",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Same as Supply + Attrition forecast inputs",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "ML use case - Tentative Supply Forecast - need to see the supply forecast for next 3 to 6 months",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Confirmed Schedule",
    "description": "Scheduled hours or allocation already committed in PSRS/DMS\nSchedule in PSRS against active project and for a BID project. Consider the open role against active project or a BID project. Need to have a break down as well on active or bid project.",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Allocation Data\nCustomer/Engagement/Project Hierarchy\nDemand / Open Roles",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Availability",
    "description": "Supply - Confirmed Schedule",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Employee Data\nContractor Data\nAllocation Data\nCapacity Calendar data\nHoliday Calendar / Calendar\nAbsence / Leave Calendar  (if LOA not sufficient)",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Skill Buckets",
    "description": "Need to define weightage for Expert, Intermediate, Beginer, Discovery to be used in the calculations. Exists in PSRS need to map with other source data as well.\nCan show top 10",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Skill Profile data\nSkill Taxonomy Master",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Availability - Full, Partial with buckets",
    "description": "Can be full or partial. Need to define standard thresholds for all source data. \nFor Ex: Below 30% is underallocated etc.",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Allocation Data + Capacity Calendar data\nThreshold Configuration",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "Can there be a user defined dynamic rule",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Availability - billable type",
    "description": "Billable vs Productive vs Non Billable. Can get from Timesheet or schedules data. The categorization is available in PSRS.\nBillable - CO/CI - Timesheet data\nProductive - Productive work/Internal work - Timesheet data\nNon Billable - Training, Admin, Vacation - Timesheet data",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Time sheet Data",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Time to Hire",
    "description": "This parameter can differ country wise depending on how much time it takes. \nThe time between the raising the requisition to hire until the moment the candidate joins.\nNeed to have this parameter to calculate more accurate Hiring Pipeline. Ex: we have 20 requisitions, we can expect these to get closed in certain timeline based on the time to hire parameter and use that to calculate the final hiring pipeline",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Recruitment data",
    "commentsQuestionAction": "Dam will get back on this id ORC has this data",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Pre Joining Attrition",
    "description": "Based on the historical data we get the actual pre joining attrition and keep an average value as well to calculate more accurate Hiring Pipeline",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Recruitment data",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Attrition Trend",
    "description": "candidate attrition rows. Also Can be connected to Utlization, complexity of the project, skill, level, region etc and see if what parameters affect the attrition more to understand the cause better.",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Allocation Data",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "ML Use Case - Which parameters affect the Attrition",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Utilisation",
    "description": "",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Time sheet Data",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Bench",
    "description": "Resources below threshold utilization..\nIf candidate has below 25% of util then should be considered on bench. This threshold need to be standardised",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Time sheet Data",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Bench Aging",
    "description": "How long a person was reported on bench",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Time sheet Data",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Capacity Planning",
    "description": "without demand this would be inaccurate. Should we do this once we have the demand data  Need to discuss more on this . Open as of now.",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Forecast / Capacity Plan",
    "commentsQuestionAction": "Open as of now.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Cross Skill suggestions",
    "description": "Certain skills are more utilised. People can shift from related skill family.\nAllocation data can give us the skills in demand and the bench and if we can derive a suggestion for  a  candidate who is on bench (or not) who can be cross skilled to another skill which is related to his profile to a certain extent and also in demand.",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Skill Profile data\nJob Profile\nSkill Distance / Family Mapping output",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "LLM Use Case - LLM can provide the suggestion on the cross skilling part based on the skill matching of the candidate and  based on the most used skills requirement from  the allocations.",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Skill / Domain Heatmap",
    "description": "How many people /headcount we have by Skill, Skill Profile or LOB. How much utlization by Skill",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Skill Profile data\nEmployee Data\nTime sheet Data",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Delivery Mix",
    "description": "Regional ( Inter , Intra Region) /Local, Global, Subco, XLOB\nFrom all delivered hours, under Gary how many people are local, subcontractors, how many are  from GSC, coming from other LOBs. Split on delivered days .",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Time sheet Data\nGeo Hierarchy\nOrg Hierarchy\nWork Location / Delivery Location",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Forecast vs Actual",
    "description": "snapshot view is needed here. Need to capture the forecast and actual snashots for comparisons to be done later. \nbeginning of the quarter data can be taken as snapshot - 13th of first month can be taken for",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Forecast Snapshot Fact \nTime sheet Data",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Cost of Supply",
    "description": "Total supply cost using rate / DBC data.\nDBC parameter. We have DBC for all emloyees available in PSRS. Cost rates are coming from Finance master data",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Finance Cost Rates\nCurrency FX Rates \nCost Rate Rule/Rate Card Mapping",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Capacity Gap Closure/Aging",
    "description": "It may need demand data. This we can clarify later when we do capacity planning discussion",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand / Open Roles",
    "commentsQuestionAction": "Open as of now.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Shortage vs Surplus",
    "description": "Gap between supply and demand.\nIt may need demand data. This we can clarify later when we do capacity planning discussion",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Forecast / Open Demand",
    "commentsQuestionAction": "Open as of now.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Missing Time",
    "description": "Capacity vs Actual Time Gap. There is acapcity defined for each consultant, for that same week what is the actual allocation recorded. If there is a gap in this we need to get this data in details. Not why but need to track the what is the gap.",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Capacity Calendar data\nTime sheet Data\nTimesheet Submission Status",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Capacity & Supply Forecast",
    "kpi": "Data Quality checks",
    "description": "Flag  the data for completion checks . For ex: 3000 ppl under someone but 200 have not filled the skills yet.",
    "constraints": "",
    "dataSourceInfo": "",
    "tentativeDataEntities": "DQ Exceptions Log \nAllocation Data\nSkill Profile data\nEmployee Data",
    "commentsQuestionAction": "",
    "mlOrUiUseCase": "Flag the absence of Allocation data",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Total Demand (FTE)",
    "description": "Total forecasted demand in FTE after combining confirmed bookings, weighted pipeline, and active backlog burn.",
    "constraints": "Must apply stage-based probability, backlog burn assumptions, project start timing, and minimum duration rules.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity, Booking, Project, Backlog",
    "commentsQuestionAction": "Core anchor KPI. Best shown by Skill, Level, Region, Month, LOB.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Weighted Pipeline Demand (FTE)",
    "description": "Pipeline demand converted into expected FTE using Pipeline × Win Probability by Stage.",
    "constraints": "Win probability must come from CRM; thresholds differ by org (40% vs 60% planning behavior).",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity",
    "commentsQuestionAction": "Meeting note: keep both weighted and unweighted views.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Unweighted Pipeline Demand (FTE)",
    "description": "Full FTE demand from pipeline opportunities without probability reduction.",
    "constraints": "Useful only as a max-exposure view; should not be treated as committed demand.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity",
    "commentsQuestionAction": "Meeting note: useful for “maximum gap” scenario in supply vs demand.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Confirmed Bookings Demand (FTE)",
    "description": "FTE demand coming from booked / won work.",
    "constraints": "Booking confirmation lag and revenue recognition rules may delay when it should enter the forecast.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Booking, Project",
    "commentsQuestionAction": "More reliable than pipeline; should be separated from probable demand.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Active Backlog Burn Demand (FTE)",
    "description": "Demand expected from active backlog based on burn assumptions over time.",
    "constraints": "Depends on project status being won + active, burn-rate assumptions, and project type (FP, TM, Hybrid).",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Backlog, Active Project",
    "commentsQuestionAction": "Meeting note: backlog is not just open roles; staffed and unstaffed demand both count.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Top-Down FTE Demand",
    "description": "High-level FTE estimate derived from Revenue Demand ÷ Avg Bill Rate ÷ Utilisation Target.",
    "constraints": "Not exact staffing math; sensitive to bill-rate and utilisation assumptions.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Revenue Plan, Demand Summary",
    "commentsQuestionAction": "Useful for leadership and finance alignment, not enough for skill-level fulfilment on its own.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Demand by Skill / Level / Region / Month",
    "description": "Time-phased demand split into actual staffing dimensions.",
    "constraints": "Requires reliable role-to-skill mapping and start-date/ramp logic.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity Role, Skill Mapping, Region Hierarchy",
    "commentsQuestionAction": "This is the most actionable operational KPI for RM and TA.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Demand Confidence Score",
    "description": "Confidence rating for demand based on stage, booking maturity, planning completeness, and timing stability.",
    "constraints": "Must distinguish early pipeline from project-coded/planned demand; score logic needs governance.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity, Project, Planning Record",
    "commentsQuestionAction": "Workbook mentions weighted confidence; meeting notes suggest adding planning completeness into the score.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Pipeline Coverage Ratio",
    "description": "Ratio of pipeline-driven demand coverage across pillars / engagements relative to expected demand or target.",
    "constraints": "Needs consistent definition of included pipeline stages and cross-pillar tagging.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity, Engagement, LOB",
    "commentsQuestionAction": "The workbook notes “Cross Pillar engagements”; define numerator and denominator clearly before rollout.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Book-to-Bill Ratio",
    "description": "Compares bookings against revenue / demand burn to show whether incoming work replenishes demand.",
    "constraints": "Timing alignment matters; revenue and booking periods must match.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Booking, Revenue, Project",
    "commentsQuestionAction": "Good leadership KPI, but accounting timing can distort short-term trends.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Demand vs Capacity Gap",
    "description": "Difference between forecasted demand and available supply/capacity.",
    "constraints": "Depends on same grain and timing being used in both demand and supply views.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Summary, Capacity Summary",
    "commentsQuestionAction": "One of the main decision KPIs for hiring, redeployment, and subco usage.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Demand Forecast Accuracy",
    "description": "Compares forecasted demand against actual realized demand over time.",
    "constraints": "Need lag logic and frozen forecast snapshots for fair comparison.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Snapshot, Actual Demand",
    "commentsQuestionAction": "Should be measured by horizon: 4-week, 8-week, quarterly.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Revenue at Risk",
    "description": "Revenue tied to demand that is forecasted but not sufficiently planned or not resourced.",
    "constraints": "Needs link between demand, staffing readiness, and supply gap.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity, Project, Revenue Plan",
    "commentsQuestionAction": "Meeting notes suggest this should capture opportunities with missing project code / staff plans too.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Demand by Project Type",
    "description": "Splits demand into new, extension, backlog, pre-work, post-work, etc.",
    "constraints": "Project type coding must be standardized across systems.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Project, Opportunity",
    "commentsQuestionAction": "Useful because burn behavior and staffing patterns differ by type.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "% Opportunities Above Threshold with Project Code",
    "description": "Percentage of opportunities above planning threshold (60%, or 40% in some orgs) that have a PFM project code.",
    "constraints": "Threshold varies by process; must standardize reporting rule.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity, Project Code",
    "commentsQuestionAction": "Strong meeting-note KPI. Shows why PSRS may understate true forecast demand.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "% Forecast Demand with Staff Plan",
    "description": "Share of forecast demand that has a staff plan / role plan attached.",
    "constraints": "Only possible when planning artifacts exist; missing plans reduce skill-level visibility.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Staff Plan, Project, Opportunity",
    "commentsQuestionAction": "Critical readiness KPI surfaced in the meeting.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "% Forecast Demand Decomposed to Skill / Level / Region",
    "description": "Share of demand that can be broken into actionable fulfilment dimensions.",
    "constraints": "Limited when only high-level Sales Cloud data exists and no estimator / BPW detail is available.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity Role, Skill Mapping, Staff Plan",
    "commentsQuestionAction": "Good governance KPI for planning quality.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Planning Completeness Gap",
    "description": "Gap between total forecast demand and demand that is actually plannable in PSRS/PFM.",
    "constraints": "Requires clear distinction between “forecast visibility” and “planning visibility.”",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity, Project, Staff Plan",
    "commentsQuestionAction": "Directly called out in the meeting as a major issue.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Forecasted Opportunities Missing Planning",
    "description": "Count or value of forecasted opportunities that have no project code, no BPW, or no usable staffing plan.",
    "constraints": "Must define whether missing means no project code, no role lines, or incomplete role lines.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity, Project, Staff Plan",
    "commentsQuestionAction": "This should be a DQ KPI and an operational action list.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Role-to-Skill Mapping Coverage",
    "description": "Percentage of demand roles successfully mapped into skill families / specializations.",
    "constraints": "Depends on maintained mapping rules and skill taxonomy.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Role Mapping, Skill Taxonomy",
    "commentsQuestionAction": "Needed for reliable demand-by-skill reporting.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Backlog Completeness",
    "description": "Extent to which active backlog has complete role / resource lines representing future work.",
    "constraints": "If roles are not fully defined, backlog understates future demand.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Active Project, Backlog, Role Plan",
    "commentsQuestionAction": "Explicitly discussed in the meeting.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Demand Forecast",
    "kpi": "Demand Timing Variance",
    "description": "Difference between expected demand timing and actual project start / ramp timing.",
    "constraints": "Sensitive to bid-close to start lag, booking confirmation lag, and ramp assumptions.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity, Project Timeline",
    "commentsQuestionAction": "Important for start-date slippage and quarterly staffing risk.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Hiring Need",
    "description": "Net external hiring demand after accounting for supply-demand gap closure options. Used to estimate how many roles actually need hiring action.",
    "constraints": "Should be calculated only after reducing the raw gap by redeployment, cross-skill, approved subcontractor coverage, and delivery-mix choices. Long-term strategic skills should favor hiring; short-term or niche demand may go to subcontractors instead.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Gap, Hiring Plan, Skill Gap, Delivery Mix, Contractor Plan",
    "commentsQuestionAction": "Meeting note: hiring is an outcome of capacity planning, not the first lever. Core logic discussed was Demand Gap - Cross-skill / Redeployment - Approved Subco / Delivery Mix.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Skill | Level | Region | Practice | Time Horizon"
    ]
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Open PIN / Open Requisition by Status",
    "description": "Tracks approved PINs and open requisitions across the recruitment lifecycle to show current hiring inventory and progress.",
    "constraints": "HPM becomes the future common source; PIN and open requisition are expected to converge in the target process. Must distinguish attrition backfill vs new growth vs approved future plan.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "PIN, Requisition, Hiring Status, Backfill Request",
    "commentsQuestionAction": "Meeting note: PIN management converts approved headcount into requisitions. Use both PIN and open requisition status to understand recruitment progress.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Status | Skill | Level | Region | Hiring Type"
    ]
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Hiring Plan vs Actual",
    "description": "Compares planned hires against actual hires delivered over the same period to measure forecast realism and execution performance.",
    "constraints": "Should be evaluated using the same time bucket and same approved plan baseline. Differences can come from time-to-hire delays, budget changes, or market scarcity.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Hiring Plan, Requisition, Candidate, Joined Employee",
    "commentsQuestionAction": "Meeting note: this KPI should test how realistic the projected hiring volume and timing were.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Month | Skill | Level | Region | Hiring Type"
    ]
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Time-to-Hire (Days)",
    "description": "Average elapsed time from raising the requisition to the candidate joining.",
    "constraints": "Varies significantly by region, seniority, and skill type. This should be used as a planning parameter for phased hiring and should include compliance-heavy countries separately.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Requisition, Candidate, Offer, Joining Record",
    "commentsQuestionAction": "The meeting explicitly confirmed the definition as req raised to join date. Critical for forecasting how fast open demand can convert into supply.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Level | Skill | Region | Country"
    ]
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Offer Acceptance Rate %",
    "description": "Percentage of extended offers that are accepted by candidates.",
    "constraints": "Should exclude requisitions not yet at offer stage and should be trended by region and skill because acceptance behavior varies widely by market.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Offer, Candidate, Requisition",
    "commentsQuestionAction": "Use together with pre-join attrition to understand effective conversion from requisition to actual joiner.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Skill | Level | Region | Source Channel"
    ]
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Pre-Join Attrition %",
    "description": "Percentage of accepted candidates who do not actually join.",
    "constraints": "Should be factored into plan inflation. Meeting example: if target joiners are 100 and historical pre-join attrition is 35%, planning may require around 135 requisitions/offers.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Candidate, Offer, Joining Record",
    "commentsQuestionAction": "The meeting called this a mandatory adjustment factor in hiring planning and suggested it can be maintained by skill, HR region, or country.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Skill | Level | Region | Country"
    ]
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Cost per Hire",
    "description": "Average acquisition cost per hire, used to compare hiring choices and overall recruitment efficiency.",
    "constraints": "Finance input may later replace DPC, but for now the session agreed to keep DPC or an equivalent cost parameter as the interim basis.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Hiring Cost, Candidate, Joined Employee",
    "commentsQuestionAction": "Meeting note: leave room for future refinement if Finance provides a better standard cost source.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Level | Skill | Region | Hiring Type"
    ]
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Pyramid Compliance %",
    "description": "Measures how closely the current or planned hiring mix aligns to the ideal level pyramid for that region / practice / LOB.",
    "constraints": "Requires an agreed ideal pyramid baseline; deviations may be valid if the incoming demand mix needs more senior or specialist profiles.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Pyramid Target, Current Headcount Mix, Hiring Plan, Demand Mix",
    "commentsQuestionAction": "Meeting note: compare to the ideal pyramid, but explain exceptions using demand composition and manager-to-IC span patterns.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Practice | Region | LOB | Level"
    ]
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Hiring Coverage Rate (Plan vs Demand Gap)",
    "description": "Measures how much of the forecasted demand gap is covered by the hiring plan.",
    "constraints": "Should include both employee and contractor plans where the business wants total gap coverage. Must use the same planning horizon as the demand gap.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Gap, Hiring Plan, Contractor Plan",
    "commentsQuestionAction": "Meeting note: confirm whether the view is employee-only or total coverage; the discussion leaned toward combined employee + contractor coverage.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Skill | Level | Region | Time Horizon"
    ]
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Requisition Aging",
    "description": "Tracks how long requisitions remain open before being closed or filled.",
    "constraints": "Should distinguish open-but-active from stalled requisitions. Aging thresholds may differ by level and country because time-to-hire expectations are not uniform.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Requisition, Hiring Status",
    "commentsQuestionAction": "Useful to surface execution bottlenecks and recruiter workload pressure.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Region | Recruiter | Skill | Level | Status"
    ]
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Hiring Type Mix",
    "description": "Breaks planned hiring into new demand hires, replacement / backfill, conversions, internal transfers, and preemptive pipeline building.",
    "constraints": "Preemptive positions are pipeline-building actions and may not yet be formally approved as headcount. Internal transfers and conversions still add headcount capacity and should be tracked separately.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Hiring Request, PIN, Requisition, Transfer, Conversion",
    "commentsQuestionAction": "This five-part hiring split came directly from the meeting and helps TA understand what kind of hiring engine is being asked for.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Hiring Type | Skill | Level | Region"
    ]
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Employee vs Contractor Fill Mix",
    "description": "Shows how much of the hiring plan is expected to be filled through employees versus subcontractors / contractors.",
    "constraints": "Driven by demand duration, strategic skill investment, customer restrictions, visa / tax rules, local language needs, and headcount freeze conditions.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Hiring Plan, Contractor Plan, Regional Compliance, Customer Constraint",
    "commentsQuestionAction": "Meeting note: short-term, niche, or regulation-constrained needs often shift to contractors rather than FTE hiring.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Skill | Region | Project Type | Customer Constraint"
    ]
  },
  {
    "subjectArea": "Hiring & Recruitment Forecast",
    "kpi": "Headcount Budget Utilization",
    "description": "Tracks planned or actual hires against the approved annual headcount budget.",
    "constraints": "Cannot exceed approved budget unless additional revenue and finance approval are secured. This is a hard planning limit and often determines how much demand must shift to subcontracting or other levers.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Headcount Budget, Hiring Plan, Actual Hires",
    "commentsQuestionAction": "Meeting note: budget is a real planning constraint, while compensation-band compliance is more execution-oriented and harder to source consistently.",
    "mlOrUiUseCase": "",
    "byAttributes": [
      "By Region | Practice | LOB | Time Horizon"
    ]
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Skill Inventory Coverage",
    "description": "Shows how many people exist by primary skill, secondary skill, language, industry, certification, and related competency dimensions.",
    "constraints": "Skill data must be normalized across PSRS skill profile and detailed skill metrics. PSRS is the current primary source and naming consistency is a core prerequisite.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Resource, Skill Profile, Skill Metric, Language, Industry, Certification",
    "commentsQuestionAction": "Meeting note: the team explicitly wants both skill profile and detailed skill metrics, not just one consolidated field.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Secondary / Adjacent Skill Coverage %",
    "description": "Measures the proportion of resources with usable secondary or adjacent skills that could support redeployment or cross-skilling options.",
    "constraints": "Depends on consistent capture of primary, secondary, and related skills. Self-declared skill quality may vary and should be validated where possible.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Resource, Skill Metric, Skill Relationship",
    "commentsQuestionAction": "Useful for identifying where one pillar can bridge another, for example CX resources moving into CPQ or ERP Financials into Supply Chain.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Proficiency Mix by Skill",
    "description": "Distribution of resources by proficiency level for each skill or competency area.",
    "constraints": "PSRS competency levels may change from the current model to a future normalized model, so reporting should tolerate level-model changes over time.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Resource, Skill Metric, Proficiency Level",
    "commentsQuestionAction": "Meeting note: current levels may move from the existing PSRS model to a richer Oracle standard model; KPI should be resilient to 4-level vs 6-level structures.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Certification Coverage %",
    "description": "Percentage of the relevant workforce that holds the required certification for a given skill, product, or domain.",
    "constraints": "Certification data may require OU / L&D feeds and should distinguish required certifications from nice-to-have credentials.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Resource, Certification, Skill, Product",
    "commentsQuestionAction": "The meeting highlighted frequent sales-stage requests to prove capability and certification coverage to customers.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Certification Currency %",
    "description": "Shows the percentage of certifications that are currently active versus expired or inactive.",
    "constraints": "Needs certificate end dates or an active / inactive flag from OU logic; historical certificates should not be counted as active capability.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Resource, Certification, Certification Status, End Date",
    "commentsQuestionAction": "Meeting note: this is not consistently available yet and may require OU end-date logic to be pushed into PSRS or reporting extracts.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Skill Data Completeness %",
    "description": "Measures whether the underlying skill profile, proficiency, certification, and related fields are populated enough to drive gap analysis.",
    "constraints": "Low completeness directly limits trustworthy redeployment and training recommendations. Duplicate skill entries and stale self-assessments should be monitored.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Resource, Skill Profile, Skill Metric",
    "commentsQuestionAction": "This KPI operationalizes the meeting concern that poor data quality should become visible so teams are motivated to maintain better records.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Skill Gap Count",
    "description": "Counts the number of missing or under-supplied skills relative to demand requirements and open roles.",
    "constraints": "Demand-side skill detail is often weak at early opportunity stages, so this KPI is more reliable when PSRS open roles or late-stage planning exist.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Requirement, Open Role, Skill Gap",
    "commentsQuestionAction": "Meeting note: more than half of >60% opportunities may have no planning, so the KPI should be read together with demand-visibility coverage.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Demand Skill Visibility %",
    "description": "Percentage of relevant demand or open roles that contain enough skill-level detail to support reliable gap analysis.",
    "constraints": "Only opportunities turned into PSRS planning / open roles can generally be matched at role or job-profile level; early pipeline is often too coarse for exact skill gaps.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Opportunity, Open Role, Job Profile, Skill Requirement",
    "commentsQuestionAction": "Meeting note: the team cited that 58% of opportunities above 60% were not planned at all, so visibility itself is a KPI worth tracking.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Bench Gap %",
    "description": "Measures bench concentration by skill against an expected healthy buffer or benchmark.",
    "constraints": "Bench in this context should use the agreed rule of below 25% utilization. A healthy buffer may be around 2% across pillars, with amber and red thresholds above that.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Resource, Utilization, Skill, Bench Status",
    "commentsQuestionAction": "Meeting note: up to 2% is generally acceptable, 2-5% amber, and above 5% red when looking at full bench / below-25%-utilization cases.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Bench Aging",
    "description": "Tracks how long resources remain continuously on the bench within a skill or competency segment.",
    "constraints": "Bench aging should consider continuous or repeated bench phases and use the agreed threshold of one quarter as a trigger for investigation.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Resource, Bench Status, Bench Aging Period",
    "commentsQuestionAction": "Meeting note: one quarter of continuous bench is the threshold; two continuous quarters are a strong red flag and require explanation.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Bridge Score",
    "description": "Composite score indicating the feasibility of closing a gap through redeployment, cross-skilling, training, or hiring alternatives.",
    "constraints": "Should consider redeployment match, time to cross-skill, training completion probability, hiring lead time, urgency, and optionally cost. Cost is a nice-to-have and may not be system-sourced initially.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Skill Gap, Resource, Training Option, Hiring Option",
    "commentsQuestionAction": "Meeting note: urgency can be tied to project start timing; cost needs more discovery and may remain an open input for now.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Time-to-Bridge (Days)",
    "description": "Estimated time needed to close a skill gap through upskilling, cross-skilling, or retraining.",
    "constraints": "Not a precise system field today; should start as an average guideline or benchmark matrix and vary by source skill, target skill, and learner starting point.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Source Skill, Target Skill, Training Path, Resource",
    "commentsQuestionAction": "Meeting note: this lives mostly as expert knowledge today and should be treated as a benchmark, not a deterministic promise.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Redeployment Match Rate %",
    "description": "Percentage of bench or underutilized resources that have a close enough adjacent-skill match to be redeployed into current demand.",
    "constraints": "Requires a skill-match matrix and may incorporate ML scoring. Final redeployment remains subject to project-manager approval and business fit.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Resource, Demand Requirement, Match Matrix, Redeployment Option",
    "commentsQuestionAction": "The meeting framed this as one of the most useful practical metrics for moving people from excess areas into demand quickly.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "High / Low Demand Skill Trends",
    "description": "Shows which skills are rising or falling in demand and utilization over recent quarters.",
    "constraints": "Trend reporting should focus on rolling four quarters and year-over-year comparisons; older history may be less relevant because skill demand changes quickly.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Skill, Demand Trend, Utilization Trend",
    "commentsQuestionAction": "Meeting note: compare current quarter vs last year same quarter and also use a rolling four-quarter view for top skills.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
    "kpi": "Learning Recommendation Completion %",
    "description": "Tracks completion progress of recommended training / IDP actions generated from the bridge action plan.",
    "constraints": "Requires the recommended training list to be captured and linked to OU / L&D completions over a defined period.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Resource, Learning Path, Recommendation, Completion Status",
    "commentsQuestionAction": "Meeting note: the desired future state is a table of bench resources and recommended trainings, then a completion percentage over time.",
    "mlOrUiUseCase": "",
    "byAttributes": []
  },
  {
    "subjectArea": "Open Roles Fulfilment Agent",
    "kpi": "Open Role Fulfilment Ratio",
    "description": "Measures how many open roles are fulfilled, nominated, overdue, or closed on time versus the total open-role population.",
    "constraints": "Needs a clear definition of fulfilment stage: proposal, nomination, confirmed allocation, or closure. SLA thresholds may vary by role type, region, and security/location constraints.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Open Role, Allocation Data, Employee Data, Job Profile",
    "commentsQuestionAction": "Meeting note: the team wants the shortlist and fulfilment process to start from PSRS, with deeper matching than the native checks and a clear view of on-time vs past-due roles.",
    "mlOrUiUseCase": "Agent shortlist + fulfilment tracker inside PSRS workflow",
    "byAttributes": [
      "By Region | Role | Skill | Job Profile | Fulfilment Channel | Status | Time-to-Fill Band"
    ]
  },
  {
    "subjectArea": "Open Roles Fulfilment Agent",
    "kpi": "Open Role Recommendation Acceptance %",
    "description": "Tracks the share of agent-proposed candidates that convert into approved nominations or final allocations.",
    "constraints": "Must distinguish rejections caused by weak matching from those caused by later timing or availability changes. Otherwise, acceptance rate will understate recommendation quality.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Open Role, Allocation Data, Employee Data, Job Profile",
    "commentsQuestionAction": "Meeting note: history is available, but the business still needs a cleaner way to measure whether the recommendations actually worked.",
    "mlOrUiUseCase": "Agent feedback-loop KPI for recommendation learning",
    "byAttributes": [
      "By Region | Skill | Job Profile | Recommendation Outcome | Fulfilment Channel | Time Horizon"
    ]
  },
  {
    "subjectArea": "Open Roles Fulfilment Agent",
    "kpi": "Open Role Rejection Reason Completeness %",
    "description": "Measures the percentage of rejected or expired recommendations that have a structured reason explaining why the candidate was not finally allocated.",
    "constraints": "Requires PSRS to capture a mandatory rejection / non-confirmation reason. Free-text-only comments are not enough for reliable analytics or agent learning.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Open Role, Allocation Data, Employee Data",
    "commentsQuestionAction": "Meeting note: without a reason code, the team cannot tell whether the recommendation was poor or the candidate became unavailable due to extension, timing, or other process reasons.",
    "mlOrUiUseCase": "UI control and agent-learning prerequisite",
    "byAttributes": [
      "By Region | Rejection Reason | Role | Skill | Time Horizon"
    ]
  },
  {
    "subjectArea": "Open Roles Fulfilment Agent",
    "kpi": "Forecast Utilisation %",
    "description": "Projected utilization based on confirmed schedules, proposed nominations, open-role fulfilment assumptions, and planned capacity over the next planning horizon.",
    "constraints": "Should not rely on the actuals-only global utilization dashboard. Must apply the same effective-capacity adjustments used for part-time consultants, local weekly hours, LOA, and capacity calendars.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Allocation Data, Capacity Calendar data, Open Role, Employee Data",
    "commentsQuestionAction": "Meeting note: the standard dashboard discussed in the meeting captures actual utilization only, so forecast utilization must be derived separately for planning.",
    "mlOrUiUseCase": "Forecast utilization dashboard and planning input",
    "byAttributes": [
      "By Region | Country | Skill | Job Profile | Time Horizon | Local/GSE/Subco"
    ]
  },
  {
    "subjectArea": "Open Roles Fulfilment Agent",
    "kpi": "Open Roles by Status",
    "description": "Tracks the open-role population by status such as open, proposed / nominated, overdue, filled, and closed.",
    "constraints": "Requires consistent workflow-status definitions in PSRS across proposals, nominations, fulfilment, and closure.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Open Role, Hiring Status, Allocation Data",
    "commentsQuestionAction": "Meeting note: the team wants a clear tracker showing how many roles are open, proposed, overdue, or closed instead of only a match shortlist.",
    "mlOrUiUseCase": "PSRS workflow tracker and fulfilment dashboard",
    "byAttributes": [
      "By Region | Role | Skill | Status | Time Horizon"
    ]
  },
  {
    "subjectArea": "Open Roles Fulfilment Agent",
    "kpi": "Open Role Fulfilment Aging",
    "description": "Measures the aging of open roles and proposed matches to show where fulfilment is slowing down or going past due.",
    "constraints": "Needs agreed SLA thresholds by role type, skill criticality, region, and channel such as local, GSE, inter-region, or subcontractor.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Open Role, Allocation Data, Job Profile",
    "commentsQuestionAction": "Meeting note: overdue and past-due roles were called out as part of the fulfilment-ratio discussion and should be visible operationally.",
    "mlOrUiUseCase": "Ageing dashboard and alerting view",
    "byAttributes": [
      "By Region | Skill | Job Profile | Status | Aging Bucket"
    ]
  },
  {
    "subjectArea": "Open Roles Fulfilment Agent",
    "kpi": "Nomination-to-Allocation Conversion %",
    "description": "Measures how many nominated / proposed candidates are eventually converted into final allocations.",
    "constraints": "Must separate proposal quality from cases where timing changes later make a good match unavailable.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Open Role, Allocation Data, Employee Data",
    "commentsQuestionAction": "Meeting note: the business wants proposal-first workflow inside PSRS, so nomination-to-allocation conversion becomes a key operational KPI.",
    "mlOrUiUseCase": "Agent and workflow performance KPI",
    "byAttributes": [
      "By Region | Skill | Job Profile | Fulfilment Channel | Time Horizon"
    ]
  },
  {
    "subjectArea": "Open Roles Fulfilment Agent",
    "kpi": "No-Match / Escalation Rate",
    "description": "Shows the share of open roles where no suitable internal match is found and the case must escalate to alternate channels such as GSE, cross-region, subcontractor, or hire.",
    "constraints": "Requires clear escalation rules and search-priority logic so no-match does not simply reflect incomplete role setup or missing data.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Open Role, Resource, Delivery Mix, Hiring Plan",
    "commentsQuestionAction": "Meeting note: if no matching candidate exists, the recommendation should move to subcontractor, hire, or shared-pool options based on the role and demand context.",
    "mlOrUiUseCase": "Fallback recommendation engine",
    "byAttributes": [
      "By Region | Skill | Job Profile | Escalation Path | Time Horizon"
    ]
  },
  {
    "subjectArea": "Supply Vs Demand",
    "kpi": "Supply-Demand Ratio %",
    "description": "Compares available / effective supply to demand as a ratio or percentage to show whether coverage is within the desired operating band.",
    "constraints": "Must use aligned supply and demand definitions, the same time horizon, and parameterized thresholds for what is considered healthy coverage.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Summary, Capacity Summary, Supply Forecast",
    "commentsQuestionAction": "Meeting note: the team explicitly asked for ratio or percentage views, not just a raw gap, with parameterized flagging.",
    "mlOrUiUseCase": "Supply-vs-demand dashboard and alerting",
    "byAttributes": [
      "By Org | Region | Country | Skill | Job Profile | Month / Quarter"
    ]
  },
  {
    "subjectArea": "Supply Vs Demand",
    "kpi": "Supply-Demand FTE Gap",
    "description": "Measures the absolute FTE difference between effective supply and forecast demand after schedule commitments are considered.",
    "constraints": "Gap must be calculated using effective capacity that reflects LOA, part-time %, and local standard working hours where applicable.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Gap, Supply Forecast, Allocation Data",
    "commentsQuestionAction": "Use together with the ratio KPI so leadership can see both scale and severity of the imbalance.",
    "mlOrUiUseCase": "Planning and hiring input",
    "byAttributes": [
      "By Region | Skill | Job Profile | Time Horizon"
    ]
  },
  {
    "subjectArea": "Supply Vs Demand",
    "kpi": "Benchmark Variance vs Target Ratio",
    "description": "Measures how far the current supply-demand ratio deviates from the agreed target or benchmark for that organization segment.",
    "constraints": "Requires business-approved benchmark ratios by org / region / practice and review of exceptions where the target should differ.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Summary, Capacity Summary, Threshold Configuration",
    "commentsQuestionAction": "Meeting note: the team wanted ideal benchmarks to be parameterized and surfaced as part of the decision view.",
    "mlOrUiUseCase": "Benchmark monitoring and threshold management",
    "byAttributes": [
      "By Org | Region | Practice | Skill | Time Horizon"
    ]
  },
  {
    "subjectArea": "Supply Vs Demand",
    "kpi": "Supply / Demand Data Completeness %",
    "description": "Measures the completeness of critical data elements used in the supply-vs-demand calculation across both supply and demand pipelines.",
    "constraints": "Should focus on fields that materially affect planning quality such as demand dates, role detail, assignment freshness, attrition inputs, and effective-capacity drivers.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Snapshot, Supply Forecast, DQ Exceptions Log",
    "commentsQuestionAction": "Meeting note: the team asked for data-completeness highlights on both supply and demand, not only the resulting ratio.",
    "mlOrUiUseCase": "Data-quality sentinel / dashboard",
    "byAttributes": [
      "By Source System | Region | Critical Field Group | Time Horizon"
    ]
  },
  {
    "subjectArea": "Supply Vs Demand",
    "kpi": "Actionable Shortage / Surplus Flag Count",
    "description": "Counts the number of shortage or surplus situations that cross the action threshold and therefore require intervention.",
    "constraints": "Thresholds must be business-approved and tied to recommended actions such as redeploy, cross-skill, subcontract, or hire.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Gap, Supply Forecast, Threshold Configuration",
    "commentsQuestionAction": "Meeting note: the view should produce action flags, not just reporting lines.",
    "mlOrUiUseCase": "Risk / action alerting",
    "byAttributes": [
      "By Region | Skill | Job Profile | Action Type | Time Horizon"
    ]
  },
  {
    "subjectArea": "Supply Vs Demand",
    "kpi": "Predicted Future Imbalance",
    "description": "Forecasts where supply-demand imbalance is expected to emerge in the future based on current demand signals and planned supply changes.",
    "constraints": "Prediction quality depends on demand timing, hiring lead time, attrition forecast, and schedule realism; should be reviewed as an early warning rather than a hard commitment.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Demand Snapshot, Supply Forecast, Hiring Plan, Attrition Data",
    "commentsQuestionAction": "Meeting note: the team asked for forward-looking insight on where the business will have shortage or surplus before it fully materializes.",
    "mlOrUiUseCase": "Predictive risk alerts",
    "byAttributes": [
      "By Region | Skill | Job Profile | Month / Quarter"
    ]
  },
  {
    "subjectArea": "Delivery Mix",
    "kpi": "Actual vs Forecast Delivery Mix",
    "description": "Compares actual delivery-pool usage with forecast delivery mix to show whether the business is moving toward the intended resource mix.",
    "constraints": "Needs common pool definitions and alignment between actual delivered hours and forecast usage assumptions.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Delivery Mix, Resource, Project",
    "commentsQuestionAction": "Meeting note: the team explicitly asked for both actual and forecast views, not just a static current-state split.",
    "mlOrUiUseCase": "Delivery-mix dashboard",
    "byAttributes": [
      "By Region | Cluster | Practice | Pool Type | Time Horizon"
    ]
  },
  {
    "subjectArea": "Delivery Mix",
    "kpi": "Benchmark Variance by Delivery Pool",
    "description": "Measures how far each delivery pool such as local, inter-region, global / GSE, subcontractor, or XLOB is from the benchmark mix target.",
    "constraints": "Requires benchmark ratios by region / cluster and standardized pool tagging in source data.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Delivery Mix, Regional Hierarchy, Delivery Pool",
    "commentsQuestionAction": "The meeting emphasized the need to judge mix quality against benchmark ratios, not only raw pool usage.",
    "mlOrUiUseCase": "Benchmark / scenario planning support",
    "byAttributes": [
      "By Region | Cluster | Pool Type | Time Horizon"
    ]
  },
  {
    "subjectArea": "Delivery Mix",
    "kpi": "Local vs Exported / Imported Hours %",
    "description": "Shows how much work is delivered by local resources versus exported / imported capacity across geographies.",
    "constraints": "Requires accurate mapping of both resource geography and project geography; poor mapping will distort regional-sharing conclusions.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Resource, Project, Region Hierarchy, Work Location / Delivery Location",
    "commentsQuestionAction": "Meeting note: this was discussed as a key way to understand resource sharing and when regions are over-exporting because local demand is weak or local utilization is low.",
    "mlOrUiUseCase": "Regional resource-sharing heatmap",
    "byAttributes": [
      "By Region | Country Cluster | Practice | Time Horizon"
    ]
  },
  {
    "subjectArea": "Delivery Mix",
    "kpi": "GSE / Global Contribution %",
    "description": "Measures the share of delivery performed through GSE / global pool resources.",
    "constraints": "Should be evaluated together with local utilization, bench, margin, and growth strategy because high global contribution may be healthy in some cases and risky in others.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Delivery Mix, Resource, Regional Hierarchy",
    "commentsQuestionAction": "Meeting note: the team wants to test what happens if GSE contribution increases or decreases and whether that helps or harms the business.",
    "mlOrUiUseCase": "Delivery-mix scenario planning",
    "byAttributes": [
      "By Region | Practice | Skill | Time Horizon"
    ]
  },
  {
    "subjectArea": "Delivery Mix",
    "kpi": "Subcontractor Contribution %",
    "description": "Measures the share of delivery performed through subcontractor resources.",
    "constraints": "Should be balanced against local bench, demand urgency, skill scarcity, and regulatory / customer constraints before being judged as good or bad.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Delivery Mix, Contractor Data, Project",
    "commentsQuestionAction": "Meeting note: one scenario explicitly discussed was reducing local contractors and seeing the impact on cost, margin, and local utilization.",
    "mlOrUiUseCase": "Scenario planning and vendor mix monitoring",
    "byAttributes": [
      "By Region | Practice | Skill | Project Type | Time Horizon"
    ]
  },
  {
    "subjectArea": "Delivery Mix",
    "kpi": "Delivery-Mix Scenario Impact",
    "description": "Measures the projected impact of changing delivery-pool usage on cost, margin, utilization, bench, and demand coverage.",
    "constraints": "Scenario outputs must still respect supply-demand fit; a cheaper mix is not acceptable if it creates unmet demand or leaves local bench unaddressed.",
    "dataSourceInfo": "",
    "tentativeDataEntities": "Delivery Mix, Resource, Project, Revenue",
    "commentsQuestionAction": "Meeting note: the business wants what-if analysis, not just reporting, so this KPI captures the modeled impact of rebalancing pool usage.",
    "mlOrUiUseCase": "Scenario simulator and recommendation pack",
    "byAttributes": [
      "By Region | Pool Shift Scenario | Time Horizon | Impact Type"
    ]
  }
];

export const dataSources: DataSourceRow[] = [
  {
    "dataSource": "HCM",
    "description": "(employee master data, contract status)",
    "notes": "get this from DMS"
  },
  {
    "dataSource": "ORC",
    "description": "Recruitment data",
    "notes": "we have reports for this, Dam would share a copy"
  },
  {
    "dataSource": "HPM",
    "description": "Headcount Planning Management- hiring requisitions are managed here. As of now we have portions of CSS.",
    "notes": "Dam to check on the source for this"
  },
  {
    "dataSource": "TMS",
    "description": "Contractor Management Tool",
    "notes": "for Contractor Records"
  },
  {
    "dataSource": "CRT",
    "description": "Contractor Requestor Tool. For each open role if qualified for a contractor , we can raise the contractor request. Can submit skill to the supplier , supplier uploads the CV . The whole sourcing data for contractors could be sourced from here. This would help in calculating pipeline.",
    "notes": "PSRS team can help on this"
  },
  {
    "dataSource": "PSRS",
    "description": "",
    "notes": "project-based open roles & schedules"
  },
  {
    "dataSource": "DMS",
    "description": "",
    "notes": ""
  },
  {
    "dataSource": "PFM",
    "description": "",
    "notes": "can come from CDP"
  },
  {
    "dataSource": "BOAT",
    "description": "",
    "notes": ""
  },
  {
    "dataSource": "Holiday Calander",
    "description": "published in MyOracle. Can download for whole year",
    "notes": "calendar published by HR"
  },
  {
    "dataSource": "Capacity Calander",
    "description": "some countries would have 7 hour as capacity. Need master data for this",
    "notes": "check source with PSRS Team."
  },
  {
    "dataSource": "LOA - Assignments",
    "description": "if someone is on long leave of absence. Separate tool to capture this. But will get this infor from HCM",
    "notes": "can come from HCM"
  },
  {
    "dataSource": "LMT (LAD)",
    "description": "",
    "notes": ""
  }
];
