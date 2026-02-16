'use server';
/**
 * @fileOverview This file implements a Genkit flow for personalized prediction adaptation.
 * It updates Bayesian priors for feature weights based on user feedback to make sensory overload forecasts more accurate.
 *
 * - personalizePrediction - A function that handles the personalized prediction adaptation process.
 * - PersonalizePredictionAdaptationInput - The input type for the personalizePrediction function.
 * - PersonalizePredictionAdaptationOutput - The return type for the personalizePrediction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the schema for the feature weights
const FeatureWeightSchema = z.object({
  mean: z.number().describe('The mean of the feature weight distribution.'),
  variance: z
    .number()
    .describe('The variance of the feature weight distribution.')
    .refine(v => v > 0, 'Variance must be greater than 0'),
});
export type FeatureWeight = z.infer<typeof FeatureWeightSchema>;

// Define the input schema for the personalization flow
const PersonalizePredictionAdaptationInputSchema = z.object({
  analysis_id: z.string().describe('Unique ID for the analysis being feedbacked.'),
  previous_features: z.object({
    brightness: z.number().describe('Brightness feature value.'),
    crowd_count: z.number().describe('Crowd count feature value.'),
    motion: z.number().describe('Motion feature value.'),
    clutter: z.number().describe('Clutter feature value.'),
    saturation: z.number().describe('Saturation feature value.'),
  }).describe('The feature values from the original analysis.'),
  predicted_label: z
    .string()
    .describe('The predicted sensory overload label (low/moderate/high/risk).'),
  user_feedback_accurate: z
    .boolean()
    .describe(
      'Whether the user found the prediction to be accurate. True if accurate, False otherwise.'
    ),
  current_feature_weights: z
    .record(z.string(), FeatureWeightSchema)
    .describe('Current Bayesian prior weights for each feature.'),
});
export type PersonalizePredictionAdaptationInput = z.infer<
  typeof PersonalizePredictionAdaptationInputSchema
>;

// Define the output schema for the personalization flow
const PersonalizePredictionAdaptationOutputSchema = z.object({
  updated_feature_weights: z
    .record(z.string(), FeatureWeightSchema)
    .describe('Updated Bayesian prior weights for each feature after feedback.'),
});
export type PersonalizePredictionAdaptationOutput = z.infer<
  typeof PersonalizePredictionAdaptationOutputSchema
>;

/**
 * A Genkit tool to perform an online Bayesian update (normal-normal conjugate) on feature weights.
 * This function simulates the update logic for demonstration purposes.
 * In a production environment, this would involve more robust statistical calculations.
 */
const updateBayesianPriorsTool = ai.defineTool(
  {
    name: 'updateBayesianPriors',
    description: 'Updates Bayesian prior feature weights based on user feedback.',
    inputSchema: PersonalizePredictionAdaptationInputSchema,
    outputSchema: PersonalizePredictionAdaptationOutputSchema,
  },
  async ({ previous_features, predicted_label, user_feedback_accurate, current_feature_weights }) => {
    const updatedWeights = { ...current_feature_weights };
    const learningRate = 0.05; // Small constant for adjustments
    const varianceAdjustmentFactor = 0.1; // Factor to adjust variance

    for (const featureName of Object.keys(previous_features)) {
      const featureValue = (previous_features as any)[featureName]; // Access feature value dynamically
      const currentWeight = updatedWeights[featureName] || { mean: 0.5, variance: 0.1 }; // Default if not present

      if (user_feedback_accurate) {
        // If accurate, slightly reduce variance, indicating higher confidence
        updatedWeights[featureName] = {
          mean: currentWeight.mean,
          variance: Math.max(0.01, currentWeight.variance * (1 - varianceAdjustmentFactor)),
        };
      } else {
        // If inaccurate, adjust mean and increase variance
        let adjustment = 0;
        // Simple heuristic: if predicted was high but user said it was wrong. Could mean the feature impact was overestimated.
        // If predicted was low but user said it was wrong. Could mean the feature impact was underestimated.
        // This simplified logic assumes 'high' labels correspond to higher feature impact.
        // More sophisticated logic would map labels to a numerical "actual score" and compare to predicted.
        if (predicted_label === 'high' || predicted_label === 'risk') {
            adjustment = -learningRate * featureValue; // Adjust inversely to feature value
        } else if (predicted_label === 'low') {
            adjustment = learningRate * featureValue; // Adjust proportionally to feature value
        }

        updatedWeights[featureName] = {
          mean: currentWeight.mean + adjustment,
          variance: currentWeight.variance * (1 + varianceAdjustmentFactor), // Increase uncertainty
        };
      }
    }

    // Ensure variances remain positive and means within reasonable bounds if applicable
    for (const key in updatedWeights) {
      updatedWeights[key].variance = Math.max(0.001, updatedWeights[key].variance);
      // Optional: Clamp mean if weights are expected to be within a certain range, e.g., 0-1
      // updatedWeights[key].mean = Math.min(1, Math.max(0, updatedWeights[key].mean));
    }

    return { updated_feature_weights: updatedWeights };
  }
);

/**
 * Defines the Genkit flow for personalizing prediction adaptation.
 * This flow orchestrates the update of Bayesian feature weights based on user feedback.
 */
const personalizePredictionFlow = ai.defineFlow(
  {
    name: 'personalizePredictionFlow',
    inputSchema: PersonalizePredictionAdaptationInputSchema,
    outputSchema: PersonalizePredictionAdaptationOutputSchema,
  },
  async (input) => {
    // The LLM is not directly involved in the Bayesian calculation.
    // The flow directly calls the tool responsible for the statistical update.
    const { updated_feature_weights } = await updateBayesianPriorsTool(input);
    return { updated_feature_weights };
  }
);

/**
 * Exports the main function for personalized prediction adaptation.
 * This function serves as a wrapper to execute the Genkit flow.
 *
 * @param input The input containing previous analysis features, predicted label, user feedback, and current feature weights.
 * @returns The updated Bayesian prior weights for each feature.
 */
export async function personalizePrediction(
  input: PersonalizePredictionAdaptationInput
): Promise<PersonalizePredictionAdaptationOutput> {
  return personalizePredictionFlow(input);
}
