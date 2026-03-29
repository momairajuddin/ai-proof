import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setBaseUrl } from "@workspace/api-client-react";

setBaseUrl(`https://${process.env.EXPO_PUBLIC_DOMAIN}`);

const DEVICE_ID_KEY = "@ai_career_device_id";
const SELECTED_ROLE_KEY = "@ai_career_selected_role";
const EXPERIENCE_LEVEL_KEY = "@ai_career_experience_level";
const COMPLETED_ITEMS_KEY = "@ai_career_completed_items";

function generateDeviceId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

type ExperienceLevel = "Beginner" | "Intermediate" | "Advanced";

interface AppState {
  deviceId: string;
  selectedRoleId: number | null;
  experienceLevel: ExperienceLevel;
  completedItems: string[];
  isLoading: boolean;
  setSelectedRoleId: (id: number | null) => void;
  setExperienceLevel: (level: ExperienceLevel) => void;
  toggleCompletedItem: (item: string) => void;
  isItemCompleted: (item: string) => boolean;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [deviceId, setDeviceId] = useState("");
  const [selectedRoleId, setSelectedRoleIdState] = useState<number | null>(null);
  const [experienceLevel, setExperienceLevelState] = useState<ExperienceLevel>("Beginner");
  const [completedItems, setCompletedItemsState] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        let id = await AsyncStorage.getItem(DEVICE_ID_KEY);
        if (!id) {
          id = generateDeviceId();
          await AsyncStorage.setItem(DEVICE_ID_KEY, id);
        }
        setDeviceId(id);

        const roleId = await AsyncStorage.getItem(SELECTED_ROLE_KEY);
        if (roleId) setSelectedRoleIdState(parseInt(roleId, 10));

        const expLevel = await AsyncStorage.getItem(EXPERIENCE_LEVEL_KEY);
        if (expLevel) setExperienceLevelState(expLevel as ExperienceLevel);

        const items = await AsyncStorage.getItem(COMPLETED_ITEMS_KEY);
        if (items) setCompletedItemsState(JSON.parse(items));
      } catch (e) {
        // ignore storage errors
      }
      setIsLoading(false);
    })();
  }, []);

  const setSelectedRoleId = useCallback(async (id: number | null) => {
    setSelectedRoleIdState(id);
    if (id !== null) {
      await AsyncStorage.setItem(SELECTED_ROLE_KEY, id.toString());
    } else {
      await AsyncStorage.removeItem(SELECTED_ROLE_KEY);
    }
  }, []);

  const setExperienceLevel = useCallback(async (level: ExperienceLevel) => {
    setExperienceLevelState(level);
    await AsyncStorage.setItem(EXPERIENCE_LEVEL_KEY, level);
  }, []);

  const toggleCompletedItem = useCallback(async (item: string) => {
    setCompletedItemsState((prev) => {
      const next = prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item];
      AsyncStorage.setItem(COMPLETED_ITEMS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isItemCompleted = useCallback(
    (item: string) => completedItems.includes(item),
    [completedItems]
  );

  return (
    <AppContext.Provider
      value={{
        deviceId,
        selectedRoleId,
        experienceLevel,
        completedItems,
        isLoading,
        setSelectedRoleId,
        setExperienceLevel,
        toggleCompletedItem,
        isItemCompleted,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
