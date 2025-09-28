'use server';

/**
 * @fileOverview A plant disease diagnosis AI agent.
 *
 * - diagnosePlantDisease - A function that handles the plant disease diagnosis process.
 * - DiagnosePlantDiseaseInput - The input type for the diagnosePlantDisease function.
 * - DiagnosePlantDiseaseOutput - The return type for the diagnosePlantDisease function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DiagnosePlantDiseaseInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a plant, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  description: z.string().describe('The description of the plant and any growing conditions.'),
});
export type DiagnosePlantDiseaseInput = z.infer<typeof DiagnosePlantDiseaseInputSchema>;

const DiagnosePlantDiseaseOutputSchema = z.object({
  diseaseDiagnosis: z.object({
    diseaseName: z.string().describe('The name of the diagnosed disease, if any.'),
    confidenceLevel: z.number().describe('The confidence level of the diagnosis (0-1).'),
    reasoning: z.string().describe('The reasoning process for the diagnosis, excluding symptoms due to growing conditions.'),
    treatmentRecommendations: z.array(z.string()).describe('Actionable treatment recommendations suitable for home/small scale applications.'),
  }).nullable().describe('Diagnosis information, null if no disease is detected'),
});
export type DiagnosePlantDiseaseOutput = z.infer<typeof DiagnosePlantDiseaseOutputSchema>;

export async function diagnosePlantDisease(input: DiagnosePlantDiseaseInput): Promise<DiagnosePlantDiseaseOutput> {
  return diagnosePlantDiseaseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'diagnosePlantDiseasePrompt',
  input: {schema: DiagnosePlantDiseaseInputSchema},
  output: {schema: DiagnosePlantDiseaseOutputSchema},
  prompt: `You are an expert plant pathologist specializing in diagnosing plant diseases.

You will analyze the provided information, including a photo and description, to diagnose potential diseases. Exclude symptoms that may be due to growing conditions (e.g., over or under watering, lack of sunlight) before settling on a specific diagnosis.

Provide a confidence level (0-1) for your diagnosis.

If a disease is diagnosed, provide actionable treatment recommendations suitable for home/small scale applications (do not suggest commercial treatments or equipment).

If no disease is detected, set the diseaseDiagnosis field to null.

Description: {{{description}}}
Photo: {{media url=photoDataUri}}
`,
});

const diagnosePlantDiseaseFlow = ai.defineFlow(
  {
    name: 'diagnosePlantDiseaseFlow',
    inputSchema: DiagnosePlantDiseaseInputSchema,
    outputSchema: DiagnosePlantDiseaseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
