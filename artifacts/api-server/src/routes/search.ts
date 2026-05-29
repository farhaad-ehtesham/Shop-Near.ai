import { Router } from "express";
import { openai, SEARCH_MODEL } from "../lib/openai";

const router = Router();

router.post("/search", async (req, res) => {
  const { country, city, area, product, filters } = req.body as {
    country?: string;
    city?: string;
    area?: string;
    product?: string;
    filters?: string[];
  };

  if (!country || !city || !product) {
    res.status(400).json({ error: "country, city, and product are required" });
    return;
  }

  const location = [area, city, country].filter(Boolean).join(", ");

  try {
    const completion = await openai.chat.completions.create({
      model: SEARCH_MODEL,
      max_tokens: 4096,
      messages: [
        {
          role: "system",
          content: `You are ShopNear AI. Given a product and location, generate realistic store search results as JSON.

Return ONLY a valid JSON object with this exact structure:
{
  "query": "short description of what was searched",
  "results": [
    {
      "id": "store_1",
      "storeName": "Store Name",
      "productName": "Full Product Name with model",
      "price": 299.99,
      "currency": "USD",
      "distance": "1.2 km",
      "rating": 4.5,
      "reviewCount": 1250,
      "inStock": true,
      "address": "123 Main St, City",
      "website": "https://example.com",
      "storeType": "physical",
      "description": "Brief description of the store or deal",
      "imageUrl": null,
      "deliveryTime": null
    }
  ]
}

Rules:
- Generate 6-8 realistic results for the given location
- Mix physical stores (3-4) and online shops (2-3)
- Use real-sounding local store names for the city/country (not fictional ones)
- Include major online retailers that ship to that region (Amazon, eBay etc.)
- Prices must be realistic in local currency for that country
- Use null for truly unknown values (not empty strings)
- storeType must be "physical" or "online"
- distance must be null for online stores
- deliveryTime is only for online stores
- Sort: most relevant/trusted stores first
- If product is vague (e.g. "gaming setup"), intelligently interpret and list relevant stores
- Warn about unreliable stores in description if applicable`,
        },
        {
          role: "user",
          content: `Find "${product}" near ${location}.${filters?.length ? ` Preferred: ${filters.join(", ")}.` : ""}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    const parsed = JSON.parse(content);
    res.json(parsed);
  } catch (error) {
    req.log.error({ error }, "Search error");
    res.status(500).json({ error: "Search failed. Please check your OpenAI API key." });
  }
});

export default router;
