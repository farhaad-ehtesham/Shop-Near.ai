import { Router } from "express";
import { performSearch, type SearchParams } from "../lib/search";

const router = Router();

router.post("/search", async (req, res) => {
  const { country, city, area, product, filters, measurements } =
    req.body as Partial<SearchParams>;

  if (!country || !city || !product) {
    res.status(400).json({ error: "country, city, and product are required" });
    return;
  }

  try {
    const parsed = await performSearch({
      country,
      city,
      area,
      product,
      filters,
      measurements,
    });
    res.json(parsed);
  } catch (error) {
    req.log.error({ error }, "Search error");
    res.status(500).json({ error: "Search failed." });
  }
});

export default router;
