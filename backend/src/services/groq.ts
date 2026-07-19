import "dotenv/config";
import Groq from "groq-sdk";
import { SYSTEM_PROMPT } from "../agent/prompts.js";

export class GroqService {
  private groq: Groq;

  constructor() {
    this.groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  async generatePlan(prompt: string): Promise<string> {
    const response = await this.groq.chat.completions.create({
      model: process.env.MODEL || "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      temperature: 0,
    });

    return response.choices[0]?.message?.content ?? "";
  }
}
