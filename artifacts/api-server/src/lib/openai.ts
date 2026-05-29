import OpenAI from "openai";

const baseURL = process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"];
const integrationKey = process.env["AI_INTEGRATIONS_OPENAI_API_KEY"];
const directKey = process.env["OPENAI_API_KEY"];

export const openai = new OpenAI({
  apiKey: integrationKey ?? directKey ?? "missing-key",
  ...(baseURL ? { baseURL } : {}),
});
