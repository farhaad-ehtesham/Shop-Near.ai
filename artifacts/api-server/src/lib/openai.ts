import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env["GROQ_API_KEY"] ?? "missing-key",
  baseURL: "https://api.groq.com/openai/v1",
});

export const CHAT_MODEL = "llama-3.3-70b-versatile";
export const SEARCH_MODEL = "llama-3.3-70b-versatile";
