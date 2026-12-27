import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import type { Session } from "./models";

const KEY = "nivel0-session";

async function readRaw() {
  try {
    if (Platform.OS === "web") return AsyncStorage.getItem(KEY);
    return SecureStore.getItemAsync(KEY);
  } catch {
    return null;
  }
}

async function writeRaw(value: string | null) {
  if (Platform.OS === "web") {
    if (value) await AsyncStorage.setItem(KEY, value);
    else await AsyncStorage.removeItem(KEY);
    return;
  }
  if (value) await SecureStore.setItemAsync(KEY, value);
  else await SecureStore.deleteItemAsync(KEY);
}

export async function readSession(): Promise<Session | null> {
  const raw = await readRaw();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Session;
    if (!parsed?.token || !parsed.user?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function writeSession(session: Session | null) {
  await writeRaw(session ? JSON.stringify(session) : null);
}
