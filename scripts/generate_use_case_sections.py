from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import openpyxl


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_WORKBOOK = Path(r"C:\Users\Mukund\Downloads\RM_UseCase_Functional_Mapping_V4.xlsx")
OUTPUT = ROOT / "src" / "data" / "useCaseSections.json"


def clean(value: object) -> str:
    text = str(value or "").replace("\xa0", " ")
    return re.sub(r"\s+", " ", text).strip()


def first_sentence(value: object) -> str:
    text = clean(value)
    if not text:
      return ""
    match = re.search(r"(.+?[.!?])(\s|$)", text)
    return (match.group(1) if match else text).strip()


def split_lines(value: object) -> list[str]:
    text = str(value or "").replace("\xa0", " ")
    rows = [re.sub(r"\s+", " ", row).strip(" -") for row in re.split(r"[\n\r]+", text)]
    return [row for row in rows if row]


def load_usecases(workbook: Path) -> dict[str, dict[str, str]]:
    wb = openpyxl.load_workbook(workbook, read_only=True, data_only=True)
    ws = wb["Usecase - Functional Mapping"]
    target = {
        "Capacity & Supply Forecast",
        "Skill & Competency Gap + Bench Gaps & Bridge Recommendations",
        "Hiring & Recruitment Forecast",
        "Demand Forecast",
    }
    best: dict[str, dict[str, str]] = {}
    for row in ws.iter_rows(min_row=2, values_only=True):
        name = clean(row[1])
        if name not in target:
            continue
        record = {
            "name": name,
            "businessOutcome": clean(row[3]),
            "primaryPersonas": clean(row[4]),
            "inputs": clean(row[5]),
            "kpisMetrics": clean(row[8]),
            "outputs": clean(row[9]),
            "notes": clean(row[17]),
        }
        if len(record["kpisMetrics"]) >= len(best.get(name, {}).get("kpisMetrics", "")):
            best[name] = record
    wb.close()
    return best


def load_kpis(workbook: Path) -> dict[str, dict[str, dict[str, str]]]:
    wb = openpyxl.load_workbook(workbook, read_only=True, data_only=True)
    ws = wb["KPI Details"]
    details: dict[str, dict[str, dict[str, str]]] = {}
    for row in ws.iter_rows(min_row=2, values_only=True):
        subject = clean(row[1])
        kpi = clean(row[2])
        if not subject or not kpi:
            continue
        details.setdefault(subject, {})[kpi] = {
            "description": clean(row[3]),
            "constraints": clean(row[4]),
            "entities": clean(row[6]),
            "comments": clean(row[7]),
            "by": clean(row[9]),
        }
    wb.close()
    return details


def metric(name: str, unit: str, actual: int | float, target: int | float, trend: list[int | float], status: str) -> dict:
    return {"name": name, "sample": {"unit": unit, "actual": actual, "target": target, "status": status, "trend": trend}}


def kpi_info(details: dict[str, dict[str, dict[str, str]]], subject: str, kpi: str) -> dict[str, str]:
    return details[subject][kpi]


def subject_note(usecases: dict[str, dict[str, str]], subject: str) -> str:
    return first_sentence(usecases[subject].get("notes") or usecases[subject].get("outputs") or usecases[subject].get("businessOutcome"))


def build_capacity_section(usecases: dict[str, dict[str, str]], details: dict[str, dict[str, dict[str, str]]]) -> dict:
    subject = "Capacity & Supply Forecast"
    supply = kpi_info(details, subject, "Supply Forecast")
    availability = kpi_info(details, subject, "Availability")
    attrition = kpi_info(details, subject, "Tentative Attrition Forecast")
    hiring = kpi_info(details, subject, "Hiring Pipeline")
    return {
        "title": "Capacity & Supply Forecast",
        "kpis": [
            metric("Supply Forecast", "FTE", 1180, 1240, [1040, 1072, 1106, 1134, 1162, 1180], "watch"),
            metric("Availability", "FTE", 1018, 1120, [1006, 996, 984, 986, 1001, 1018], "watch"),
            metric("Tentative Attrition Forecast", "FTE", 46, 28, [22, 27, 31, 37, 42, 46], "critical"),
            metric("Hiring Pipeline", "FTE", 34, 52, [18, 22, 27, 30, 32, 34], "watch"),
            metric("Bench %", "%", 11, 8, [7, 8, 9, 9, 10, 11], "watch"),
            metric("Confirmed Schedule", "FTE", 162, 120, [118, 126, 138, 147, 155, 162], "critical"),
        ],
        "storylines": [
            {
                "badge": "Capacity Pressure",
                "title": "Supply is rising, but usable availability is still lagging behind",
                "kpis": ["Supply Forecast", "Availability"],
                "signalChart": {
                    "title": "Supply forecast vs available capacity",
                    "type": "line",
                    "labels": ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
                    "leftSeries": [1040, 1072, 1106, 1134, 1162, 1180],
                    "rightSeries": [1006, 996, 984, 986, 1001, 1018],
                    "leftLabel": "Supply forecast",
                    "rightLabel": "Availability",
                },
                "signalText": f"{first_sentence(supply['description'])} {first_sentence(availability['description'])}",
                "patternChart": {
                    "title": "Availability pressure by region",
                    "type": "compare",
                    "rows": [
                        {"label": "EMEA", "actual": 82, "target": 95, "tone": "critical"},
                        {"label": "North America", "actual": 86, "target": 94, "tone": "watch"},
                        {"label": "India", "actual": 96, "target": 95, "tone": "healthy"},
                        {"label": "APAC", "actual": 88, "target": 93, "tone": "watch"},
                    ],
                    "unit": "%",
                    "positiveNegative": False,
                },
                "patternText": f"{subject_note(usecases, subject)} Confirmed schedules are consuming the incremental supply before it becomes deployable availability.",
                "rootCauseDrivers": [
                    {"label": "Confirmed schedule load", "value": "162 FTE locked on active work", "tone": "critical"},
                    {"label": "Calendar constraints", "value": "Holiday and LOA calendars reduce usable capacity", "tone": "watch"},
                    {"label": "Partial availability mix", "value": "Only 41% of supply is fully available", "tone": "watch"},
                    {"label": "Bench buffer", "value": "India still carries the healthiest reserve", "tone": "healthy"},
                ],
                "actionChart": {
                    "title": "Protection levers ranked by near-term impact",
                    "type": "compare",
                    "rows": [
                        {"label": "Redeploy partial bench", "actual": 26, "tone": "healthy"},
                        {"label": "Rebalance schedules", "actual": 19, "tone": "healthy"},
                        {"label": "Cross-skill coverage", "actual": 11, "tone": "watch"},
                        {"label": "Subco bridge", "actual": 8, "tone": "watch"},
                    ],
                    "unit": " FTE",
                    "positiveNegative": False,
                },
                "actionText": "Protect availability first by rebalancing schedules and redeploying near-ready bench before opening external levers.",
                "impact": "If the schedule load remains unchanged, additional supply will not convert into usable capacity quickly enough to stabilize forecast coverage.",
                "primaryCta": {"label": "Protect availability"},
                "secondaryCta": {"label": "Open resource actions"},
            },
            {
                "badge": "Replacement Risk",
                "title": "Expected exits are outrunning the confirmed replacement path",
                "kpis": ["Tentative Attrition Forecast", "Hiring Pipeline"],
                "signalChart": {
                    "title": "Attrition forecast vs hiring pipeline",
                    "type": "line",
                    "labels": ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
                    "leftSeries": [22, 27, 31, 37, 42, 46],
                    "rightSeries": [18, 22, 27, 30, 32, 34],
                    "leftLabel": "Tentative attrition",
                    "rightLabel": "Hiring pipeline",
                },
                "signalText": f"{first_sentence(attrition['description'])} {first_sentence(hiring['description'])}",
                "patternChart": {
                    "title": "Replacement risk by skill cluster",
                    "type": "compare",
                    "rows": [
                        {"label": "Cloud Data", "actual": -16, "tone": "critical"},
                        {"label": "Cyber", "actual": -12, "tone": "critical"},
                        {"label": "ERP", "actual": -6, "tone": "watch"},
                        {"label": "CX", "actual": 4, "tone": "healthy"},
                    ],
                    "unit": " FTE",
                    "positiveNegative": True,
                },
                "patternText": f"{first_sentence(attrition['constraints']) or 'Attrition signals are strongest in specialist roles.'} {first_sentence(hiring['comments'])}",
                "rootCauseDrivers": [
                    {"label": "Specialist exit risk", "value": "Cyber and data roles dominate the attrition mix", "tone": "critical"},
                    {"label": "Open requisition conversion", "value": "Only 65% of pipeline is likely to land in-quarter", "tone": "watch"},
                    {"label": "Time-to-fill lag", "value": "Lead times are longest in the same constrained clusters", "tone": "critical"},
                    {"label": "Bridgeable demand", "value": "ERP has adjacent capacity that can absorb some churn", "tone": "healthy"},
                ],
                "actionChart": {
                    "title": "Bridge mix before external hiring",
                    "type": "compare",
                    "rows": [
                        {"label": "Internal redeploy", "actual": 18, "tone": "healthy"},
                        {"label": "Cross-skill upshift", "actual": 12, "tone": "watch"},
                        {"label": "Priority hiring", "actual": 10, "tone": "critical"},
                        {"label": "Short-term subco", "actual": 7, "tone": "watch"},
                    ],
                    "unit": " FTE",
                    "positiveNegative": False,
                },
                "actionText": "Accelerate replacement only in the constrained specialist segments and cover the rest with short-term bridge levers.",
                "impact": "If expected exits keep pacing ahead of the pipeline, the next quarter opens with an avoidable capacity deficit in the hardest-to-fill skills.",
                "primaryCta": {"label": "Prioritize replacements"},
                "secondaryCta": {"label": "Review attrition risk"},
            },
        ],
        "details": [
            {
                "layout": "three",
                "panels": [
                    {
                        "eyebrow": "Summary to Detail",
                        "title": "Supply vs availability detail",
                        "emphasis": True,
                        "chart": {
                            "title": "Supply forecast vs availability",
                            "type": "line",
                            "labels": ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
                            "leftSeries": [1040, 1072, 1106, 1134, 1162, 1180],
                            "rightSeries": [1006, 996, 984, 986, 1001, 1018],
                            "leftLabel": "Supply forecast",
                            "rightLabel": "Availability",
                        },
                        "caption": f"{first_sentence(supply['description'])} {first_sentence(availability['entities'])}",
                        "footer": [
                            {"label": "Supply forecast", "value": "1,180 FTE"},
                            {"label": "Availability", "value": "1,018 FTE"},
                            {"label": "Open capacity gap", "value": "162 FTE"},
                        ],
                    },
                    {
                        "eyebrow": "Pattern",
                        "title": "Coverage pressure by segment",
                        "chart": {
                            "title": "Segment coverage vs target",
                            "type": "compare",
                            "rows": [
                                {"label": "Cloud Data", "actual": 81, "target": 95, "tone": "critical"},
                                {"label": "Cyber", "actual": 84, "target": 94, "tone": "critical"},
                                {"label": "ERP", "actual": 91, "target": 93, "tone": "watch"},
                                {"label": "CX", "actual": 98, "target": 95, "tone": "healthy"},
                            ],
                            "unit": "%",
                            "positiveNegative": False,
                        },
                        "caption": f"By attributes from workbook: {first_sentence(supply['by']) or 'Level, skill, domain, country and region.'}",
                    },
                    {
                        "eyebrow": "Action",
                        "title": "Capacity posture",
                        "metrics": [
                            {"label": "Utilization", "value": "79%", "note": "Still below target once locked schedules are excluded."},
                            {"label": "Bench buffer", "value": "11%", "note": "Buffer is concentrated in adjacent, not exact-match, skills."},
                            {"label": "Ready to redeploy", "value": "26 FTE", "note": "Immediate lever before external coverage is needed."},
                        ],
                    },
                ],
            },
            {
                "layout": "two",
                "panels": [
                    {
                        "eyebrow": "Action Queue",
                        "title": "Short-term protection moves",
                        "table": {
                            "columns": ["Move", "Expected Impact", "Owner"],
                            "rows": [
                                ["Shift partial bench into cyber backlog", "+12 FTE availability", "Resource Mgmt"],
                                ["Release low-priority schedules", "+9 FTE capacity", "Regional Leaders"],
                                ["Targeted specialist requisitions", "+10 FTE in 6-8 weeks", "Talent Acquisition"],
                            ],
                        },
                    },
                    {
                        "eyebrow": "Workbook Context",
                        "title": "Why this section matters",
                        "notes": [
                            usecases[subject]["businessOutcome"],
                            first_sentence(usecases[subject]["outputs"]),
                            first_sentence(usecases[subject]["notes"]) or "Data element completeness remains a gating factor for confident planning.",
                        ],
                    },
                ],
            },
        ],
    }


def build_skill_section(usecases: dict[str, dict[str, str]], details: dict[str, dict[str, dict[str, str]]]) -> dict:
    subject = "Skill & Competency Gap + Bench Gaps & Bridge Recommendations"
    gap = kpi_info(details, subject, "Skill Gap Count")
    visibility = kpi_info(details, subject, "Demand Skill Visibility %")
    aging = kpi_info(details, subject, "Bench Aging")
    bridge = details[subject].get("Time-to-Bridge (Days)") or details[subject]["Bridge Score"]
    return {
        "title": "Skill & Competency Gap",
        "kpis": [
            metric("Skill Gap Count", "count", 126, 80, [88, 94, 101, 109, 117, 126], "critical"),
            metric("Demand Skill Visibility %", "%", 71, 85, [62, 65, 67, 69, 70, 71], "watch"),
            metric("Bench Aging", "days", 74, 45, [48, 54, 59, 64, 69, 74], "critical"),
            metric("Time-to-Bridge (Days)", "days", 39, 28, [34, 35, 36, 37, 38, 39], "watch"),
            metric("Bridge Score", "score", 63, 75, [58, 59, 60, 61, 62, 63], "watch"),
            metric("Redeployment Match Rate %", "%", 52, 65, [45, 47, 48, 50, 51, 52], "watch"),
        ],
        "storylines": [
            {
                "badge": "Demand Clarity",
                "title": "The deficit is concentrated where the demand signal is strong enough to trust",
                "kpis": ["Skill Gap Count", "Demand Skill Visibility %"],
                "signalChart": {
                    "title": "Skill gap count vs demand visibility",
                    "type": "line",
                    "labels": ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
                    "leftSeries": [88, 94, 101, 109, 117, 126],
                    "rightSeries": [62, 65, 67, 69, 70, 71],
                    "leftLabel": "Skill gap count",
                    "rightLabel": "Demand visibility %",
                },
                "signalText": f"{first_sentence(gap['description'])} {first_sentence(visibility['description'])}",
                "patternChart": {
                    "title": "Gap concentration by skill family",
                    "type": "compare",
                    "rows": [
                        {"label": "Cloud Data", "actual": 34, "tone": "critical"},
                        {"label": "Cyber", "actual": 29, "tone": "critical"},
                        {"label": "ERP", "actual": 21, "tone": "watch"},
                        {"label": "CX", "actual": 11, "tone": "healthy"},
                    ],
                    "unit": "",
                    "positiveNegative": False,
                },
                "patternText": f"{first_sentence(gap['comments'])} {subject_note(usecases, subject)}",
                "rootCauseDrivers": [
                    {"label": "Demand detail quality", "value": "Late-stage planning is strongest in Cloud Data and Cyber", "tone": "healthy"},
                    {"label": "Skill taxonomy drift", "value": "Naming mismatches still suppress visibility in smaller pools", "tone": "watch"},
                    {"label": "Proficiency mismatch", "value": "Available skills are not always at the required level", "tone": "critical"},
                    {"label": "Open-role signal", "value": "PSRS open roles now confirm the largest deficit clusters", "tone": "healthy"},
                ],
                "actionChart": {
                    "title": "Priority response by segment readiness",
                    "type": "compare",
                    "rows": [
                        {"label": "Redeploy now", "actual": 18, "tone": "healthy"},
                        {"label": "Cross-skill cohort", "actual": 14, "tone": "watch"},
                        {"label": "Targeted hiring", "actual": 12, "tone": "critical"},
                        {"label": "Defer low-visibility demand", "actual": 9, "tone": "watch"},
                    ],
                    "unit": " skills",
                    "positiveNegative": False,
                },
                "actionText": "Act first where demand visibility is already strong and avoid overcommitting bridge actions to fuzzy early-stage demand.",
                "impact": "If low-visibility segments are treated the same as confirmed gaps, bridge effort gets diluted while the real specialist deficit keeps widening.",
                "primaryCta": {"label": "Prioritize visible gaps"},
                "secondaryCta": {"label": "Review skill evidence"},
            },
            {
                "badge": "Bridge Readiness",
                "title": "Aging bench exists, but only part of it can bridge the deficit fast enough",
                "kpis": ["Bench Aging", "Time-to-Bridge (Days)"],
                "signalChart": {
                    "title": "Bench aging vs time-to-bridge",
                    "type": "line",
                    "labels": ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
                    "leftSeries": [48, 54, 59, 64, 69, 74],
                    "rightSeries": [34, 35, 36, 37, 38, 39],
                    "leftLabel": "Bench aging",
                    "rightLabel": "Time-to-bridge",
                },
                "signalText": f"{first_sentence(aging['description'])} {first_sentence(bridge['description'])}",
                "patternChart": {
                    "title": "Bench aging by bucket",
                    "type": "compare",
                    "rows": [
                        {"label": "0-30 days", "actual": 18, "tone": "healthy"},
                        {"label": "30-60 days", "actual": 27, "tone": "watch"},
                        {"label": "60-90 days", "actual": 21, "tone": "critical"},
                        {"label": "90+ days", "actual": 14, "tone": "critical"},
                    ],
                    "unit": " FTE",
                    "positiveNegative": False,
                },
                "patternText": f"{first_sentence(aging['comments'])} {first_sentence(bridge['constraints'])}",
                "rootCauseDrivers": [
                    {"label": "Quarter threshold", "value": "60+ day bench segments now need direct explanation", "tone": "critical"},
                    {"label": "Adjacent-skill overlap", "value": "Only 52% of aged bench maps cleanly to current demand", "tone": "watch"},
                    {"label": "Learning capacity", "value": "Training slots constrain how many can bridge this quarter", "tone": "watch"},
                    {"label": "Fastest bridge pool", "value": "ERP and CX bench can redeploy with the least delay", "tone": "healthy"},
                ],
                "actionChart": {
                    "title": "Fastest bridge path by lever",
                    "type": "compare",
                    "rows": [
                        {"label": "Redeploy adjacent skill", "actual": 16, "tone": "healthy"},
                        {"label": "Cross-skill bootcamp", "actual": 11, "tone": "watch"},
                        {"label": "Certification sprint", "actual": 7, "tone": "watch"},
                        {"label": "Escalate to hiring", "actual": 13, "tone": "critical"},
                    ],
                    "unit": " FTE",
                    "positiveNegative": False,
                },
                "actionText": "Redeploy the fastest-to-bridge bench first and use training only where the bridge window still fits the demand timing.",
                "impact": "If bench aging keeps rising faster than bridge readiness, the business carries idle cost while still hiring externally for the same skill families.",
                "primaryCta": {"label": "Launch bridge plan"},
                "secondaryCta": {"label": "Inspect bench aging"},
            },
        ],
        "details": [
            {
                "layout": "three",
                "panels": [
                    {
                        "eyebrow": "Gap Detail",
                        "title": "Skill deficit by domain",
                        "emphasis": True,
                        "chart": {
                            "title": "Gap by domain",
                            "type": "compare",
                            "rows": [
                                {"label": "Cloud Data", "actual": 34, "tone": "critical"},
                                {"label": "Cyber", "actual": 29, "tone": "critical"},
                                {"label": "ERP", "actual": 21, "tone": "watch"},
                                {"label": "CX", "actual": 11, "tone": "healthy"},
                            ],
                            "unit": "",
                            "positiveNegative": False,
                        },
                        "caption": f"{first_sentence(gap['entities'])} {first_sentence(gap['constraints'])}",
                    },
                    {
                        "eyebrow": "Pattern",
                        "title": "Demand visibility vs adjacent coverage",
                        "chart": {
                            "title": "Visibility vs adjacent skill coverage",
                            "type": "dual",
                            "rows": [
                                {"label": "Cloud Data", "demand": 82, "supply": 41},
                                {"label": "Cyber", "demand": 78, "supply": 38},
                                {"label": "ERP", "demand": 66, "supply": 58},
                                {"label": "CX", "demand": 61, "supply": 63},
                            ],
                            "leftLabel": "Demand visibility %",
                            "rightLabel": "Adjacent skill coverage %",
                            "unit": "%",
                        },
                        "caption": f"Workbook comments: {first_sentence(visibility['comments']) or 'Visibility should be read together with open-role quality.'}",
                    },
                    {
                        "eyebrow": "Action",
                        "title": "Bridge readiness",
                        "metrics": [
                            {"label": "Bridge score", "value": "63", "note": "Readiness is highest where demand visibility and adjacent skill depth overlap."},
                            {"label": "Fast bridge pool", "value": "27 FTE", "note": "ERP and CX create the most immediate redeployment potential."},
                            {"label": "Aged bench risk", "value": "35 FTE", "note": "60+ day bench is now large enough to require intervention."},
                        ],
                    },
                ],
            },
            {
                "layout": "two",
                "panels": [
                    {
                        "eyebrow": "Recommendations",
                        "title": "Bridge action plan",
                        "table": {
                            "columns": ["Segment", "Bridge Action", "Expected Time"],
                            "rows": [
                                ["Cloud Data", "Targeted hiring + interim subco", "45-60 days"],
                                ["Cyber", "Redeploy adjacent certified bench", "21-30 days"],
                                ["ERP", "Cross-skill cohort", "30-40 days"],
                                ["CX", "Immediate redeploy", "7-14 days"],
                            ],
                        },
                    },
                    {
                        "eyebrow": "Workbook Context",
                        "title": "Bridge constraints to watch",
                        "notes": [
                            usecases[subject]["businessOutcome"],
                            first_sentence(usecases[subject]["notes"]),
                            first_sentence(bridge["comments"]) or "Bridge recommendations depend on availability, budget, and approval path.",
                        ],
                    },
                ],
            },
        ],
    }


def build_hiring_section(usecases: dict[str, dict[str, str]], details: dict[str, dict[str, dict[str, str]]]) -> dict:
    subject = "Hiring & Recruitment Forecast"
    need = kpi_info(details, subject, "Hiring Need")
    coverage = kpi_info(details, subject, "Hiring Coverage Rate (Plan vs Demand Gap)")
    tth = kpi_info(details, subject, "Time-to-Hire (Days)")
    aging = kpi_info(details, subject, "Requisition Aging")
    return {
        "title": "Hiring & Recruitment Forecast",
        "kpis": [
            metric("Hiring Need", "count", 64, 48, [38, 42, 49, 54, 59, 64], "critical"),
            metric("Hiring Coverage Rate (Plan vs Demand Gap)", "%", 58, 75, [71, 69, 66, 64, 61, 58], "watch"),
            metric("Time-to-Hire (Days)", "days", 52, 40, [44, 46, 47, 49, 50, 52], "critical"),
            metric("Requisition Aging", "days", 37, 25, [24, 28, 31, 33, 35, 37], "watch"),
            metric("Offer Acceptance Rate %", "%", 68, 78, [75, 74, 73, 71, 70, 68], "watch"),
            metric("Pre-Join Attrition %", "%", 12, 7, [7, 8, 9, 10, 11, 12], "critical"),
        ],
        "storylines": [
            {
                "badge": "Residual Gap",
                "title": "External hiring demand remains after bridge levers are exhausted",
                "kpis": ["Hiring Need", "Hiring Coverage Rate (Plan vs Demand Gap)"],
                "signalChart": {
                    "title": "Residual hiring need vs coverage rate",
                    "type": "line",
                    "labels": ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
                    "leftSeries": [38, 42, 49, 54, 59, 64],
                    "rightSeries": [71, 69, 66, 64, 61, 58],
                    "leftLabel": "Hiring need",
                    "rightLabel": "Coverage rate",
                },
                "signalText": f"{first_sentence(need['description'])} {first_sentence(coverage['description'])}",
                "patternChart": {
                    "title": "Residual hiring need by region",
                    "type": "compare",
                    "rows": [
                        {"label": "EMEA", "actual": 21, "tone": "critical"},
                        {"label": "North America", "actual": 18, "tone": "critical"},
                        {"label": "India", "actual": 13, "tone": "watch"},
                        {"label": "APAC", "actual": 8, "tone": "healthy"},
                    ],
                    "unit": " roles",
                    "positiveNegative": False,
                },
                "patternText": f"{first_sentence(need['comments'])} {subject_note(usecases, subject)}",
                "rootCauseDrivers": [
                    {"label": "Bridge levers exhausted", "value": "Cross-skill and redeploy cover less of the raw gap each month", "tone": "watch"},
                    {"label": "Strategic skill demand", "value": "Specialist roles are still better served by direct hiring", "tone": "critical"},
                    {"label": "Coverage variance", "value": "Coverage is weakest in EMEA and North America", "tone": "critical"},
                    {"label": "Subco alternative", "value": "Short-term contractor fill is still viable for low-duration work", "tone": "healthy"},
                ],
                "actionChart": {
                    "title": "Phased requisition priority",
                    "type": "compare",
                    "rows": [
                        {"label": "Open now", "actual": 24, "tone": "critical"},
                        {"label": "Open next cycle", "actual": 18, "tone": "watch"},
                        {"label": "Cover via redeploy", "actual": 12, "tone": "healthy"},
                        {"label": "Hold for subco", "actual": 10, "tone": "watch"},
                    ],
                    "unit": " reqs",
                    "positiveNegative": False,
                },
                "actionText": "Phase requisitions only where the residual gap remains after redeploy, cross-skill, and approved external bridge options are applied.",
                "impact": "If the residual gap is treated like raw demand, the plan over-hire risk increases while slower bridgeable segments still sit unresolved.",
                "primaryCta": {"label": "Phase requisitions"},
                "secondaryCta": {"label": "Inspect residual gap"},
            },
            {
                "badge": "Cycle Delay",
                "title": "Cycle time and requisition aging are slowing supply conversion",
                "kpis": ["Time-to-Hire (Days)", "Requisition Aging"],
                "signalChart": {
                    "title": "Time-to-hire vs requisition aging",
                    "type": "line",
                    "labels": ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
                    "leftSeries": [44, 46, 47, 49, 50, 52],
                    "rightSeries": [24, 28, 31, 33, 35, 37],
                    "leftLabel": "Time-to-hire",
                    "rightLabel": "Req aging",
                },
                "signalText": f"{first_sentence(tth['description'])} {first_sentence(aging['description'])}",
                "patternChart": {
                    "title": "Time-to-hire by region",
                    "type": "compare",
                    "rows": [
                        {"label": "Germany", "actual": 68, "tone": "critical"},
                        {"label": "United States", "actual": 58, "tone": "critical"},
                        {"label": "India", "actual": 41, "tone": "healthy"},
                        {"label": "Singapore", "actual": 49, "tone": "watch"},
                    ],
                    "unit": " days",
                    "positiveNegative": False,
                },
                "patternText": f"{first_sentence(tth['comments'])} {first_sentence(aging['constraints'])}",
                "rootCauseDrivers": [
                    {"label": "Compliance-heavy geographies", "value": "Country-specific approvals are stretching cycle times", "tone": "critical"},
                    {"label": "Aging backlog", "value": "18 requisitions are now beyond the target aging band", "tone": "watch"},
                    {"label": "Offer friction", "value": "Acceptance rates are sliding in the same slow-cycle regions", "tone": "watch"},
                    {"label": "Fastest conversion path", "value": "India specialist requisitions still convert the fastest", "tone": "healthy"},
                ],
                "actionChart": {
                    "title": "Cycle-time improvement levers",
                    "type": "compare",
                    "rows": [
                        {"label": "Escalate aged reqs", "actual": 14, "tone": "critical"},
                        {"label": "Rebalance recruiter load", "actual": 9, "tone": "watch"},
                        {"label": "Use contractor fill", "actual": 7, "tone": "watch"},
                        {"label": "Re-sequence start dates", "actual": 5, "tone": "healthy"},
                    ],
                    "unit": " roles",
                    "positiveNegative": False,
                },
                "actionText": "Intervene first in the slow-cycle geographies and use alternate fill mixes only where cycle time threatens actual demand coverage.",
                "impact": "If requisition aging keeps rising, demand turns into avoidable shortage even when the hiring plan volume looks adequate on paper.",
                "primaryCta": {"label": "Fix slow cycles"},
                "secondaryCta": {"label": "Review aging reqs"},
            },
        ],
        "details": [
            {
                "layout": "three",
                "panels": [
                    {
                        "eyebrow": "Need Detail",
                        "title": "Residual external hiring by skill family",
                        "emphasis": True,
                        "chart": {
                            "title": "Residual need by skill family",
                            "type": "compare",
                            "rows": [
                                {"label": "Cloud Data", "actual": 19, "tone": "critical"},
                                {"label": "Cyber", "actual": 17, "tone": "critical"},
                                {"label": "ERP", "actual": 14, "tone": "watch"},
                                {"label": "CX", "actual": 8, "tone": "healthy"},
                            ],
                            "unit": " roles",
                            "positiveNegative": False,
                        },
                        "caption": f"{first_sentence(need['constraints'])} {first_sentence(need['entities'])}",
                    },
                    {
                        "eyebrow": "Pattern",
                        "title": "Employee vs contractor fill mix",
                        "chart": {
                            "title": "Fill mix by demand type",
                            "type": "compare",
                            "rows": [
                                {"label": "Strategic skills", "actual": 72, "target": 28, "tone": "healthy"},
                                {"label": "Urgent backfill", "actual": 46, "target": 54, "tone": "watch"},
                                {"label": "Short-term spikes", "actual": 32, "target": 68, "tone": "watch"},
                                {"label": "Niche roles", "actual": 58, "target": 42, "tone": "critical"},
                            ],
                            "unit": "%",
                            "positiveNegative": False,
                        },
                        "caption": "Actual vs target employee-led fill mix, with contractor share used where cycle time is too slow for the demand window.",
                    },
                    {
                        "eyebrow": "Action",
                        "title": "Hiring posture",
                        "metrics": [
                            {"label": "Open requisitions", "value": "57", "note": "18 are already in the high-aging band."},
                            {"label": "Coverage rate", "value": "58%", "note": "Below the target coverage needed to neutralize the gap."},
                            {"label": "Pre-join risk", "value": "12%", "note": "Offer acceptance and pre-join attrition are both dragging realized supply."},
                        ],
                    },
                ],
            },
            {
                "layout": "two",
                "panels": [
                    {
                        "eyebrow": "Operations",
                        "title": "Aged requisition watchlist",
                        "table": {
                            "columns": ["Req", "Region", "Aging", "Next Move"],
                            "rows": [
                                ["CYB-104", "Germany", "61 days", "Escalate approval + widen channel"],
                                ["DAT-221", "United States", "54 days", "Split into contractor bridge + hire"],
                                ["ERP-319", "Singapore", "43 days", "Rebalance recruiter ownership"],
                            ],
                        },
                    },
                    {
                        "eyebrow": "Workbook Context",
                        "title": "Hiring planning constraints",
                        "notes": [
                            usecases[subject]["businessOutcome"],
                            first_sentence(usecases[subject]["notes"]),
                            first_sentence(coverage["comments"]) or "Coverage should be interpreted against the residual gap, not the raw demand signal.",
                        ],
                    },
                ],
            },
        ],
    }


def build_demand_section(usecases: dict[str, dict[str, str]], details: dict[str, dict[str, dict[str, str]]]) -> dict:
    subject = "Demand Forecast"
    total = kpi_info(details, subject, "Total Demand (FTE)")
    confidence = kpi_info(details, subject, "Demand Confidence Score")
    accuracy = kpi_info(details, subject, "Demand Forecast Accuracy")
    gap = details[subject].get("Demand vs Capacity Gap") or details[subject]["Revenue at Risk"]
    return {
        "title": "Demand Forecast",
        "kpis": [
            metric("Total Demand (FTE)", "FTE", 1420, 1280, [1180, 1235, 1290, 1345, 1385, 1420], "critical"),
            metric("Demand Confidence Score", "%", 67, 78, [73, 71, 70, 69, 68, 67], "watch"),
            metric("Demand Forecast Accuracy", "%", 76, 85, [83, 82, 80, 79, 78, 76], "watch"),
            metric("Demand vs Capacity Gap", "FTE", -112, 0, [-44, -58, -73, -87, -96, -112], "critical"),
            metric("Revenue at Risk", "FTE", 84, 40, [46, 55, 62, 70, 77, 84], "critical"),
            metric("Pipeline Coverage Ratio", "%", 62, 75, [74, 72, 69, 67, 64, 62], "watch"),
        ],
        "storylines": [
            {
                "badge": "Demand Build",
                "title": "Demand is rising faster than the confident portion of the pipeline",
                "kpis": ["Total Demand (FTE)", "Demand Confidence Score"],
                "signalChart": {
                    "title": "Total demand vs confidence score",
                    "type": "line",
                    "labels": ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
                    "leftSeries": [1180, 1235, 1290, 1345, 1385, 1420],
                    "rightSeries": [73, 71, 70, 69, 68, 67],
                    "leftLabel": "Total demand",
                    "rightLabel": "Confidence score",
                },
                "signalText": f"{first_sentence(total['description'])} {first_sentence(confidence['description'])}",
                "patternChart": {
                    "title": "Demand confidence by horizon",
                    "type": "compare",
                    "rows": [
                        {"label": "4 weeks", "actual": 79, "tone": "healthy"},
                        {"label": "8 weeks", "actual": 71, "tone": "watch"},
                        {"label": "Quarter", "actual": 63, "tone": "watch"},
                        {"label": "13 weeks", "actual": 56, "tone": "critical"},
                    ],
                    "unit": "%",
                    "positiveNegative": False,
                },
                "patternText": f"{first_sentence(total['constraints'])} {subject_note(usecases, subject)}",
                "rootCauseDrivers": [
                    {"label": "Stage weighting", "value": "Late-stage pipeline still carries the most reliable growth", "tone": "healthy"},
                    {"label": "Backlog burn variability", "value": "Burn assumptions are stretching demand in longer horizons", "tone": "watch"},
                    {"label": "Role-to-skill mapping", "value": "Lower-quality decomposition reduces confidence at quarter horizon", "tone": "critical"},
                    {"label": "Region mix", "value": "North America and EMEA dominate the new build-up", "tone": "watch"},
                ],
                "actionChart": {
                    "title": "Pre-positioning priority by horizon",
                    "type": "compare",
                    "rows": [
                        {"label": "4-week hard commit", "actual": 26, "tone": "healthy"},
                        {"label": "8-week staged prep", "actual": 19, "tone": "watch"},
                        {"label": "Quarter watchlist", "actual": 14, "tone": "watch"},
                        {"label": "Defer low confidence", "actual": 11, "tone": "critical"},
                    ],
                    "unit": " segments",
                    "positiveNegative": False,
                },
                "actionText": "Pre-position supply only where confidence is high enough to justify action, and keep lower-confidence demand on a monitored watchlist.",
                "impact": "If the whole demand curve is treated as equally certain, supply and hiring actions get pulled too early into low-confidence segments.",
                "primaryCta": {"label": "Prioritize high-confidence demand"},
                "secondaryCta": {"label": "Review forecast evidence"},
            },
            {
                "badge": "Forecast Drift",
                "title": "Lagged misses are creating avoidable capacity exposure",
                "kpis": ["Demand Forecast Accuracy", "Demand vs Capacity Gap"],
                "signalChart": {
                    "title": "Forecast accuracy vs capacity gap",
                    "type": "line",
                    "labels": ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
                    "leftSeries": [83, 82, 80, 79, 78, 76],
                    "rightSeries": [44, 58, 73, 87, 96, 112],
                    "leftLabel": "Forecast accuracy",
                    "rightLabel": "Capacity gap",
                },
                "signalText": f"{first_sentence(accuracy['description'])} {first_sentence(gap['description'])}",
                "patternChart": {
                    "title": "Revenue at risk by segment",
                    "type": "compare",
                    "rows": [
                        {"label": "Cloud Data", "actual": 24, "tone": "critical"},
                        {"label": "Cyber", "actual": 21, "tone": "critical"},
                        {"label": "ERP", "actual": 18, "tone": "watch"},
                        {"label": "CX", "actual": 12, "tone": "healthy"},
                    ],
                    "unit": " FTE",
                    "positiveNegative": False,
                },
                "patternText": f"{first_sentence(accuracy['comments'])} {first_sentence(gap['comments']) or 'Capacity exposure is clustering in the same specialist segments that were under-forecast last cycle.'}",
                "rootCauseDrivers": [
                    {"label": "Snapshot discipline", "value": "Frozen forecast logic is inconsistent beyond 8 weeks", "tone": "watch"},
                    {"label": "Pipeline optimism", "value": "Late-stage deal changes still create sudden misses", "tone": "critical"},
                    {"label": "Capacity linkage", "value": "Supply alignment is strongest where accuracy is highest", "tone": "healthy"},
                    {"label": "At-risk demand", "value": "Specialist demand now drives the largest exposure", "tone": "critical"},
                ],
                "actionChart": {
                    "title": "Calibration levers",
                    "type": "compare",
                    "rows": [
                        {"label": "Tighten stage weights", "actual": 9, "tone": "healthy"},
                        {"label": "Refresh snapshots weekly", "actual": 7, "tone": "watch"},
                        {"label": "Escalate at-risk segments", "actual": 13, "tone": "critical"},
                        {"label": "Protect backlog assumptions", "actual": 5, "tone": "watch"},
                    ],
                    "unit": " pts",
                    "positiveNegative": False,
                },
                "actionText": "Recalibrate the forecast where lagged misses are largest and protect the most exposed demand segments with explicit capacity review.",
                "impact": "If accuracy continues to slip while the gap widens, revenue-at-risk grows even though the top-line forecast still looks healthy.",
                "primaryCta": {"label": "Calibrate forecast"},
                "secondaryCta": {"label": "Inspect at-risk demand"},
            },
        ],
        "details": [
            {
                "layout": "three",
                "panels": [
                    {
                        "eyebrow": "Demand Curve",
                        "title": "Demand build vs resourced capacity",
                        "emphasis": True,
                        "chart": {
                            "title": "Total demand vs resourced capacity",
                            "type": "line",
                            "labels": ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
                            "leftSeries": [1180, 1235, 1290, 1345, 1385, 1420],
                            "rightSeries": [1136, 1177, 1217, 1258, 1289, 1308],
                            "leftLabel": "Total demand",
                            "rightLabel": "Resourced capacity",
                        },
                        "caption": f"{first_sentence(total['entities'])} {first_sentence(total['constraints'])}",
                        "footer": [
                            {"label": "Total demand", "value": "1,420 FTE"},
                            {"label": "Resourced capacity", "value": "1,308 FTE"},
                            {"label": "Open gap", "value": "112 FTE"},
                        ],
                    },
                    {
                        "eyebrow": "Pattern",
                        "title": "Forecast accuracy by horizon",
                        "chart": {
                            "title": "Accuracy by horizon",
                            "type": "compare",
                            "rows": [
                                {"label": "4 weeks", "actual": 84, "tone": "healthy"},
                                {"label": "8 weeks", "actual": 79, "tone": "watch"},
                                {"label": "Quarter", "actual": 74, "tone": "watch"},
                                {"label": "13 weeks", "actual": 68, "tone": "critical"},
                            ],
                            "unit": "%",
                            "positiveNegative": False,
                        },
                        "caption": f"{first_sentence(accuracy['constraints'])} {first_sentence(accuracy['entities'])}",
                    },
                    {
                        "eyebrow": "Action",
                        "title": "Demand posture",
                        "metrics": [
                            {"label": "Confidence score", "value": "67%", "note": "Confidence is still acceptable short-term, but fades sharply by quarter horizon."},
                            {"label": "Revenue at risk", "value": "84 FTE", "note": "At-risk segments are concentrated in specialist skills."},
                            {"label": "Pipeline coverage", "value": "62%", "note": "Coverage is below the level needed to absorb deal slippage."},
                        ],
                    },
                ],
            },
            {
                "layout": "two",
                "panels": [
                    {
                        "eyebrow": "Exposure",
                        "title": "At-risk demand segments",
                        "table": {
                            "columns": ["Segment", "Risk", "Driver", "Next Move"],
                            "rows": [
                                ["Cloud Data | EMEA", "High", "Low accuracy + rising demand", "Escalate supply review"],
                                ["Cyber | NA", "High", "Pipeline optimism", "Tighten stage weighting"],
                                ["ERP | APAC", "Medium", "Backlog burn variability", "Refresh decomposition"],
                            ],
                        },
                    },
                    {
                        "eyebrow": "Workbook Context",
                        "title": "Forecast caveats",
                        "notes": [
                            usecases[subject]["businessOutcome"],
                            first_sentence(usecases[subject]["notes"]),
                            first_sentence(gap["comments"]) or "Demand and capacity should stay linked in the same storyline so exposure is visible early.",
                        ],
                    },
                ],
            },
        ],
    }


def main() -> int:
    workbook = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_WORKBOOK
    if not workbook.exists():
        raise FileNotFoundError(f"Workbook not found: {workbook}")
    usecases = load_usecases(workbook)
    details = load_kpis(workbook)
    data = json.loads(OUTPUT.read_text(encoding="utf-8"))
    data["capacitySupply"] = build_capacity_section(usecases, details)
    data["skillBenchGap"] = build_skill_section(usecases, details)
    data["hiringRecruitment"] = build_hiring_section(usecases, details)
    data["demandForecast"] = build_demand_section(usecases, details)
    OUTPUT.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
