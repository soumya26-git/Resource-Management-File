export const rmData = {
  summary: {
    fte: 12000,
    supply: 14000,
    availability: 2200,
    utilization: 84,
    demand: 15500,
    gap: -1500,
  },

  demandSupplyTrend: [
    { month: "Jan", demand: 13000, supply: 12500 },
    { month: "Feb", demand: 13500, supply: 12800 },
    { month: "Mar", demand: 14500, supply: 13200 },
    { month: "Apr", demand: 15500, supply: 14000 },
  ],

  gapBySkill: [
    { skill: "Cloud", demand: 3000, supply: 2200 },
    { skill: "Data", demand: 2500, supply: 2400 },
    { skill: "AI/ML", demand: 2000, supply: 1200 },
  ],

  hiring: {
    pipeline: 800,
    timeToHire: 60,
  },

  attrition: {
    current: 11.5,
  },
};
