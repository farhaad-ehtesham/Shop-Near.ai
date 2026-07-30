import OpenAI from "openai";

// Supports Groq, Gemini (OpenAI-compatible), or any OpenAI-compatible API.
// Set AI_API_KEY and AI_BASE_URL to use a different provider.
// Default: Gemini via Google's OpenAI-compatible endpoint.
const apiKey = process.env["AI_API_KEY"] || process.env["GROQ_API_KEY"] || "missing-key";
const baseURL = process.env["AI_BASE_URL"] || "https://generativelanguage.googleapis.com/v1beta/openai/";

export const openai = new OpenAI({
  apiKey,
  baseURL,
});

// Model selection with env overrides for each use case
export const CHAT_MODEL = process.env["AI_CHAT_MODEL"] || "gemini-2.0-flash";
export const SEARCH_MODEL = process.env["AI_SEARCH_MODEL"] || "gemini-2.0-flash";
export const VISION_MODEL = process.env["AI_VISION_MODEL"] || "gemini-2.0-flash";
