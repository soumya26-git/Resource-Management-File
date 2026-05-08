export type RmData = {
  summary: {
    fte: number;
    supply: number;
    availability: number;
    utilization: number;
    demand: number;
    gap: number;
  };
  demandSupplyTrend: Array<{ month: string; demand: number; supply: number }>;
  gapBySkill: Array<{ skill: string; demand: number; supply: number }>;
  hiring: {
    pipeline: number;
    timeToHire: number;
  };
  attrition: {
    current: number;
  };
};

export const rmData: RmData;