import { Router, type IRouter } from "express";
import { openai, VISION_MODEL } from "../lib/openai";

const router: IRouter = Router();

const MAX_IMAGE_CHARS = 12_000_000;

function normalizeDataUri(image: string): string | null {
  const trimmed = image.trim();
  // Only accept the image formats the Groq vision model supports.
  if (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(trimmed)) return trimmed;
  // Allow a bare base64 payload — assume JPEG.
  if (/^[A-Za-z0-9+/=\s]+$/.test(trimmed) && trimmed.length > 32) {
    return `data:image/jpeg;base64,${trimmed.replace(/\s+/g, "")}`;
  }
  return null;
}

router.post("/identify", async (req, res) => {
  const { image } = req.body as { image?: string };

  if (!image || typeof image !== "string") {
    res.status(400).json({ error: "image is required" });
    return;
  }
  if (image.length > MAX_IMAGE_CHARS) {
    res.status(413).json({ error: "Image is too large." });
    return;
  }

  const dataUri = normalizeDataUri(image);
  if (!dataUri) {
    res.status(400).json({ error: "image must be a base64 data URI" });
    return;
  }

  try {
    const completion = await openai.chat.completions.create({
      model: VISION_MODEL,
      max_tokens: 512,
      messages: [
        {
          role: "system",
          content: `You are a product identification assistant for a shopping app.
Look at the image and identify the single main retail product shown.

Return ONLY a valid JSON object with this exact structure:
{
  "identified": true,
  "product": "concise searchable product name, include brand and model if visible",
  "brand": "brand name or null",
  "category": "short product category (e.g. sneakers, smartphone, sofa) or null"
}

RULES:
- "product" must be a short shopping search query (3-8 words). Do NOT include prices, store names, quantities, or full sentences.
- If you can read a clear brand and model, include them (e.g. "Nike Air Force 1 white sneakers", "Apple iPhone 16 Pro").
- If the brand/model is unclear, describe the generic product well enough to search for it (e.g. "black leather office chair").
- If no clear retail product is visible (blurry, empty scene, a person, text only, etc.), set "identified" to false, "product" to "", and "brand"/"category" to null.`,
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Identify the product in this image so I can shop for it.",
            },
            {
              type: "image_url",
              image_url: { url: dataUri },
            },
          ],
        },
      ],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(502).json({ error: "No response from AI" });
      return;
    }

    let parsed: {
      identified?: boolean;
      product?: string;
      brand?: string | null;
      category?: string | null;
    };
    try {
      parsed = JSON.parse(content);
    } catch {
      res.status(502).json({ error: "Could not parse AI response" });
      return;
    }

    const product = typeof parsed.product === "string" ? parsed.product.trim() : "";
    const identified = parsed.identified === true && product.length > 0;

    res.json({
      identified,
      product: identified ? product : "",
      brand: identified && typeof parsed.brand === "string" ? parsed.brand : null,
      category:
        identified && typeof parsed.category === "string" ? parsed.category : null,
    });
  } catch (error) {
    req.log.error({ error }, "Identify error");
    res.status(500).json({ error: "Could not identify the product." });
  }
});

export default router;
