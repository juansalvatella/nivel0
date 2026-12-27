import React from "react";
import { Text } from "react-native";
import { euros } from "@/lib/api";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Card, Muted, Screen, Title } from "@/components/ui";

export default function StatsScreen() {
  const { state, refresh, refreshing } = useStore();
  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Title>Stats</Title>
      <Card><Muted>Ventas</Muted><Text style={{ color: theme.gold2, fontSize: 24 }}>{euros(state?.stats.soldCents ?? 0)}</Text></Card>
      <Card><Muted>Compras</Muted><Text style={{ color: theme.gold2, fontSize: 24 }}>{euros(state?.stats.boughtCents ?? 0)}</Text></Card>
      <Card><Muted>Craft</Muted><Text style={{ color: theme.gold2, fontSize: 24 }}>{state?.stats.craftedCount ?? 0}</Text></Card>
    </Screen>
  );
}
