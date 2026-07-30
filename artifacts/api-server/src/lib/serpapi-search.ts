import axios from "axios";
import { logger } from "./logger";
import { StoreResult, SearchResponse, SearchParams } from "./search";

/**
 * Convert a SerpAPI shopping result to our StoreResult format
 */
function convertSerpApiResult(
  item: any,
  index: number,
  location: string,
): StoreResult {
  const price = item.price ? parseFloat(item.price.replace(/[^0-9.]/g, "")) : 0;
  const rating = item.rating ? parseFloat(item.rating) : null;
  const isOnline = !item.source || item.source.toLowerCase().includes("online");

  const address = item.source_address || null;
  const lat = item.lat || null;
  const lng = item.lng || null;
  const latLngAvailable = lat != null && lng != null;

  return {
    id: `serpapi_${index}`,
    storeName: item.source || item.seller || "Online Retailer",
    productName: item.title || item.product_name || "Product",
    price: isNaN(price) ? 0 : price,
    currency: item.currency || "USD",
    distanceKm: null,
    distance: null,
    rating: rating,
    reviewCount: item.review_count ? parseInt(item.review_count) : null,
    inStock: item.in_stock !== false,
    address: address,
    lat: lat,
    lng: lng,
    mapUrl: isOnline ? null : address
      ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(address)}`
      : null,
    website: item.link || null,
    storeType: isOnline ? "online" : "physical",
    retailerType: item.seller
      ? item.seller.toLowerCase().includes("amazon") ||
        item.seller.toLowerCase().includes("ebay")
        ? "marketplace"
        : "authorized_reseller"
      : null,
    description: item.description || item.product_description || `Available at ${item.source || "online retailer"}`,
    imageUrl: item.image || item.thumbnail || `https://loremflickr.com/300/300/product`,
    deliveryTime: item.delivery_time || null,
  };
}

/**
 * Perform a real web search using SerpAPI (Google Shopping)
 */
export async function performSerpApiSearch(
  params: SearchParams,
): Promise<SearchResponse> {
  const apiKey = process.env.SERPAPI_API_KEY;

  if (!apiKey) {
    logger.warn("SERPAPI_API_KEY not configured, will use fallback");
    return null;
  }

  try {
    const { country, city, area, product, filters } = params;
    const location = [area, city, country].filter(Boolean).join(", ");

    // Search with location context
    const searchQuery = `${product} ${location}`;

    logger.info({ query: searchQuery }, "Querying SerpAPI");

    const response = await axios.get("https://serpapi.com/search", {
      params: {
        engine: "google_shopping",
        q: searchQuery,
        location: `${city}, ${country}`,
        api_key: apiKey,
        num: 20,
      },
      timeout: 10000,
    });

    const results = response.data.shopping_results;

    if (!results || results.length === 0) {
      logger.warn({ query: searchQuery }, "No SerpAPI results found");
      return null;
    }

    // Convert and sort results
    let converted = results
      .slice(0, 10)
      .map((item: any, idx: number) => convertSerpApiResult(item, idx, location));

    // Separate physical and online stores
    const physical = converted
      .filter((r) => r.storeType === "physical")
      .sort((a, b) => (b.rating || 0) - (a.rating || 0));
    const online = converted
      .filter((r) => r.storeType === "online")
      .sort((a, b) => a.price - b.price);

    // Recombine: physical first (by distance), then online (by price)
    const final = [...physical, ...online].slice(0, 8);

    logger.info(
      { count: final.length, physical: physical.length, online: online.length },
      "SerpAPI search completed",
    );

    return {
      query: `${product} in ${location}`,
      results: final,
    };
  } catch (error) {
    logger.error({ error, serpapi_key_set: !!apiKey }, "SerpAPI search failed");
    return null;
  }
}
