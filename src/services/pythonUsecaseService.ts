import {
  pythonPersonaUseCaseFocus,
  pythonSubjectData,
  type PythonPersonaFocus,
  type PythonSubjectArea,
} from "../data/pythonUsecaseData";

const toSubjectArea = (useCaseFamily: string): PythonSubjectArea | null => {
  if (useCaseFamily === "supply-vs-demand") {
    return "Supply Vs Demand";
  }
  if (useCaseFamily === "delivery-mix") {
    return "Delivery Mix";
  }
  return null;
};

export const getPythonSubjectAnalytics = (useCaseFamily: string) => {
  const subject = toSubjectArea(useCaseFamily);
  if (!subject) {
    return null;
  }
  return pythonSubjectData[subject];
};

export const getPythonPersonaUseCases = (
  personaLabel: "CSS EVP" | "Resource Mgmt",
  useCaseFamily: string,
): PythonPersonaFocus[] => {
  const subject = toSubjectArea(useCaseFamily);
  if (!subject) {
    return [];
  }
  return pythonPersonaUseCaseFocus[personaLabel]?.[subject] ?? [];
};

export const computeSupplyDemandGapClosure = (input: {
  redeploy: number;
  crossSkill: number;
  hiring: number;
  subcontract: number;
  currentGap: number;
}) => {
  const closure = input.redeploy + input.crossSkill + input.hiring + input.subcontract;
  const residualGap = input.currentGap - closure;
  return {
    closure,
    residualGap,
    status: residualGap <= 0 ? "closed" : residualGap <= 20 ? "watch" : "open",
  };
};

export const computeDeliveryMixVariance = (input: {
  local: number;
  interRegion: number;
  globalPool: number;
  subcontractor: number;
}) => {
  const target = { local: 48, interRegion: 16, globalPool: 24, subcontractor: 12 };
  return {
    localVariance: input.local - target.local,
    interRegionVariance: input.interRegion - target.interRegion,
    globalVariance: input.globalPool - target.globalPool,
    subcontractorVariance: input.subcontractor - target.subcontractor,
  };
};
