import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Card, Empty, ErrorBanner, Muted, Screen, Symbol } from "@/components/ui";

export default function MissionsScreen() {
  const { state, error, refresh, refreshing } = useStore();
  const episodes = state?.episodes ?? [];

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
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
