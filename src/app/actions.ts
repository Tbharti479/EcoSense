'use server';

import { suggestEnergySaving, SuggestEnergySavingInput, SuggestEnergySavingOutput } from "@/ai/flows/ai-suggest-energy-saving";

export async function getAiSuggestions(
  input: SuggestEnergySavingInput
): Promise<SuggestEnergySavingOutput | { error: string }> {
  try {
    const result = await suggestEnergySaving(input);
    return result;
  } catch (error) {
    console.error("Error getting AI suggestions:", error);
    return { error: "Failed to generate suggestions. Please try again later." };
  }
}
