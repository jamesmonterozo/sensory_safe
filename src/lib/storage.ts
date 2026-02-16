'use client';

import type { OfflinePredictionFallbackOutput } from "@/ai/flows/offline-prediction-fallback";
import type { FeatureWeight } from "@/ai/flows/personalize-prediction";

type AnalysisRecord = {
  id: string;
  result: OfflinePredictionFallbackOutput;
  timestamp: number;
};

const FEATURE_WEIGHTS_KEY = 'sensorysafe_feature_weights';
const ANALYSIS_HISTORY_KEY = 'sensorysafe_analysis_history';

const defaultWeights: Record<string, FeatureWeight> = {
  brightness: { mean: 0.5, variance: 0.1 },
  crowd_count: { mean: 0.5, variance: 0.1 },
  motion: { mean: 0.5, variance: 0.1 },
  clutter: { mean: 0.5, variance: 0.1 },
  saturation: { mean: 0.5, variance: 0.1 },
};

export const getFeatureWeights = (): Record<string, FeatureWeight> => {
  if (typeof window === 'undefined') return defaultWeights;
  try {
    const storedWeights = localStorage.getItem(FEATURE_WEIGHTS_KEY);
    return storedWeights ? JSON.parse(storedWeights) : defaultWeights;
  } catch (error) {
    console.error("Failed to parse feature weights from localStorage", error);
    return defaultWeights;
  }
};

export const updateFeatureWeights = (newWeights: Record<string, FeatureWeight>): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(FEATURE_WEIGHTS_KEY, JSON.stringify(newWeights));
  } catch (error) {
    console.error("Failed to save feature weights to localStorage", error);
  }
};

export const saveAnalysis = (result: OfflinePredictionFallbackOutput): string => {
  if (typeof window === 'undefined') return '';
  const id = crypto.randomUUID();
  const newRecord: AnalysisRecord = { id, result, timestamp: Date.now() };

  try {
    const history: AnalysisRecord[] = JSON.parse(localStorage.getItem(ANALYSIS_HISTORY_KEY) || '[]');
    history.unshift(newRecord);
    // Limit history to 10 entries to prevent localStorage bloat
    if (history.length > 10) {
      history.pop();
    }
    localStorage.setItem(ANALYSIS_HISTORY_KEY, JSON.stringify(history));
    return id;
  } catch (error) {
    console.error("Failed to save analysis to localStorage", error);
    try {
      localStorage.setItem(ANALYSIS_HISTORY_KEY, JSON.stringify([newRecord]));
      return id;
    } catch (innerError) {
      console.error("Critical error saving analysis to localStorage", innerError);
      return '';
    }
  }
};

export const getAnalysis = (id: string): AnalysisRecord | null => {
  if (typeof window === 'undefined') return null;
  try {
    const history: AnalysisRecord[] = JSON.parse(localStorage.getItem(ANALYSIS_HISTORY_KEY) || '[]');
    const record = history.find(r => r.id === id);
    return record || null;
  } catch (error) {
    console.error("Failed to retrieve analysis from localStorage", error);
    return null;
  }
};
