import { Request, Response } from "express";
import { AgentService } from "../services/agentService.js";

export const executeTask = async (req: Request, res: Response) => {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        success: false,
        message: "Prompt is required",
      });
    }

    // Create AgentService only when a request arrives
    const agentService = new AgentService();

    const result = await agentService.execute(prompt);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Execute Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
