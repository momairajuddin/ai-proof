import React, { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setBaseUrl, useGetProgress, useSaveProgress } from "@workspace/api-client-react";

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

function AppProviderInner({ children }: { children: ReactNode }) {
  const [deviceId, setDeviceId] = useState("");
  const [selectedRoleId, setSelectedRoleIdState] = useState<number | null>(null);
  const [experienceLevel, setExperienceLevelState] = useState<ExperienceLevel>("Beginner");
  const [completedItems, setCompletedItemsState] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [localReady, setLocalReady] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: serverProgress, isSuccess: serverFetched } = useGetProgress(
    { deviceId },
    { query: { enabled: !!deviceId && localReady } }
  );

  const { mutate: saveProgressMutate } = useSaveProgress();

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
      } catch (_e) {
        // ignore
      }
      setIsLoading(false);
      setLocalReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!localReady || !serverFetched || hydrated) return;

    if (serverProgress) {
      const serverRole = serverProgress.selectedRoleId ?? null;
      setSelectedRoleIdState(serverRole);
      if (serverRole !== null) {
        AsyncStorage.setItem(SELECTED_ROLE_KEY, serverRole.toString());
      } else {
        AsyncStorage.removeItem(SELECTED_ROLE_KEY);
      }

      const serverLevel = (serverProgress.experienceLevel as ExperienceLevel) || "Beginner";
      setExperienceLevelState(serverLevel);
      AsyncStorage.setItem(EXPERIENCE_LEVEL_KEY, serverLevel);

      const serverItems = serverProgress.completedItems || [];
      setCompletedItemsState(serverItems);
      AsyncStorage.setItem(COMPLETED_ITEMS_KEY, JSON.stringify(serverItems));
    }

    setHydrated(true);
  }, [localReady, serverFetched, hydrated, serverProgress]);

  const syncToServer = useCallback(
    (roleId: number | null, level: ExperienceLevel, items: string[]) => {
      if (!deviceId || !hydrated) return;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(() => {
        saveProgressMutate({
          data: {
            deviceId,
            selectedRoleId: roleId ?? undefined,
            experienceLevel: level,
            completedItems: items,
          },
        });
      }, 500);
    },
    [deviceId, hydrated, saveProgressMutate]
  );

  const setSelectedRoleId = useCallback(
    (id: number | null) => {
      setSelectedRoleIdState(id);
      if (id !== null) {
        AsyncStorage.setItem(SELECTED_ROLE_KEY, id.toString());
      } else {
        AsyncStorage.removeItem(SELECTED_ROLE_KEY);
      }
      setCompletedItemsState((prev) => {
        syncToServer(id, experienceLevel, prev);
        return prev;
      });
    },
    [experienceLevel, syncToServer]
  );

  const setExperienceLevel = useCallback(
    (level: ExperienceLevel) => {
      setExperienceLevelState(level);
      AsyncStorage.setItem(EXPERIENCE_LEVEL_KEY, level);
      syncToServer(selectedRoleId, level, completedItems);
    },
    [selectedRoleId, completedItems, syncToServer]
  );

  const toggleCompletedItem = useCallback(
    (item: string) => {
      setCompletedItemsState((prev) => {
        const next = prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item];
        AsyncStorage.setItem(COMPLETED_ITEMS_KEY, JSON.stringify(next));
        syncToServer(selectedRoleId, experienceLevel, next);
        return next;
      });
    },
    [selectedRoleId, experienceLevel, syncToServer]
  );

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

export function AppProvider({ children }: { children: ReactNode }) {
  return <AppProviderInner>{children}</AppProviderInner>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
