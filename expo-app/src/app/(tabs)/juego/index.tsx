import { router } from "expo-router";
import React from "react";
import { Pressable, Text } from "react-native";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Card, Screen, Symbol } from "@/components/ui";

const ROWS = [
  { label: "Normas", icon: "list.bullet", href: "/rules" },
  { label: "Logros", icon: "trophy.fill", href: "/trophies" },
  { label: "Pilares", icon: "square.and.pencil", href: "/pillars" },
  { label: "Eras", icon: "folder.fill", href: "/eras" },
] as const;

export default function GameSetupScreen() {
  const { state } = useStore();
  return (
    <Screen>
      <Card>
        {ROWS.map((row) => (
          <Pressable key={row.href} onPress={() => router.push(row.href)} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 }}>
            <Symbol name={row.icon} />
            <Text style={{ color: theme.text, flex: 1, fontSize: 17 }}>{row.label}</Text>
            <Text style={{ color: theme.muted }}>
              {row.href === "/rules" ? state?.rules?.length ?? 0 : row.href === "/trophies" ? state?.trophies?.length ?? 0 : row.href === "/pillars" ? state?.pillars?.length ?? 0 : state?.eras?.length ?? 0}
            </Text>
            <Symbol name="chevron.right" color={theme.muted} size={16} />
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}
