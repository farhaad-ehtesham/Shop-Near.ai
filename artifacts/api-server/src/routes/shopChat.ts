import { Router } from "express";
import { openai, CHAT_MODEL } from "../lib/openai";

const router = Router();

router.post("/chat", async (req, res) => {
  const { messages } = req.body as {
    messages?: { role: "user" | "assistant"; content: string }[];
  };

  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "messages array required" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const stream = await openai.chat.completions.create({
      model: CHAT_MODEL,
      max_tokens: 2048,
      messages: [
        {
          role: "system",
          content: `You are ShopNear AI, a friendly and knowledgeable shopping assistant. Help users:
- Find the best products and stores in their area
- Compare products and explain differences clearly
- Recommend alternatives within their budget
- Warn about fake reviews and scam websites
- Suggest the best deals and value-for-money options
- Answer any shopping questions with specific, actionable advice

Keep responses concise and helpful. Use bullet points for comparisons and lists. Be specific about prices and features when relevant. If asked about a specific product, give a direct recommendation.`,
        },
        ...messages,
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (error) {
    req.log.error({ error }, "Chat error");
    res.write(`data: ${JSON.stringify({ error: "Chat failed. Check API key." })}\n\n`);
    res.end();
  }
});

export default router;
