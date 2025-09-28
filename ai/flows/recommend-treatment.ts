'use server';

/**
 * @fileOverview This file contains the Genkit flow for recommending treatment for a plant disease.
 *
 * - recommendTreatment - A function that takes the disease name and returns treatment recommendations.
 * - RecommendTreatmentInput - The input type for the recommendTreatment function.
 * - RecommendTreatmentOutput - The return type for the recommendTreatment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendTreatmentInputSchema = z.object({
  diseaseName: z.string().describe('The name of the diagnosed plant disease.'),
});
export type RecommendTreatmentInput = z.infer<typeof RecommendTreatmentInputSchema>;

const RecommendTreatmentOutputSchema = z.object({
  treatmentRecommendations: z
    .string()
    .describe(
      'Actionable and home-scale treatment recommendations for the diagnosed disease.'
    ),
});
export type RecommendTreatmentOutput = z.infer<typeof RecommendTreatmentOutputSchema>;

export async function recommendTreatment(
  input: RecommendTreatmentInput
): Promise<RecommendTreatmentOutput> {
  return recommendTreatmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendTreatmentPrompt',
  input: {schema: RecommendTreatmentInputSchema},
  output: {schema: RecommendTreatmentOutputSchema},
  prompt: `You are an expert in plant disease treatment, specializing in home and small-scale solutions.

  Based on the diagnosed disease, provide actionable treatment recommendations that can be implemented without commercial equipment.

  Disease Name: {{{diseaseName}}}

  Treatment Recommendations:`,
});

const recommendTreatmentFlow = ai.defineFlow(
  {
    name: 'recommendTreatmentFlow',
    inputSchema: RecommendTreatmentInputSchema,
    outputSchema: RecommendTreatmentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
