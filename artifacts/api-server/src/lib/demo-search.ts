import { StoreResult, SearchResponse, SearchParams } from "./search";

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  karachi: { lat: 24.8607, lng: 67.0011 },
  lahore: { lat: 31.5204, lng: 74.3587 },
  islamabad: { lat: 33.6844, lng: 73.0479 },
  rawalpindi: { lat: 33.5651, lng: 73.0169 },
  faisalabad: { lat: 31.4504, lng: 73.135 },
  multan: { lat: 30.1575, lng: 71.5249 },
  peshawar: { lat: 34.0151, lng: 71.5805 },
  quetta: { lat: 30.1798, lng: 66.975 },
  "new york": { lat: 40.7128, lng: -74.006 },
  "los angeles": { lat: 34.0522, lng: -118.2437 },
  chicago: { lat: 41.8781, lng: -87.6298 },
  london: { lat: 51.5074, lng: -0.1278 },
  manchester: { lat: 53.4808, lng: -2.2426 },
  dubai: { lat: 25.2048, lng: 55.2708 },
  "abu dhabi": { lat: 24.4539, lng: 54.3773 },
  delhi: { lat: 28.6139, lng: 77.209 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  toronto: { lat: 43.6532, lng: -79.3832 },
  sydney: { lat: -33.8688, lng: 151.2093 },
};

function getCityCoords(city: string): { lat: number; lng: number } {
  const key = city.toLowerCase().trim();
  const match = CITY_COORDS[key] || CITY_COORDS[Object.keys(CITY_COORDS).find(k => key.includes(k))];
  if (match) return { lat: match.lat + (Math.random() - 0.5) * 0.05, lng: match.lng + (Math.random() - 0.5) * 0.05 };
  return { lat: 40.7128 + (Math.random() - 0.5) * 10, lng: -74.006 + (Math.random() - 0.5) * 10 };
}

function getCountryCurrency(country: string): { code: string; symbol: string } {
  const c = country.toLowerCase();
  if (c.includes("pakistan") || c.includes("pk")) return { code: "PKR", symbol: "Rs" };
  if (c.includes("india") || c.includes("in")) return { code: "INR", symbol: "₹" };
  if (c.includes("uk") || c.includes("united kingdom") || c.includes("england") || c.includes("gb")) return { code: "GBP", symbol: "£" };
  if (c.includes("uae") || c.includes("dubai") || c.includes("abudhabi")) return { code: "AED", symbol: "د.إ" };
  if (c.includes("germany") || c.includes("france") || c.includes("italy") || c.includes("spain") || c.includes("eu")) return { code: "EUR", symbol: "€" };
  if (c.includes("canada") || c.includes("ca")) return { code: "CAD", symbol: "C$" };
  if (c.includes("australia") || c.includes("au")) return { code: "AUD", symbol: "A$" };
  return { code: "USD", symbol: "$" };
}

const STORE_NAMES: Record<string, string[]> = {
  official: {
    electronics: ["TechWorld", "GadgetPro", "DigitalZone", "ElectroHub", "ByteStore", "NexGen Electronics", "Circuit City", "The Tech Loft"],
    fashion: ["StyleHub", "UrbanThreads", "FashionFusion", "VogueSt", "TrendWear", "Closet Couture", "ModaMia"],
    shoes: ["SoleSearch", "StepRight", "KickStreet", "FootFusion", "WalkWorthy", "SneakerSpot"],
    sports: ["FitZone", "SportMax", "ActiveLife", "ProAthlete", "GameOn Sports"],
    home: ["HomeEase", "ComfortLiving", "SpaceCraft", "UrbanNest", "Homely"],
    general: ["The Mall Shop", "CityStore", "MarketSquare", "BazaarNow", "CornerShop"],
  } as any,
  online: ["Amazon", "eBay", "Daraz", "AliExpress", "Shopify Store", "Etsy"],
  reseller: {
    electronics: ["GadgetBazar", "ElectroMall", "TechBazaar", "DigitalMegaStore", "PhoneCorner"],
    fashion: ["FashionHub.pk", "TrendSales", "StyleMarket", "VogueBazaar"],
    shoes: ["SneakerBazaar", "FootwearFusion", "ShoeMarket"],
  } as any,
};

const AREA_NAMES = ["Gulshan-e-Maymar", "Defence", "Clifton", "Gulberg", "JOHAR Town", "F-7", "F-10", "G-9", "I-8", "Blue Area", "Saddar", "Cantt", "Garden Town", "Model Town", "Gulshan-e-Iqbal", "North Nazimabad", "PECHS", "Bahadurabad", "Tariq Road", "DHA"];

const ONLINE_SITES = [
  { name: "Amazon", website: "https://amazon.com" },
  { name: "eBay", website: "https://ebay.com" },
  { name: "Daraz", website: "https://daraz.pk" },
  { name: "AliExpress", website: "https://aliexpress.com" },
  { name: "Shopify Store", website: "https://shopify.com" },
  { name: "Etsy", website: "https://etsy.com" },
];

const PRODUCT_DB: Record<string, { category: keyof typeof STORE_NAMES.official; priceRange: [number, number]; currency: string; imgKeywords: string }> = {
  iphone: { category: "electronics", priceRange: [79900, 359900], currency: "USD", imgKeywords: "iphone,smartphone,apple,product" },
  nike: { category: "shoes", priceRange: [3500, 35000], currency: "USD", imgKeywords: "nike,sneaker,shoe,product" },
  laptop: { category: "electronics", priceRange: [35000, 350000], currency: "USD", imgKeywords: "laptop,computer,notebook,product" },
  tv: { category: "electronics", priceRange: [25000, 250000], currency: "USD", imgKeywords: "tv,television,samsung,product" },
  shoes: { category: "shoes", priceRange: [1500, 25000], currency: "USD", imgKeywords: "shoes,sneaker,footwear,product" },
  dress: { category: "fashion", priceRange: [1000, 15000], currency: "USD", imgKeywords: "dress,fashion,clothing,product" },
  watch: { category: "electronics", priceRange: [2000, 250000], currency: "USD", imgKeywords: "watch,wristwatch,rolex,product" },
  headphone: { category: "electronics", priceRange: [1500, 60000], currency: "USD", imgKeywords: "headphone,earphone,audio,product" },
  fridge: { category: "electronics", priceRange: [30000, 300000], currency: "USD", imgKeywords: "refrigerator,fridge,kitchen,product" },
  ac: { category: "electronics", priceRange: [35000, 250000], currency: "USD", imgKeywords: "ac,airconditioner,cooling,product" },
  sofa: { category: "home", priceRange: [15000, 120000], currency: "USD", imgKeywords: "sofa,couch,furniture,livingroom,product" },
  bed: { category: "home", priceRange: [12000, 100000], currency: "USD", imgKeywords: "bed,bedroom,furniture,product" },
  tshirt: { category: "fashion", priceRange: [500, 5000], currency: "USD", imgKeywords: "tshirt,shirt,cotton,product" },
  laptop: { category: "electronics", priceRange: [35000, 350000], currency: "USD", imgKeywords: "laptop,computer,notebook,product" },
  grocery: { category: "general", priceRange: [200, 5000], currency: "USD", imgKeywords: "grocery,food,vegetables,product" },
  bag: { category: "fashion", priceRange: [1500, 25000], currency: "USD", imgKeywords: "bag,backpack,handbag,product" },
  tablet: { category: "electronics", priceRange: [15000, 150000], currency: "USD", imgKeywords: "tablet,ipad,samsung,product" },
  camera: { category: "electronics", priceRange: [15000, 300000], currency: "USD", imgKeywords: "camera,dslr,photography,product" },
  printer: { category: "electronics", priceRange: [8000, 80000], currency: "USD", imgKeywords: "printer,hp,epson,product" },
  bike: { category: "sports", priceRange: [5000, 120000], currency: "USD", imgKeywords: "bicycle,bike,cycling,product" },
};

function detectProductCategory(product: string): { category: keyof typeof STORE_NAMES.official; priceRange: [number, number]; imgKeywords: string } {
  const lower = product.toLowerCase();
  for (const [key, data] of Object.entries(PRODUCT_DB)) {
    if (lower.includes(key)) return data;
  }
  if (/iphone|samsung|sony|lg|hp|dell|lenovo|intel|amd|rtx|gpu|cpu|ssd|hard drive|monitor|keyboard|mouse/i.test(lower)) {
    return { category: "electronics", priceRange: [5000, 200000], imgKeywords: lower.replace(/[^a-z0-9 ]/g, "").trim().replace(/\s+/g, ",") || "electronics,product" };
  }
  if (/shirt|pant|jean|jacket|coat|sweater|hoodie|skirt|blazer|trouser|legging/i.test(lower)) {
    return { category: "fashion", priceRange: [1000, 15000], imgKeywords: lower.replace(/[^a-z0-9 ]/g, "").trim().replace(/\s+/g, ",") || "fashion,clothing,product" };
  }
  if (/shoe|sneaker|boot|sandal|loafer|heels|footwear/i.test(lower)) {
    return { category: "shoes", priceRange: [1500, 25000], imgKeywords: lower.replace(/[^a-z0-9 ]/g, "").trim().replace(/\s+/g, ",") || "shoes,footwear,product" };
  }
  if (/sport|gym|fitness|football|cricket|tennis|basketball|running/i.test(lower)) {
    return { category: "sports", priceRange: [1000, 50000], imgKeywords: lower.replace(/[^a-z0-9 ]/g, "").trim().replace(/\s+/g, ",") || "sports,fitness,product" };
  }
  if (/furniture|table|chair|desk|cabinet|shelf|bed|sofa|matress|wardrobe/i.test(lower)) {
    return { category: "home", priceRange: [5000, 150000], imgKeywords: lower.replace(/[^a-z0-9 ]/g, "").trim().replace(/\s+/g, ",") || "furniture,home,product" };
  }
  return { category: "electronics", priceRange: [2000, 80000], imgKeywords: lower.replace(/[^a-z0-9 ]/g, "").trim().replace(/\s+/g, ",") || "product" };
}

function randomBetween(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) / 100) * 100;
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function performDemoSearch(params: SearchParams): SearchResponse {
  const { country, city, area, product } = params;
  const location = [area, city, country].filter(Boolean).join(", ");
  const lower = product.toLowerCase();
  const currencyInfo = getCountryCurrency(country);
  const coords = getCityCoords(city);
  const cat = detectProductCategory(product);
  const imgKeywords = product.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim().replace(/\s+/g, ",") || cat.imgKeywords;
  const baseImgUrl = `https://loremflickr.com/300/300/${encodeURIComponent(imgKeywords)},product`;

  const storeNames = [...(STORE_NAMES.official[cat.category] || STORE_NAMES.official.general), ...(STORE_NAMES.reseller[cat.category] || STORE_NAMES.reseller.electronics)];
  const resellerNames = STORE_NAMES.reseller[cat.category] || STORE_NAMES.reseller.electronics;
  const shuffledStores = shuffleArray(storeNames);

  const physicalCount = 4 + Math.floor(Math.random() * 2);
  const onlineCount = 2 + Math.floor(Math.random() * 2);

  const productNameUpper = product.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

  const usedAreas = shuffleArray(AREA_NAMES).slice(0, physicalCount);
  const usedOnline = shuffleArray(ONLINE_SITES).slice(0, onlineCount);

  const results: StoreResult[] = [];
  let idx = 1;

  for (let i = 0; i < physicalCount; i++) {
    const storeName = shuffledStores[i % shuffledStores.length];
    const areaName = usedAreas[i];
    const storeLat = coords.lat + (Math.random() - 0.5) * 0.03;
    const storeLng = coords.lng + (Math.random() - 0.5) * 0.03;
    const price = randomBetween(cat.priceRange[0], cat.priceRange[1]);
    const rating = Math.round((3.0 + Math.random() * 2) * 10) / 10;
    const reviewCount = Math.floor(Math.random() * 2000 + 50);
    const brandMatch = /nike|adidas|puma|apple|samsung|sony|hp|dell|lenovo/i.test(lower);
    const isOfficial = brandMatch && Math.random() > 0.6;
    const isReseller = brandMatch && !isOfficial;

    const address = `${areaName}, ${city}, ${country}`;

    results.push({
      id: `demo_p_${idx}`,
      storeName,
      productName: productNameUpper,
      price,
      currency: currencyInfo.code,
      distanceKm: null,
      distance: null,
      lat: storeLat,
      lng: storeLng,
      rating,
      reviewCount,
      inStock: Math.random() > 0.15,
      address,
      mapUrl: `https://www.openstreetmap.org/search?query=${encodeURIComponent(address)}`,
      website: null,
      storeType: "physical",
      retailerType: isOfficial ? "official" : isReseller ? "authorized_reseller" : "multi_brand",
      description: `Available at ${storeName} in ${areaName}. ${rating >= 4.5 ? "Highly rated by customers." : rating >= 4 ? "Popular choice among locals." : "Good value option."}`,
      imageUrl: `${baseImgUrl}&store=${idx}`,
      deliveryTime: null,
    });
    idx++;
  }

  for (let i = 0; i < onlineCount; i++) {
    const site = usedOnline[i];
    const price = randomBetween(Math.round(cat.priceRange[0] * 0.85), Math.round(cat.priceRange[1] * 0.9));
    const rating = Math.round((3.5 + Math.random() * 1.5) * 10) / 10;

    results.push({
      id: `demo_o_${idx}`,
      storeName: site.name,
      productName: productNameUpper,
      price,
      currency: currencyInfo.code,
      distanceKm: null,
      distance: null,
      lat: null,
      lng: null,
      rating,
      reviewCount: Math.floor(Math.random() * 5000 + 100),
      inStock: Math.random() > 0.1,
      address: null,
      mapUrl: null,
      website: site.website,
      storeType: "online",
      retailerType: "marketplace",
      description: `Available online at ${site.name}. Free shipping available on orders over $50.`,
      imageUrl: `${baseImgUrl}&online=${idx}`,
      deliveryTime: Math.random() > 0.5 ? `${3 + Math.floor(Math.random() * 5)}-${7 + Math.floor(Math.random() * 8)} business days` : null,
    });
    idx++;
  }

  const physical = results.filter(r => r.storeType === "physical").sort((a, b) => (b.rating || 0) - (a.rating || 0));
  const online = results.filter(r => r.storeType === "online").sort((a, b) => a.price - b.price);

  return {
    query: `${product} in ${location}`,
    results: [...physical, ...online],
  };
}
