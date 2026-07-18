import { GroqService } from "../services/groq.js";
import { PlanStep } from "../types/plan.js";
import { SystemPaths } from "../config/paths";

export class Planner {
  private groq: GroqService;

  constructor() {
    this.groq = new GroqService();
  }

  async createPlan(prompt: string): Promise<PlanStep[]> {
    console.log("=================================");
    console.log("🧠 Planner Started");
    console.log("=================================");

    // Detect the user's Downloads folder automatically
    const downloadsPath = SystemPaths.getDownloadsDirectory();

    console.log("📂 Downloads Folder:", downloadsPath);

    // Send the real path to the LLM
    const finalPrompt = `
User Request:
${prompt}

Downloads Folder:
${downloadsPath}

IMPORTANT:
- Use the Downloads Folder shown above.
- Never invent another path.
- Return ONLY valid JSON.
`;

    const response = await this.groq.generatePlan(finalPrompt);

    console.log("========== RAW LLM RESPONSE ==========");
    console.log(response);

    try {
      const plan = JSON.parse(response) as PlanStep[];

      console.log("========== PARSED PLAN ==========");
      console.table(plan);

      return plan;
    } catch (error) {
      console.error("❌ Failed to parse LLM response.");
      throw error;
    }
  }
}
