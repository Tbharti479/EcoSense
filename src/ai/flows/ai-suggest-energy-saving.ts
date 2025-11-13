'use server';

/**
 * @fileOverview AI-powered energy saving suggestions flow.
 *
 * - suggestEnergySaving - A function that generates energy saving suggestions based on user data.
 * - SuggestEnergySavingInput - The input type for the suggestEnergySaving function.
 * - SuggestEnergySavingOutput - The return type for the suggestEnergySaving function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

const SuggestEnergySavingInputSchema = z.object({
  electricityUsage: z.number().describe('Electricity usage in kWh.'),
  gasUsage: z.number().describe('Gas usage in cubic meters.'),
  fuelUsage: z.number().describe('Fuel usage in liters.'),
  renewableEnergyPercentage: z
    .number()
    .describe(
      'Percentage of energy consumption derived from renewable sources (0-100).'
    ),
  location: z.string().describe('Location of the user.'),
});
export type SuggestEnergySavingInput = z.infer<typeof SuggestEnergySavingInputSchema>;

const SuggestEnergySavingOutputSchema = z.object({
  suggestions: z
    .string()
    .describe('Personalized energy-saving suggestions based on user data.'),
});
export type SuggestEnergySavingOutput = z.infer<typeof SuggestEnergySavingOutputSchema>;

export async function suggestEnergySaving(
  input: SuggestEnergySavingInput
): Promise<SuggestEnergySavingOutput> {
  return suggestEnergySavingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestEnergySavingPrompt',
  input: {schema: SuggestEnergySavingInputSchema},
  output: {schema: SuggestEnergySavingOutputSchema},
  model: googleAI.model('gemini-2.5-flash'),
  prompt: `You are an AI assistant specializing in providing personalized energy-saving suggestions.

  Based on the user's energy consumption data, provide actionable recommendations to reduce their non-renewable energy usage.
  Consider the following data:

  - Electricity Usage: {{electricityUsage}} kWh
  - Gas Usage: {{gasUsage}} cubic meters
  - Fuel Usage: {{fuelUsage}} liters
  - Renewable Energy Percentage: {{renewableEnergyPercentage}}%
  - Location: {{location}}

  Focus on practical and easy-to-implement strategies.
  Provide suggestions that are tailored to the user's specific situation and location.
  Suggest ways to increase the user's renewable energy percentage.
  The response should be concise and easy to understand. Do not be overly technical.
`,
});

const suggestEnergySavingFlow = ai.defineFlow(
  {
    name: 'suggestEnergySavingFlow',
    inputSchema: SuggestEnergySavingInputSchema,
    outputSchema: SuggestEnergySavingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
