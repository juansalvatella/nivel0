import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";
import { theme } from "@/lib/theme";

function TabIcon({ name, color }: { name: string; color: string }) {
  return <SymbolView name={name as never} tintColor={color} size={24} />;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: theme.bg },
        headerTintColor: theme.gold2,
        headerTitleStyle: { color: theme.text },
        tabBarStyle: { backgroundColor: theme.tab, borderTopColor: theme.line },
        tabBarActiveTintColor: theme.gold,
        tabBarInactiveTintColor: theme.muted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Hoy", tabBarIcon: ({ color }) => <TabIcon name="bolt.fill" color={String(color)} /> }} />
      <Tabs.Screen name="arbol" options={{ title: "Árbol", tabBarIcon: ({ color }) => <TabIcon name="point.3.connected.trianglepath.dotted" color={String(color)} /> }} />
      <Tabs.Screen name="bolsa" options={{ title: "Bolsa", tabBarIcon: ({ color }) => <TabIcon name="bag.fill" color={String(color)} /> }} />
      <Tabs.Screen name="misiones" options={{ title: "Misiones", tabBarIcon: ({ color }) => <TabIcon name="flag.fill" color={String(color)} /> }} />
      <Tabs.Screen name="mas" options={{ title: "Más", tabBarIcon: ({ color }) => <TabIcon name="ellipsis.circle.fill" color={String(color)} /> }} />
    </Tabs>
  );
}
