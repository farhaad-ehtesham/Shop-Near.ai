import { openai, SEARCH_MODEL } from "./openai";

const CLOTHING_KEYWORDS = [
  "shirt", "t-shirt", "tshirt", "blouse", "top", "hoodie", "jacket", "coat",
  "sweater", "dress", "skirt", "pants", "jeans", "shorts", "suit", "blazer",
  "trousers", "leggings", "underwear", "bra", "sock", "socks", "clothing",
  "clothes", "outfit", "apparel", "wear", "fashion",
];

const SHOE_KEYWORDS = [
  "shoe", "shoes", "sneaker", "sneakers", "boot", "boots", "heel", "heels",
  "sandal", "sandals", "trainer", "trainers", "loafer", "loafers", "slipper",
  "slippers", "nike", "adidas", "puma", "converse", "vans", "footwear",
];

function isClothingSearch(product: string): boolean {
  const lower = product.toLowerCase();
  return CLOTHING_KEYWORDS.some((kw) => lower.includes(kw));
}

function isShoeSearch(product: string): boolean {
  const lower = product.toLowerCase();
  return SHOE_KEYWORDS.some((kw) => lower.includes(kw));
}

function productImageKeyword(product: string): string {
  return encodeURIComponent(
    product.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim().replace(/\s+/g, ","),
  );
}

export interface SearchMeasurements {
  age?: number;
  shoeSize?: string;
  shirtSize?: string;
  waistSize?: string;
  height?: string;
}

export interface SearchParams {
  country: string;
  city: string;
  area?: string;
  product: string;
  filters?: string[];
  measurements?: SearchMeasurements;
}

export interface StoreResult {
  id: string;
  storeName: string;
  productName: string;
  price: number;
  currency: string;
  distanceKm: number | null;
  distance: string | null;
  rating: number | null;
  reviewCount: number | null;
  inStock: boolean;
  address: string | null;
  mapUrl: string | null;
  website: string | null;
  storeType: "physical" | "online";
  retailerType:
    | "official"
    | "authorized_reseller"
    | "multi_brand"
    | "marketplace"
    | null;
  description: string | null;
  imageUrl: string;
  deliveryTime: string | null;
}

export interface SearchResponse {
  query: string;
  results: StoreResult[];
}

const VALID_RETAILER_TYPES = [
  "official",
  "authorized_reseller",
  "multi_brand",
  "marketplace",
];

/**
 * Runs an AI-backed store/price search for a product in a given location and
 * returns the parsed result set. Shared by the /search route and the chat
 * assistant's tool-calling flow so both produce identical, grounded results.
 */
export async function performSearch(
  params: SearchParams,
): Promise<SearchResponse> {
  const { country, city, area, product, filters, measurements } = params;

  const location = [area, city, country].filter(Boolean).join(", ");
  const wantsClosest = filters?.includes("closest");
  const isClothing = isClothingSearch(product);
  const isShoe = isShoeSearch(product);
  const hasMeasurements = measurements && Object.keys(measurements).length > 0;

  const fallbackImageUrl = `https://loremflickr.com/300/300/${productImageKeyword(product)},product`;

  let sizeContext = "";
  if (hasMeasurements && (isClothing || isShoe)) {
    const parts: string[] = [];
    if (isShoe && measurements.shoeSize) parts.push(`shoe size: ${measurements.shoeSize}`);
    if (isClothing && measurements.shirtSize) parts.push(`shirt/top size: ${measurements.shirtSize}`);
    if (isClothing && measurements.waistSize) parts.push(`waist: ${measurements.waistSize}`);
    if (measurements.height) parts.push(`height: ${measurements.height}`);
    if (measurements.age) parts.push(`age: ${measurements.age}`);
    if (parts.length > 0) {
      sizeContext = `\n\nUSER MEASUREMENTS: ${parts.join(", ")}. IMPORTANT: Only include products that are available in these exact sizes. Set inStock based on size availability. Mention the size in the productName (e.g. "Nike Air Max - Size 10") and note size availability in description.`;
    }
  }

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
      "productName": "Full Product Name with model/variant",
      "price": 299.99,
      "currency": "USD",
      "distanceKm": 1.2,
      "distance": "1.2 km away",
      "rating": 4.5,
      "reviewCount": 1250,
      "inStock": true,
      "address": "123 Main St, Neighbourhood, City",
      "mapUrl": "https://www.google.com/maps/search/?api=1&query=123+Main+St+City",
      "website": "https://example.com",
      "storeType": "physical",
      "retailerType": "official",
      "description": "Brief description, mention specific location landmark, deal, or stock status",
      "imageUrl": "https://loremflickr.com/300/300/iphone,smartphone,product",
      "deliveryTime": null
    }
  ]
}

IMAGE URL RULES (very important):
- imageUrl must NEVER be null — always provide a working image URL
- For well-known branded products (iPhone, Nike, Samsung, etc.) use a real image URL from the manufacturer or retailer's CDN if you know it with certainty
- Otherwise use loremflickr with relevant keywords: https://loremflickr.com/300/300/{keyword1},{keyword2},product
- Examples:
  * Knives: https://loremflickr.com/300/300/knife,kitchen,product
  * iPhone 16: https://loremflickr.com/300/300/iphone,smartphone,product
  * Nike Air Max: https://loremflickr.com/300/300/nike,sneaker,shoe
  * Sofa: https://loremflickr.com/300/300/sofa,furniture,product
  * Gaming keyboard: https://loremflickr.com/300/300/keyboard,gaming,product
- Use 2–3 specific descriptive keywords in the loremflickr URL matching the exact product

BRAND ACCURACY RULES (critical):
1. First determine whether the query names a SPECIFIC BRAND or branded model (e.g. "Nike Air Force 1", "iPhone 16 Pro", "Samsung TV", "Adidas Ultraboost") versus a GENERIC product category (e.g. "running shoes", "office chair", "smartphone").
2. For BRANDED queries, EVERY returned store must be one that realistically carries that exact brand. Only include:
   - The brand's own official / flagship / mono-brand stores
   - Genuine multi-brand retailers, department stores, and marketplaces that actually stock that brand
   - Authorized resellers and major online marketplaces that ship to the region
3. For BRANDED queries, NEVER list a competitor mono-brand store that only sells its own house label (e.g. do NOT return Bata, Ndure, Service, or Chen One for a Nike search — they only sell their own brand and do not stock Nike).
4. If genuine local stock for the brand is sparse in that city, lean toward authorized resellers and online marketplaces rather than inventing stores that would not realistically carry the brand. It is fine to return fewer physical stores in that case.
5. For GENERIC (non-branded) category queries, use the normal mix of local and online stores as described in the general rules — do NOT over-restrict these searches.

RETAILER RELATIONSHIP RULES (retailerType field):
1. For BRANDED queries ONLY, set "retailerType" on EVERY result to describe how that store relates to the searched brand. Use exactly one of these string values:
   - "official" — the brand's own official / flagship / mono-brand store (e.g. the Nike Store for a Nike search, Apple Store for an iPhone search)
   - "authorized_reseller" — an authorized dealer / certified reseller that officially carries the brand
   - "multi_brand" — a multi-brand retailer or department store that stocks the brand alongside many others
   - "marketplace" — a marketplace where third-party sellers offer the brand (Amazon, eBay, Daraz, etc.)
2. For GENERIC (non-branded) category queries, set "retailerType" to null for every result — the distinction is not meaningful there.
3. Choose the single most accurate value for each store. When unsure between authorized_reseller and multi_brand, pick the one that best matches the store's real-world business model.

ORDERING RULES (critical):
1. Physical stores: sort by distanceKm ascending (closest first — the user wants the nearest option)
2. Physical store distances must be realistic for the city (0.3 km – 15 km range); use actual neighbourhood knowledge
3. Online stores: list after all physical stores, sorted by price ascending
4. Do NOT mix physical and online — physical first, then online

GENERAL RULES:
- Generate 4-5 physical stores + 2-3 online shops = 7-8 total results
- Use real-sounding store names that actually exist or plausibly exist in that city/country
- Include well-known chains AND local stores for the city
- Include major online retailers that ship to that region (Amazon, eBay, etc.)
- Prices must be realistic in local currency for that country
- Use null for truly unknown values (not empty strings) — except imageUrl which must always have a value
- storeType must be "physical" or "online"
- distanceKm and distance must be null for online stores
- deliveryTime is only for online stores (e.g. "2-3 business days")
- mapUrl: for physical stores, build a Google Maps search URL for the address; null for online
- Warn about unreliable stores in description if applicable${sizeContext}`,
      },
      {
        role: "user",
        content: `Find "${product}" near ${location}.${filters?.length ? ` User preferences: ${filters.join(", ")}.` : ""}${wantsClosest ? " PRIORITISE the stores closest to the user." : ""}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response from AI");
  }

  const parsed = JSON.parse(content) as SearchResponse;

  // Ensure every result has an imageUrl and a valid retailerType.
  if (Array.isArray(parsed.results)) {
    parsed.results = parsed.results.map((r: StoreResult) => ({
      ...r,
      imageUrl: r.imageUrl ?? fallbackImageUrl,
      retailerType: VALID_RETAILER_TYPES.includes(r.retailerType as string)
        ? r.retailerType
        : null,
    }));
  }

  return parsed;
}
