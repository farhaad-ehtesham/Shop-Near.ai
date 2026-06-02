import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SavedItem, RecentSearch, SearchQuery, UserMeasurements } from "@/types";

export interface SavedLocation {
  country: string;
  city: string;
  area?: string;
}

interface AppContextType {
  savedItems: SavedItem[];
  recentSearches: RecentSearch[];
  savedLocation: SavedLocation | null;
  measurements: UserMeasurements | null;
  saveItem: (item: SavedItem) => void;
  removeSavedItem: (id: string) => void;
  isSaved: (id: string) => boolean;
  addRecentSearch: (query: SearchQuery) => void;
  clearRecentSearches: () => void;
  setSavedLocation: (loc: SavedLocation) => void;
  clearSavedLocation: () => void;
  setMeasurements: (m: UserMeasurements) => void;
  clearMeasurements: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

const SAVED_KEY = "@shopnear_saved";
const RECENT_KEY = "@shopnear_recent";
const LOCATION_KEY = "@shopnear_location";
const MEASUREMENTS_KEY = "@shopnear_measurements";

export function AppProvider({ children }: { children: ReactNode }) {
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const [savedLocation, setSavedLocationState] = useState<SavedLocation | null>(null);
  const [measurements, setMeasurementsState] = useState<UserMeasurements | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [savedRaw, recentRaw, locationRaw, measRaw] = await Promise.all([
        AsyncStorage.getItem(SAVED_KEY),
        AsyncStorage.getItem(RECENT_KEY),
        AsyncStorage.getItem(LOCATION_KEY),
        AsyncStorage.getItem(MEASUREMENTS_KEY),
      ]);
      if (savedRaw) setSavedItems(JSON.parse(savedRaw));
      if (recentRaw) setRecentSearches(JSON.parse(recentRaw));
      if (locationRaw) setSavedLocationState(JSON.parse(locationRaw));
      if (measRaw) setMeasurementsState(JSON.parse(measRaw));
    } catch {}
  }

  function saveItem(item: SavedItem) {
    setSavedItems((prev) => {
      const updated = [item, ...prev.filter((s) => s.id !== item.id)];
      AsyncStorage.setItem(SAVED_KEY, JSON.stringify(updated));
      return updated;
    });
  }

  function removeSavedItem(id: string) {
    setSavedItems((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      AsyncStorage.setItem(SAVED_KEY, JSON.stringify(updated));
      return updated;
    });
  }

  function isSaved(id: string) {
    return savedItems.some((s) => s.id === id);
  }

  function addRecentSearch(query: SearchQuery) {
    const entry: RecentSearch = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      query,
      timestamp: Date.now(),
    };
    setRecentSearches((prev) => {
      const updated = [entry, ...prev.slice(0, 9)];
      AsyncStorage.setItem(RECENT_KEY, JSON.stringify(updated));
      return updated;
    });
  }

  function clearRecentSearches() {
    setRecentSearches([]);
    AsyncStorage.removeItem(RECENT_KEY);
  }

  function setSavedLocation(loc: SavedLocation) {
    setSavedLocationState(loc);
    AsyncStorage.setItem(LOCATION_KEY, JSON.stringify(loc));
  }

  function clearSavedLocation() {
    setSavedLocationState(null);
    AsyncStorage.removeItem(LOCATION_KEY);
  }

  function setMeasurements(m: UserMeasurements) {
    setMeasurementsState(m);
    AsyncStorage.setItem(MEASUREMENTS_KEY, JSON.stringify(m));
  }

  function clearMeasurements() {
    setMeasurementsState(null);
    AsyncStorage.removeItem(MEASUREMENTS_KEY);
  }

  return (
    <AppContext.Provider
      value={{
        savedItems,
        recentSearches,
        savedLocation,
        measurements,
        saveItem,
        removeSavedItem,
        isSaved,
        addRecentSearch,
        clearRecentSearches,
        setSavedLocation,
        clearSavedLocation,
        setMeasurements,
        clearMeasurements,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
