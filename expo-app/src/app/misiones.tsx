import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Card, Empty, ErrorBanner, HeaderAdd, Muted, Screen, Symbol } from "@/components/ui";

export default function MissionsScreen() {
  const { state, error, refresh, refreshing, mutate, session } = useStore();
  const episodes = state?.episodes ?? [];

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <View style={{ alignItems: "flex-end" }}>
        <HeaderAdd
          label="Nueva misión"
          onPress={() =>
            mutate(async () => {
              const number = (state?.episodes.at(-1)?.number ?? 0) + 1;
              const created = await api<{ id: number }>(
                "/api/episodes",
                { method: "POST", body: JSON.stringify({ number, title: `Misión ${number}`, date: new Date().toISOString().slice(0, 10), draft: true }) },
                session?.token,
              );
              router.push(`/episode/${created.id}`);
            })
          }
        />
      </View>
      <ErrorBanner message={error} onRetry={refresh} />
      {episodes.length === 0 ? <Empty icon="flag" label="Sin misiones" /> : null}
      {episodes.map((episode) => (
        <Pressable key={episode.id} onPress={() => router.push(`/episode/${episode.id}`)}>
          <Card>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Symbol name={episode.draft ? "flag" : "flag.fill"} color={episode.draft ? theme.gold : theme.green} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.gold2, fontSize: 18 }}>#{episode.number} {episode.title}</Text>
                <Muted>{episode.draft ? "Borrador" : episode.date}</Muted>
              </View>
            </View>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
