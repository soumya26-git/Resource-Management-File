import {
  computeDeliveryMixVariance,
  computeSupplyDemandGapClosure,
  getPythonPersonaUseCases,
  getPythonSubjectAnalytics,
} from "../services/pythonUsecaseService";

export const usePythonUsecaseIntegration = () => {
  return {
    getAnalytics: getPythonSubjectAnalytics,
    getPersonaUseCases: getPythonPersonaUseCases,
    runSupplyDemandSimulator: computeSupplyDemandGapClosure,
    runDeliveryMixSimulator: computeDeliveryMixVariance,
  };
};
