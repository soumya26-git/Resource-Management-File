export type Persona = "css-evp" | "resource-mgr";
export type Area = "Capacity & Supply Planning" | "Demand Forecast";

export type KpiItem = {
  area: Area;
  dashboardLevel: string;
  kpi: string;
  note: string;
  owners: Persona[];
};

export const kpis: KpiItem[] = [
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L2",
    "kpi": "FTE",
    "note": "Headcount. Employee vs Subco break down",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L2",
    "kpi": "New Joiners",
    "note": "Confirmed joiners with offered approved and confirmed start dates",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L2",
    "kpi": "Hiring Pipeline",
    "note": "where Hiring is on progress. Open positions/requisitions likely to convert into supply.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L2",
    "kpi": "Actual Attrition",
    "note": "People already lost from supply.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L2",
    "kpi": "Tentative Attrition Forecast",
    "note": "Calculate the tentative future Attrition based on certain data points. Have to be a break up of FTE and contractor.. Expected future exits based on trend or ML logic.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L1",
    "kpi": "Supply",
    "note": "FTE + Contractors + New Joiners + Hiring pipeline - Actual Attrition",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L1",
    "kpi": "Supply Forecast",
    "note": "FTE + Contractors + New Joiners + Hiring pipeline - Tentative Attrition",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L2",
    "kpi": "Confirmed Schedule",
    "note": "Scheduled hours or allocation already committed in PSRS/DMS Schedule in PSRS against active project and for a BID project. Consider the open role against active project or a BID project. Need to have a break down as well on active or bid project.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L1",
    "kpi": "Availability",
    "note": "Supply - Confirmed Schedule",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Skill View - L2",
    "kpi": "Availibility by Skill Buckets",
    "note": "Need to define weightage for Expert, Intermediate, Beginer, Discovery to be used in the calculations. Exists in PSRS need to map with other source data as well.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L2",
    "kpi": "Availability - Full, Partial with buckets",
    "note": "Can be full or partial. Need to define standard thresholds for all source data. For Ex: Below 30% is underallocated etc.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L2",
    "kpi": "Availability - billable type",
    "note": "Billable vs Productive vs Non Billable. Can get from Timesheet or schedules data. The categorization is available in PSRS. Billable - CO/CI - Timesheet data Productive - Productive work/Internal work - Timesheet data Non Billable - Training, Admin, Vacation - Timesheet data",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Hiring & Attrition - L2",
    "kpi": "Time to Hire",
    "note": "This parameter can differ country wise depending on how much time it takes. The time between the raising the requisition to hire until the moment the candidate joins. Need to have this parameter to calculate more accurate Hiring Pipeline. Ex: we have 20 requisitions, we can expect these to get closed in certain timeline based on the time to hire parameter and use that to calculate the final hiring pipeline",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Hiring & Attrition - L2",
    "kpi": "Pre Joining Attrition",
    "note": "Based on the historical data we get the actual pre joining attrition and keep an average value as well to calculate more accurate Hiring Pipeline",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Hiring & Attrition - L1",
    "kpi": "Attrition Trend",
    "note": "candidate attrition rows",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Capacity & Utilization - L1",
    "kpi": "Utilisation",
    "note": "",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Capacity & Utilization - L2",
    "kpi": "Bench",
    "note": "Resources below threshold utilization.. If candidate has below 25% of util then should be considered on bench. This threshold need to be standardised",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Capacity & Utilization - L2",
    "kpi": "Bench Aging",
    "note": "How long a person was reported on bench",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Not specified",
    "kpi": "Capacity Planning",
    "note": "without demand this would be inaccurate. Should we do this once we have the demand data ? Need to discuss more on this . Open as of now.",
    "owners": []
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Skill View - L2",
    "kpi": "Cross Skill",
    "note": "Certain skills are more utilised. People can shift from related skill family. Allocation data can give us the skills in demand and the bench and if we can derive a suggestion for a candidate who is on bench (or not) who can be cross skilled to another skill which is related to his profile to a certain extent and also in demand.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Skill View - L2",
    "kpi": "Skill / Domain Heatmap",
    "note": "How many people /headcount we have by Skill, Skill Profile or LOB. How much utlization by Skill",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L2",
    "kpi": "Delivery Mix",
    "note": "Regional ( Inter , Intra Region) /Local, Global, Subco, XLOB From all delivered hours, under Gary how many people are local, subcontractors, how many are from GSC, coming from other LOBs. Split on delivered days .",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L2",
    "kpi": "Pyramid",
    "note": "FTE By Level",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L2",
    "kpi": "Forecast vs Actual",
    "note": "snapshot view is needed here. Need to capture the forecast and actual snashots for comparisons to be done later.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Supply & Availability - L2",
    "kpi": "Cost of Supply",
    "note": "Total supply cost using rate / DBC data. DBC parameter. We have DBC for all emloyees available in PSRS. Cost rates are coming from Finance master data",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Not specified",
    "kpi": "Capacity Gap Closure/Aging",
    "note": "It may need demand data. This we can clarify later when we do capacity planning discussion",
    "owners": []
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Hiring & Attrition - L1",
    "kpi": "Attrition Trend",
    "note": "Can be connected to Utlization, complexity of the project, skill, level, region etc and see if what parameters affect the attrition more to understand the cause better.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Not specified",
    "kpi": "Shortage vs Surplus",
    "note": "Gap between supply and demand. It may need demand data. This we can clarify later when we do capacity planning discussion",
    "owners": []
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "Capacity & Utilization - L2",
    "kpi": "Missing Time",
    "note": "Capacity vs Actual Time Gap. There is acapcity defined for each consultant, for that same week what is the actual allocation recorded. If there is a gap in this we need to get this data in details. Not why but need to track the what is the gap.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Capacity & Supply Planning",
    "dashboardLevel": "DQ checks",
    "kpi": "Data Quality checks",
    "note": "Flag the absence of Allocation data Flag the data for completion checks . For ex: 3000 ppl under someone but 200 have not filled the skills yet.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Total Demand (FTE)",
    "note": "Total forecasted demand in FTE after combining confirmed bookings, weighted pipeline, and active backlog burn.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Weighted Pipeline Demand (FTE)",
    "note": "Pipeline demand converted into expected FTE using Pipeline \u00d7 Win Probability by Stage.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Unweighted Pipeline Demand (FTE)",
    "note": "Full FTE demand from pipeline opportunities without probability reduction.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Confirmed Bookings Demand (FTE)",
    "note": "FTE demand coming from booked / won work.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Active Backlog Burn Demand (FTE)",
    "note": "Demand expected from active backlog based on burn assumptions over time.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Top-Down FTE Demand",
    "note": "High-level FTE estimate derived from Revenue Demand \u00f7 Avg Bill Rate \u00f7 Utilisation Target.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Demand by Skill / Level / Region / Month",
    "note": "Time-phased demand split into actual staffing dimensions.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Demand Confidence Score",
    "note": "Confidence rating for demand based on stage, booking maturity, planning completeness, and timing stability.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Pipeline Coverage Ratio",
    "note": "Ratio of pipeline-driven demand coverage across pillars / engagements relative to expected demand or target.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Book-to-Bill Ratio",
    "note": "Compares bookings against revenue / demand burn to show whether incoming work replenishes demand.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Demand vs Capacity Gap",
    "note": "Difference between forecasted demand and available supply/capacity.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Demand Forecast Accuracy",
    "note": "Compares forecasted demand against actual realized demand over time.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Revenue at Risk",
    "note": "Revenue tied to demand that is forecasted but not sufficiently planned or not resourced.",
    "owners": [
      "css-evp",
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Demand by Project Type",
    "note": "Splits demand into new, extension, backlog, pre-work, post-work, etc.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "% Opportunities Above Threshold with Project Code",
    "note": "Percentage of opportunities above planning threshold (60%, or 40% in some orgs) that have a PFM project code.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "% Forecast Demand with Staff Plan",
    "note": "Share of forecast demand that has a staff plan / role plan attached.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "% Forecast Demand Decomposed to Skill / Level / Region",
    "note": "Share of demand that can be broken into actionable fulfilment dimensions.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Planning Completeness Gap",
    "note": "Gap between total forecast demand and demand that is actually plannable in PSRS/PFM.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Forecasted Opportunities Missing Planning",
    "note": "Count or value of forecasted opportunities that have no project code, no BPW, or no usable staffing plan.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Role-to-Skill Mapping Coverage",
    "note": "Percentage of demand roles successfully mapped into skill families / specializations.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Backlog Completeness",
    "note": "Extent to which active backlog has complete role / resource lines representing future work.",
    "owners": [
      "resource-mgr"
    ]
  },
  {
    "area": "Demand Forecast",
    "dashboardLevel": "Not specified",
    "kpi": "Demand Timing Variance",
    "note": "Difference between expected demand timing and actual project start / ramp timing.",
    "owners": [
      "resource-mgr"
    ]
  }
];
