'use server';
/**
 * @fileOverview This file implements a Genkit flow for cloud-based sensory overload prediction.
 * It serves as a fallback mechanism for client-side on-device predictions, to be used when an internet connection is available.
 *
 * - offlinePredictionFallback - A function that handles the sensory overload prediction process.
 * - OfflinePredictionFallbackInput - The input type for the offlinePredictionFallback function.
 * - OfflinePredictionFallbackOutput - The return type for the offlinePredictionFallback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input schema
const OfflinePredictionFallbackInputSchema = z
  .object({
    photoDataUri: z
      .string()
      .optional()
      .describe(
        "A photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
      ),
    videoDataUri: z
      .string()
      .optional()
      .describe(
        "A short video, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
      ),
  })
  .refine(data => data.photoDataUri || data.videoDataUri, {
    message: 'Either photoDataUri or videoDataUri must be provided.',
    path: ['photoDataUri', 'videoDataUri'],
  });
export type OfflinePredictionFallbackInput = z.infer<
  typeof OfflinePredictionFallbackInputSchema
>;

// Output schema
const OfflinePredictionFallbackOutputSchema = z.object({
  score: z
    .number()
    .min(0)
    .max(10)
    .describe('A sensory overload risk score between 0 (low risk) and 10 (high risk).'),
  label: z
    .enum(['low', 'moderate', 'high', 'risk'])
    .describe('A categorical label for the sensory overload risk.'),
  features: z.object({
    brightness: z.number().describe('A quantitative measure of visual brightness.'),
    crowd_count: z.number().int().describe('Estimated number of people detected.'),
    motion: z
      .number()
      .describe(
        'A quantitative measure of motion in the scene. Will be 0 if input is a photo.'
      ),
    clutter: z.number().describe('A quantitative measure of visual clutter or density.'),
    saturation: z
      .number()
      .describe('A quantitative measure of color saturation or intensity.'),
  }),
});
export type OfflinePredictionFallbackOutput = z.infer<
  typeof OfflinePredictionFallbackOutputSchema
>;

export async function offlinePredictionFallback(
  input: OfflinePredictionFallbackInput
): Promise<OfflinePredictionFallbackOutput> {
  return offlinePredictionFallbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'offlinePredictionFallbackPrompt',
  input: {schema: OfflinePredictionFallbackInputSchema},
  output: {schema: OfflinePredictionFallbackOutputSchema},
  prompt: `You are an expert in assessing environmental sensory stimuli to predict potential sensory overload.
Your task is to analyze the provided visual input (photo or video) and quantify several features related to sensory input.
Based on these features, you will provide a sensory overload risk score from 0 to 10 and a corresponding label ('low', 'moderate', 'high', 'risk').

**Instructions for analysis:**
1.  **Brightness**: Estimate the overall visual brightness of the scene. Higher values mean brighter.
2.  **Crowd Count**: Count the number of distinct people visible in the scene. If no people are visible, the count is 0.
3.  **Motion**: If a video is provided, describe and quantify the level of movement or change in the scene. Higher values mean more motion. If only a photo is provided, the motion value should be 0.
4.  **Clutter**: Assess the visual density and complexity of the scene. A busy scene with many objects or patterns has higher clutter.
5.  **Saturation**: Evaluate the intensity and purity of colors in the scene. A scene with very vivid colors has higher saturation.

After analyzing these features, determine a 'score' from 0 to 10 (0 being minimal risk, 10 being extreme risk) and assign a 'label' based on the score:
- 0-2: low
- 3-5: moderate
- 6-8: high
- 9-10: risk

Input:
{{#if photoDataUri}}
  Photo: {{media url=photoDataUri}}
{{else if videoDataUri}}
  Video: {{media url=videoDataUri}}
{{/if}}
`,
});

const offlinePredictionFallbackFlow = ai.defineFlow(
  {
    name: 'offlinePredictionFallbackFlow',
    inputSchema: OfflinePredictionFallbackInputSchema,
    outputSchema: OfflinePredictionFallbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate prediction output.');
    }
    return output;
  }
);
