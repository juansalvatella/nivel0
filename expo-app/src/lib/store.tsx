import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AppState } from "react-native";
import { loadState } from "./api";
import type { GameState, Session } from "./models";
import { readSession, writeSession } from "./session";

const CACHE_KEY = "nivel0-state";
const LOCK_AFTER_MS = 30_000;

type Store = {
  ready: boolean;
  session: Session | null;
  locked: boolean;
  state: GameState | null;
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
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const next = await loadState(session?.token);
      setState(next);
      setError("");
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(next));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar.");
    } finally {
      setRefreshing(false);
    }
  }, [session?.token]);

  useEffect(() => {
    (async () => {
      const [savedSession, cached] = await Promise.all([readSession(), AsyncStorage.getItem(CACHE_KEY)]);
      if (cached) {
        try {
          setState(JSON.parse(cached) as GameState);
        } catch {
          // Ignore a broken cache and wait for the network.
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
      error,
      refreshing,
      setSession: async (next) => {
        await writeSession(next);
        setSessionState(next);
        setLocked(false);
      },
      unlock: () => setLocked(false),
      refresh,
      mutate: async (action) => {
        await action();
        await refresh();
      },
    }),
    [ready, session, locked, state, error, refreshing, refresh],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const value = useContext(Ctx);
  if (!value) throw new Error("store");
  return value;
}
