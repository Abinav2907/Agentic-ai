import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const healthCheck = async () => {
  try {
    const response = await api.get("/health");
    return response.data;
  } catch (error) {
    console.error("Health check failed:", error);
    throw error;
  }
};

export const executeAgent = async (prompt: string) => {
  try {
    const response = await api.post("/execute", { prompt });
    return response.data;
  } catch (error) {
    console.error("Agent execution failed:", error);
    throw error;
  }
};

export default api;
