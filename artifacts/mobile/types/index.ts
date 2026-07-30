export type RetailerType =
  | "official"
  | "authorized_reseller"
  | "multi_brand"
  | "marketplace";

export interface StoreResult {
  id: string;
  storeName: string;
  productName: string;
  price: number | null;
  currency: string | null;
  distanceKm: number | null;
  distance: string | null;
  lat: number | null;
  lng: number | null;
  rating: number | null;
  reviewCount: number | null;
  inStock: boolean | null;
  address: string | null;
  mapUrl: string | null;
  website: string | null;
  storeType: "online" | "physical";
  retailerType: RetailerType | null;
  description: string | null;
  imageUrl: string | null;
  deliveryTime: string | null;
}

export interface UserMeasurements {
  age?: string;
  shoeSize?: string;
  shirtSize?: string;
  waistSize?: string;
  height?: string;
}

export interface SearchQuery {
  country: string;
  city: string;
  area?: string;
  product: string;
}

export type FilterType =
  | "cheapest"
  | "closest"
  | "best_rated"
  | "online_only"
  | "physical_only"
  | "fastest_delivery";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface SavedItem {
  id: string;
  storeName: string;
  productName: string;
  price: number | null;
  currency: string | null;
  website: string | null;
  storeType: "online" | "physical";
  savedAt: number;
}

export interface RecentSearch {
  id: string;
  query: SearchQuery;
  timestamp: number;
}

export const TRENDING_PRODUCTS = [
  { id: "1", name: "iPhone 16 Pro", category: "Electronics", searches: "12.4k" },
  { id: "2", name: "Nike Air Max 2025", category: "Footwear", searches: "8.9k" },
  { id: "3", name: "RTX 5090", category: "PC Parts", searches: "7.2k" },
  { id: "4", name: "PS5 Pro", category: "Gaming", searches: "6.5k" },
  { id: "5", name: "Samsung Galaxy S26", category: "Phones", searches: "5.8k" },
  { id: "6", name: "MacBook M4 Pro", category: "Laptops", searches: "4.1k" },
  { id: "7", name: "Dyson V15", category: "Home", searches: "3.7k" },
  { id: "8", name: "AirPods Pro 3", category: "Audio", searches: "3.2k" },
];

export const FILTER_OPTIONS: { key: FilterType; label: string }[] = [
  { key: "best_rated", label: "Best Rated" },
  { key: "cheapest", label: "Cheapest" },
  { key: "closest", label: "Closest" },
  { key: "fastest_delivery", label: "Fast Delivery" },
  { key: "online_only", label: "Online Only" },
  { key: "physical_only", label: "Physical Stores" },
];

// All icons use Ionicons names — reliable on Android Expo Go
export const HOME_CATEGORIES = [
  { id: "1", name: "Electronics", icon: "laptop-outline" as const, color: "#60a5fa" },
  { id: "2", name: "Fashion", icon: "shirt-outline" as const, color: "#f472b6" },
  { id: "3", name: "Gaming", icon: "game-controller-outline" as const, color: "#a78bfa" },
  { id: "4", name: "Groceries", icon: "nutrition-outline" as const, color: "#4ade80" },
  { id: "5", name: "Sports", icon: "bicycle-outline" as const, color: "#fb923c" },
  { id: "6", name: "Books", icon: "book-outline" as const, color: "#fbbf24" },
  { id: "7", name: "Beauty", icon: "flower-outline" as const, color: "#e879f9" },
  { id: "8", name: "Home", icon: "home-outline" as const, color: "#94a3b8" },
];
