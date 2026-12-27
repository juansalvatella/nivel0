import { router } from "expo-router";
import React from "react";
import { Pressable, Text } from "react-native";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Card, Empty, ErrorBanner, Muted, Screen, Title } from "@/components/ui";

export default function MissionsScreen() {
  const { state, error, refresh, refreshing } = useStore();
  const episodes = state?.episodes ?? [];
  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Title>Misiones</Title>
      <ErrorBanner message={error} onRetry={refresh} />
      <Button label="Nueva" onPress={() => router.push("/episode/new")} />
      {episodes.length === 0 ? <Empty label="Sin misiones" /> : null}
      {episodes.map((episode) => (
        <Pressable key={episode.id} onPress={() => router.push(`/episode/${episode.id}`)}>
          <Card>
            <Text style={{ color: theme.gold2, fontSize: 18 }}>#{episode.number} {episode.title}</Text>
            <Muted>{episode.draft ? "Borrador" : episode.date}</Muted>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
