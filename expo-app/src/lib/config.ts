import Constants from "expo-constants";

export const PRODUCTION_API_URL = "https://nivel0.tv";

export function apiBaseUrl() {
  if (__DEV__ && process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, "");
  return PRODUCTION_API_URL;
}

export function googleIosClientId() {
  const extra = Constants.expoConfig?.extra as { googleIosClientId?: string } | undefined;
  return (process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || extra?.googleIosClientId || "").trim();
}
