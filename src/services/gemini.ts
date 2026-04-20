/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { Transaction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getFinancialAdvice(query: string, transactions: Transaction[]) {
  const model = "gemini-3-flash-preview";
  
  // Format transaction summary for context
  const summary = transactions.slice(-10).map(t => 
    `${t.date}: ${t.type} of ${t.amount} in ${t.category} (${t.description})`
  ).join('\n');

  const systemInstruction = `You are an expert personal financial analyst. 
Your goal is to help the user manage their expenses, save money, and understand their spending habits.
You have access to the user's recent transaction history.
Be concise, professional, and helpful. Use markdown for formatting.
If the user asks for tips, suggest specific actionable advice based on their categories.
Current Context (Last 10 transactions):
${summary}`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: query,
      config: {
        systemInstruction,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm sorry, I'm having trouble connecting to my financial brain right now. Please try again later.";
  }
}
