import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Card, ErrorBanner, Muted, Screen, Title } from "@/components/ui";

export default function TreeScreen() {
  const { state, error, refresh, refreshing } = useStore();
  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Title>Árbol</Title>
      <ErrorBanner message={error} onRetry={refresh} />
      <Button label="Nueva habilidad" onPress={() => router.push("/skill/new")} />
      {(state?.eras ?? []).map((era) => (
        <Card key={era.id}>
          <Muted>{era.name}</Muted>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {state?.skills.filter((skill) => skill.eraId === era.id).map((skill) => (
              <Pressable
                key={skill.id}
                onPress={() => router.push(`/skill/${skill.id}`)}
                style={{
                  width: 96,
                  minHeight: 84,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: skill.level > 0 ? theme.green : theme.gold,
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 8,
                  backgroundColor: theme.card2,
                }}
              >
                <Text style={{ color: theme.text, textAlign: "center" }}>{skill.name}</Text>
                <Text style={{ color: theme.gold }}>Nv {skill.level}</Text>
              </Pressable>
            ))}
          </View>
        </Card>
      ))}
      <Card>
        <Muted>Libre</Muted>
        {(state?.skills ?? []).filter((skill) => skill.eraId == null).map((skill) => (
          <Pressable key={skill.id} onPress={() => router.push(`/skill/${skill.id}`)} style={{ paddingVertical: 8 }}>
            <Text style={{ color: theme.text }}>{skill.name} · Nv {skill.level}</Text>
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}
