import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import { SymbolView } from "expo-symbols";
import { Platform } from "react-native";
import { theme } from "@/lib/theme";

function TabIcon({ symbol, fallback, color }: { symbol: string; fallback: keyof typeof Ionicons.glyphMap; color: string }) {
  if (Platform.OS === "ios") {
    return <SymbolView name={symbol as never} tintColor={color} size={24} />;
  }
  return <Ionicons name={fallback} color={color} size={22} />;
}

function WebTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: theme.tab, borderTopColor: theme.line },
        tabBarActiveTintColor: theme.gold,
        tabBarInactiveTintColor: theme.muted,
        tabBarShowLabel: true,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Árbol", tabBarIcon: ({ color }) => <TabIcon symbol="point.3.connected.trianglepath.dotted" fallback="git-network" color={String(color)} /> }} />
      <Tabs.Screen name="plan" options={{ title: "Plan", tabBarIcon: ({ color }) => <TabIcon symbol="map.fill" fallback="map" color={String(color)} /> }} />
      <Tabs.Screen name="juego" options={{ title: "Juego", tabBarIcon: ({ color }) => <TabIcon symbol="slider.horizontal.3" fallback="options" color={String(color)} /> }} />
      <Tabs.Screen name="mas" options={{ title: "Más", tabBarIcon: ({ color }) => <TabIcon symbol="ellipsis.circle.fill" fallback="ellipsis-horizontal-circle" color={String(color)} /> }} />
    </Tabs>
  );
}

export default function TabsLayout() {
  if (Platform.OS !== "ios") return <WebTabs />;
  return (
    <NativeTabs tintColor={theme.gold} backgroundColor={theme.tab} iconColor={{ default: theme.muted, selected: theme.gold }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf="point.3.connected.trianglepath.dotted" />
        <NativeTabs.Trigger.Label>Árbol</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="plan">
        <NativeTabs.Trigger.Icon sf={{ default: "map", selected: "map.fill" }} />
        <NativeTabs.Trigger.Label>Plan</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="juego">
        <NativeTabs.Trigger.Icon sf="slider.horizontal.3" />
        <NativeTabs.Trigger.Label>Juego</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="mas">
        <NativeTabs.Trigger.Icon sf={{ default: "ellipsis.circle", selected: "ellipsis.circle.fill" }} />
        <NativeTabs.Trigger.Label>Más</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
