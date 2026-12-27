import { router } from "expo-router";
import React from "react";
import { Text, View } from "react-native";
import { api, euros } from "@/lib/api";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Card, ErrorBanner, Muted, Screen, Title } from "@/components/ui";

export default function TodayScreen() {
  const { state, error, refresh, refreshing, mutate, session } = useStore();
  const xp = state?.skills.reduce((sum, skill) => sum + skill.level, 0) ?? 0;
  const max = (state?.skills.length ?? 0) * 4;
  const open = state?.episodes.find((episode) => episode.draft) ?? null;

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Title>Nivel 0</Title>
      <Card>
        <Text style={{ color: theme.gold2, fontSize: 28, fontWeight: "700" }}>{euros(state?.walletCents ?? 0)}</Text>
        <Muted>XP {xp}/{max || 0}</Muted>
        <View style={{ height: 8, backgroundColor: "#100e0b", borderRadius: 99, overflow: "hidden" }}>
          <View style={{ width: `${max ? Math.round((xp / max) * 100) : 0}%`, height: 8, backgroundColor: theme.green }} />
        </View>
      </Card>
      <ErrorBanner message={error} onRetry={refresh} />
      <Button
        label={open ? `Seguir #${open.number}` : "Nueva misión"}
        onPress={async () => {
          if (open) {
            router.push(`/episode/${open.id}`);
            return;
          }
          const number = (state?.episodes.at(-1)?.number ?? 0) + 1;
          await mutate(async () => {
            const created = await api<{ id: number }>(
              "/api/episodes",
              {
                method: "POST",
                body: JSON.stringify({
                  number,
                  title: `Misión ${number}`,
                  date: new Date().toISOString().slice(0, 10),
                  draft: true,
                }),
              },
              session?.token,
            );
            router.push(`/episode/${created.id}`);
          });
        }}
      />
      <Button label="Subir habilidad" tone="plain" onPress={() => router.push("/arbol")} />
      <Button label="Añadir objeto" tone="plain" onPress={() => router.push("/item/new")} />
      <Button label="Mover oro" tone="plain" onPress={() => router.push("/wallet")} />
    </Screen>
  );
}
