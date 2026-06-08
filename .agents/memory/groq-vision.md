---
name: Groq vision (multimodal) support
description: Which Groq models accept images and how to send them via the openai SDK.
---

# Groq vision / image input

The app's default Groq chat/search models (`llama-3.3-70b-versatile`) are **text-only** — they cannot accept images.

For any image-understanding feature (e.g. reverse image search / identify-by-photo), use a Llama-4 multimodal model: `meta-llama/llama-4-scout-17b-16e-instruct` (or `...maverick...`).

**How to apply:** Groq is accessed through the `openai` npm client (baseURL `https://api.groq.com/openai/v1`). Send images as OpenAI-style content parts on a user message:

```ts
content: [
  { type: "text", text: "..." },
  { type: "image_url", image_url: { url: "data:image/jpeg;base64,..." } },
]
```

- Accept only `data:image/(jpeg|jpg|png|webp);base64,...` — these are the formats the vision model handles.
- Base64 photos are large: the global `express.json()` default (~100kb) is too small. Scope a larger limit (e.g. 12mb) to the image route only, not globally, to keep DoS surface small.
- Use `response_format: { type: "json_object" }` to get structured output back.
