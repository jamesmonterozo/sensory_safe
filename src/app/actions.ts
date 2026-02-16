'use server';

import { offlinePredictionFallback, OfflinePredictionFallbackOutput } from '@/ai/flows/offline-prediction-fallback';
import { personalizePrediction, PersonalizePredictionAdaptationInput, PersonalizePredictionAdaptationOutput } from '@/ai/flows/personalize-prediction';

export async function analyzeImage(photoDataUri: string): Promise<OfflinePredictionFallbackOutput> {
  try {
    const result = await offlinePredictionFallback({ photoDataUri });
    return result;
  } catch (error) {
    console.error('Error in analyzeImage:', error);
    throw new Error('Failed to analyze the image.');
  }
}

export async function submitFeedback(input: PersonalizePredictionAdaptationInput): Promise<PersonalizePredictionAdaptationOutput> {
  try {
    const result = await personalizePrediction(input);
    return result;
  } catch (error) {
    console.error('Error in submitFeedback:', error);
    throw new Error('Failed to submit feedback.');
  }
}
