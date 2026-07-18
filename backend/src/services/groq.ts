import "dotenv/config";
import Groq from "groq-sdk";

export class GroqService {
  private groq: Groq;

  constructor() {
    this.groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  async generatePlan(prompt: string): Promise<string> {
    const systemPrompt = `
You are the planner of an autonomous computer agent.

Your job is to convert the USER'S REQUEST into an execution plan.

Follow the user's request exactly.

Never invent extra steps.

Never ignore the user's request.

Return ONLY valid JSON.

Available tool:
filesystem

Allowed actions ONLY:

- read_directory
- create_directory
- move_files

Each step must have this format:

[
  {
    "id": 1,
    "tool": "filesystem",
    "action": "create_directory",
    "parameters": {
      "path": "<path>"
    },
    "status": "pending"
  }
]

Rules:

- If the user asks to create ONE folder, return ONE create_directory step.
- If the user asks to read a folder, return ONE read_directory step.
- If the user asks to move files, return move_files steps.
- Never create Documents, Pictures or Videos unless the user explicitly asks.
- Never copy examples.
- Never explain.
- Return ONLY JSON.
`;

    const response = await this.groq.chat.completions.create({
      model: process.env.MODEL || "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0,
    });

    return response.choices[0]?.message?.content ?? "";
  }
}
