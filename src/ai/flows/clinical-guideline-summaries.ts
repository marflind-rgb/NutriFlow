'use server';

/**
 * @fileOverview Provides clinical guideline summaries based on patient condition.
 *
 * - getClinicalGuidelineSummary - A function that retrieves clinical guideline summaries.
 * - ClinicalGuidelineSummaryInput - The input type for the getClinicalGuidelineSummary function.
 * - ClinicalGuidelineSummaryOutput - The return type for the getClinicalGuidelineSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClinicalGuidelineSummaryInputSchema = z.object({
  patientCondition: z
    .string()
    .describe('The medical condition of the patient.'),
});
export type ClinicalGuidelineSummaryInput = z.infer<typeof ClinicalGuidelineSummaryInputSchema>;

const ClinicalGuidelineSummaryOutputSchema = z.object({
  guidelineSummary: z.string().describe('A summary of relevant clinical guidelines.'),
});
export type ClinicalGuidelineSummaryOutput = z.infer<typeof ClinicalGuidelineSummaryOutputSchema>;

export async function getClinicalGuidelineSummary(
  input: ClinicalGuidelineSummaryInput
): Promise<ClinicalGuidelineSummaryOutput> {
  return clinicalGuidelineSummaryFlow(input);
}

const clinicalGuidelineSummaryPrompt = ai.definePrompt({
  name: 'clinicalGuidelineSummaryPrompt',
  input: {schema: ClinicalGuidelineSummaryInputSchema},
  output: {schema: ClinicalGuidelineSummaryOutputSchema},
  prompt: `You are an expert clinical dietitian providing evidence-based recommendations.

  Summarize the clinical guidelines relevant to the following patient condition:

  Patient Condition: {{{patientCondition}}}
  `,
});

const clinicalGuidelineSummaryFlow = ai.defineFlow(
  {
    name: 'clinicalGuidelineSummaryFlow',
    inputSchema: ClinicalGuidelineSummaryInputSchema,
    outputSchema: ClinicalGuidelineSummaryOutputSchema,
  },
  async input => {
    const {output} = await clinicalGuidelineSummaryPrompt(input);
    return output!;
  }
);
