import { GroqService } from "../services/groq.js";
import { PlanStep } from "../types/plan.js";
import { SystemPaths } from "../config/paths";
import { buildFileContext } from "./fileContext.js";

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

    // Scan real folder contents (Downloads, Desktop, Documents) so the LLM
    // can pick an actual filename/extension instead of guessing one from
    // the prompt text alone. This is what fixes cases where the model
    // invents a path that doesn't exist on disk.
    const fileContext = await buildFileContext();

    console.log("========== FILE CONTEXT SENT TO LLM ==========");
    console.log(fileContext);

    // Send the real path and real folder contents to the LLM
    const finalPrompt = `
User Request:
${prompt}

Downloads Folder:
${downloadsPath}

Real folder contents (use these exact names, including extensions, when
the user's request refers to a file or folder by name):

${fileContext}

IMPORTANT:
- Use the Downloads Folder shown above.
- Never invent another path.
- If the user's request refers to a file or folder, match it against the
  "Real folder contents" listed above and use the EXACT name shown there
  (including its extension and exact spelling/casing) — do not guess or
  construct a filename yourself.
- If no listed name reasonably matches the request, return an empty JSON
  array: [] rather than guessing.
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
