import "react-native-gesture-handler";
import * as LocalAuthentication from "expo-local-authentication";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { StoreProvider, useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import LoginScreen from "./login";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  return (
    <StoreProvider>
      <Gate />
    </StoreProvider>
  );
}

function Gate() {
  const { ready, session, locked, unlock } = useStore();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: theme.bg }} />;

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar style="light" />
      {!session ? (
        <LoginScreen />
      ) : locked ? (
        <LockScreen onUnlock={unlock} />
      ) : (
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: theme.bg },
            headerTintColor: theme.gold2,
            headerTitleStyle: { color: theme.text },
            contentStyle: { backgroundColor: theme.bg },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="skill/[id]" options={{ title: "Habilidad" }} />
          <Stack.Screen name="note/[id]" options={{ title: "Idea" }} />
          <Stack.Screen name="step/[id]" options={{ title: "Paso" }} />
          <Stack.Screen name="eras" options={{ title: "Eras" }} />
          <Stack.Screen name="pillars" options={{ title: "Pilares" }} />
          <Stack.Screen name="item/[id]" options={{ title: "Objeto", presentation: "modal" }} />
          <Stack.Screen name="episode/[id]" options={{ title: "Misión" }} />
          <Stack.Screen name="wallet" options={{ title: "Oro" }} />
          <Stack.Screen name="trophies" options={{ title: "Logros" }} />
          <Stack.Screen name="stats" options={{ title: "Stats" }} />
          <Stack.Screen name="rules" options={{ title: "Normas" }} />
          <Stack.Screen name="bolsa" options={{ title: "Bolsa" }} />
          <Stack.Screen name="misiones" options={{ title: "Misiones" }} />
        </Stack>
      )}
    </View>
  );
}

function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  async function unlock() {
    if (Platform.OS === "web") {
      onUnlock();
      return;
    }
    const result = await LocalAuthentication.authenticateAsync({ promptMessage: "Desbloquear Nivel 0" });
    if (result.success) onUnlock();
  }

  useEffect(() => {
    unlock().catch(() => undefined);
  }, []);

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 16, backgroundColor: theme.bg }}>
      <Text style={{ color: theme.gold2, fontSize: 28, fontWeight: "700" }}>Nivel 0</Text>
      <Pressable onPress={unlock} style={{ padding: 14, borderRadius: 12, backgroundColor: theme.gold }}>
        <Text style={{ color: "#1a140c", fontWeight: "700" }}>Desbloquear</Text>
      </Pressable>
    </View>
  );
}
