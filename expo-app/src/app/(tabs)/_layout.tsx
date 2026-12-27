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
      <Tabs.Screen name="index" options={{ title: "Hoy", tabBarIcon: ({ color }) => <TabIcon symbol="bolt.fill" fallback="flash" color={String(color)} /> }} />
      <Tabs.Screen name="arbol" options={{ title: "Árbol", tabBarIcon: ({ color }) => <TabIcon symbol="point.3.connected.trianglepath.dotted" fallback="git-network" color={String(color)} /> }} />
      <Tabs.Screen name="bolsa" options={{ title: "Bolsa", tabBarIcon: ({ color }) => <TabIcon symbol="bag.fill" fallback="bag" color={String(color)} /> }} />
      <Tabs.Screen name="misiones" options={{ title: "Misiones", tabBarIcon: ({ color }) => <TabIcon symbol="flag.fill" fallback="flag" color={String(color)} /> }} />
      <Tabs.Screen name="mas" options={{ title: "Más", tabBarIcon: ({ color }) => <TabIcon symbol="ellipsis.circle.fill" fallback="ellipsis-horizontal-circle" color={String(color)} /> }} />
    </Tabs>
  );
}

export default function TabsLayout() {
  if (Platform.OS !== "ios") return <WebTabs />;
  return (
    <NativeTabs tintColor={theme.gold} backgroundColor={theme.tab} iconColor={{ default: theme.muted, selected: theme.gold }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf={{ default: "bolt", selected: "bolt.fill" }} />
        <NativeTabs.Trigger.Label>Hoy</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="arbol">
        <NativeTabs.Trigger.Icon sf="point.3.connected.trianglepath.dotted" />
        <NativeTabs.Trigger.Label>Árbol</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="bolsa">
        <NativeTabs.Trigger.Icon sf={{ default: "bag", selected: "bag.fill" }} />
        <NativeTabs.Trigger.Label>Bolsa</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="misiones">
        <NativeTabs.Trigger.Icon sf={{ default: "flag", selected: "flag.fill" }} />
        <NativeTabs.Trigger.Label>Misiones</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="mas">
        <NativeTabs.Trigger.Icon sf={{ default: "ellipsis.circle", selected: "ellipsis.circle.fill" }} />
        <NativeTabs.Trigger.Label>Más</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
