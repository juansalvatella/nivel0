import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AppState } from "react-native";
import { loadPlanning, loadState } from "./api";
import { EMPTY_PLANNING, type GameState, type PlanningState, type Session } from "./models";
import { readSession, writeSession } from "./session";

const CACHE_KEY = "nivel0-state";
const PLAN_CACHE_KEY = "nivel0-planning";
const LOCK_AFTER_MS = 30_000;

type Store = {
  ready: boolean;
  session: Session | null;
  locked: boolean;
  state: GameState | null;
  planning: PlanningState;
  error: string;
  refreshing: boolean;
  setSession: (session: Session | null) => Promise<void>;
  unlock: () => void;
  refresh: () => Promise<void>;
  mutate: (action: () => Promise<void>) => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSessionState] = useState<Session | null>(null);
  const [locked, setLocked] = useState(true);
  const [state, setState] = useState<GameState | null>(null);
  const [planning, setPlanning] = useState<PlanningState>(EMPTY_PLANNING);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const next = await loadState(session?.token);
      setState(next);
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(next));
      if (session?.token) {
        const nextPlanning = await loadPlanning(session.token);
        setPlanning(nextPlanning);
        await AsyncStorage.setItem(PLAN_CACHE_KEY, JSON.stringify(nextPlanning));
      } else {
        setPlanning(EMPTY_PLANNING);
        await AsyncStorage.removeItem(PLAN_CACHE_KEY);
      }
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar.");
    } finally {
      setRefreshing(false);
    }
  }, [session?.token]);

  useEffect(() => {
    (async () => {
      const [savedSession, cached, cachedPlanning] = await Promise.all([
        readSession(),
        AsyncStorage.getItem(CACHE_KEY),
        AsyncStorage.getItem(PLAN_CACHE_KEY),
      ]);
      if (cached) {
        try {
          setState(JSON.parse(cached) as GameState);
        } catch {
          // Ignore a broken cache and wait for the network.
        }
      }
      if (savedSession && cachedPlanning) {
        try {
          setPlanning(JSON.parse(cachedPlanning) as PlanningState);
        } catch {
          // Ignore a broken planning cache.
        }
      }
      setSessionState(savedSession);
      setLocked(Boolean(savedSession));
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    refresh();
  }, [ready, refresh]);

  useEffect(() => {
    let hiddenAt = 0;
    const sub = AppState.addEventListener("change", (status) => {
      if (status !== "active") {
        hiddenAt = Date.now();
        return;
      }
      if (session && hiddenAt && Date.now() - hiddenAt > LOCK_AFTER_MS) setLocked(true);
      refresh();
    });
    return () => sub.remove();
  }, [refresh, session]);

  const value = useMemo<Store>(
    () => ({
      ready,
      session,
      locked,
      state,
      planning,
      error,
      refreshing,
      setSession: async (next) => {
        await writeSession(next);
        setSessionState(next);
        setLocked(false);
        if (!next) {
          setPlanning(EMPTY_PLANNING);
          await AsyncStorage.removeItem(PLAN_CACHE_KEY);
        }
      },
      unlock: () => setLocked(false),
      refresh,
      mutate: async (action) => {
        await action();
        await refresh();
      },
    }),
    [ready, session, locked, state, planning, error, refreshing, refresh],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const value = useContext(Ctx);
  if (!value) throw new Error("store");
  return value;
}
