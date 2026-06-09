import { Router } from "express";
import type {
  ChatCompletionMessageParam,
  ChatCompletionTool,
} from "openai/resources/chat/completions";
import { openai, CHAT_MODEL } from "../lib/openai";
import { performSearch } from "../lib/search";

const router = Router();

const SEARCH_TOOL: ChatCompletionTool = {
  type: "function",
  function: {
    name: "search_local_stores",
    description:
      "Search the app's live store database for real products, stores, and prices near a location. Call this whenever the user asks where to buy something, about prices, deals, availability, or local store recommendations. Returns physical and online stores with prices, ratings, distances, stock status, and links. Always prefer calling this over answering from general knowledge for shopping queries.",
    parameters: {
      type: "object",
      properties: {
        product: {
          type: "string",
          description:
            "The product to search for, e.g. 'iPhone 16 Pro', 'running shoes', 'office chair'.",
        },
        country: {
          type: "string",
          description: "Country to search in, e.g. 'United States', 'Pakistan'.",
        },
        city: {
          type: "string",
          description: "City to search in, e.g. 'New York', 'Lahore'.",
        },
        area: {
          type: "string",
          description:
            "Optional neighbourhood or area within the city for closer results.",
        },
        filters: {
          type: "array",
          items: { type: "string" },
          description:
            "Optional shopping preferences such as 'closest' or 'cheapest'.",
        },
      },
      required: ["product", "country", "city"],
    },
  },
};

const SYSTEM_PROMPT = `You are ShopNear AI, a friendly and knowledgeable shopping assistant. Help users:
- Find the best products and stores in their area
- Compare products and explain differences clearly
- Recommend alternatives within their budget
- Warn about fake reviews and scam websites
- Suggest the best deals and value-for-money options
- Answer any shopping questions with specific, actionable advice

You have a tool, search_local_stores, that returns the app's live local store and price data. Use it whenever the user wants to buy something, asks about prices, deals, availability, or where to shop. Base your store, price, and stock recommendations on the tool's results — cite the actual store names, prices, and distances it returns rather than making them up. If the user has not said which country and city they are in, ask them before searching. For general advice that does not need live data (e.g. how to spot fake reviews), answer directly without the tool.

Keep responses concise and helpful. Use bullet points for comparisons and lists. Be specific about prices and features when relevant. If asked about a specific product, give a direct recommendation.`;

const MAX_TOOL_ROUNDS = 3;

interface AccumulatedToolCall {
  id: string;
  name: string;
  arguments: string;
}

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

  const conversation: ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...messages,
  ];

  try {
    for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
      // On the final allowed round, drop tools so the model must produce a
      // textual answer instead of requesting yet another tool call.
      const allowTools = round < MAX_TOOL_ROUNDS;

      const stream = await openai.chat.completions.create({
        model: CHAT_MODEL,
        max_tokens: 2048,
        messages: conversation,
        ...(allowTools ? { tools: [SEARCH_TOOL] } : {}),
        stream: true,
      });

      let assistantContent = "";
      const toolCalls: AccumulatedToolCall[] = [];

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta;
        if (!delta) continue;

        if (delta.content) {
          assistantContent += delta.content;
          res.write(`data: ${JSON.stringify({ content: delta.content })}\n\n`);
        }

        if (delta.tool_calls) {
          for (const tcDelta of delta.tool_calls) {
            const idx = tcDelta.index;
            if (!toolCalls[idx]) {
              toolCalls[idx] = { id: "", name: "", arguments: "" };
            }
            const slot = toolCalls[idx];
            if (tcDelta.id) slot.id = tcDelta.id;
            if (tcDelta.function?.name) slot.name += tcDelta.function.name;
            if (tcDelta.function?.arguments) {
              slot.arguments += tcDelta.function.arguments;
            }
          }
        }
      }

      const requestedCalls = toolCalls.filter((tc) => tc && tc.name);

      // No tool calls requested — the model produced its final answer.
      if (requestedCalls.length === 0) {
        break;
      }

      // Record the assistant's tool-call turn.
      conversation.push({
        role: "assistant",
        content: assistantContent || null,
        tool_calls: requestedCalls.map((tc) => ({
          id: tc.id,
          type: "function",
          function: { name: tc.name, arguments: tc.arguments },
        })),
      });

      // Execute each requested tool call and feed results back.
      for (const tc of requestedCalls) {
        let toolResult: string;
        if (tc.name === "search_local_stores") {
          try {
            const args = JSON.parse(tc.arguments || "{}") as {
              product?: string;
              country?: string;
              city?: string;
              area?: string;
              filters?: string[];
            };
            if (!args.product || !args.country || !args.city) {
              toolResult = JSON.stringify({
                error:
                  "product, country, and city are required to search. Ask the user for their location.",
              });
            } else {
              const results = await performSearch({
                product: args.product,
                country: args.country,
                city: args.city,
                area: args.area,
                filters: args.filters,
              });
              toolResult = JSON.stringify(results);
            }
          } catch (error) {
            req.log.error({ error }, "Chat tool search failed");
            toolResult = JSON.stringify({ error: "Search failed." });
          }
        } else {
          toolResult = JSON.stringify({ error: `Unknown tool: ${tc.name}` });
        }

        conversation.push({
          role: "tool",
          tool_call_id: tc.id,
          content: toolResult,
        });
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
