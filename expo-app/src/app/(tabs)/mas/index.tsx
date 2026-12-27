import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Card, Screen, Symbol } from "@/components/ui";

const ROWS = [
  { label: "Oro", icon: "coloncurrencysign.circle.fill", href: "/wallet" },
  { label: "Logros", icon: "trophy.fill", href: "/trophies" },
  { label: "Stats", icon: "chart.bar.fill", href: "/stats" },
  { label: "Normas", icon: "list.bullet", href: "/rules" },
] as const;

export default function MoreScreen() {
  const { setSession } = useStore();
  return (
    <Screen>
      <Card>
        {ROWS.map((row) => (
          <Pressable key={row.href} onPress={() => router.push(row.href)} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 }}>
            <Symbol name={row.icon} />
            <Text style={{ color: theme.text, flex: 1, fontSize: 17 }}>{row.label}</Text>
            <Symbol name="chevron.right" color={theme.muted} size={16} />
          </Pressable>
        ))}
      </Card>
      <Pressable onPress={() => setSession(null)} style={{ alignItems: "center", paddingVertical: 12 }}>
        <Text style={{ color: theme.red, fontSize: 17 }}>Salir</Text>
      </Pressable>
      <View />
    </Screen>
  );
}
