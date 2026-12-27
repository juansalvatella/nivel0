import React, { useState } from "react";
import { Pressable, Text } from "react-native";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Card, Empty, Field, Muted, Screen } from "@/components/ui";

export default function TrophiesScreen() {
  const { state, session, mutate, refresh, refreshing } = useStore();
  const [title, setTitle] = useState("");
  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      {(state?.trophies ?? []).length === 0 ? <Empty icon="trophy" label="Sin logros" /> : null}
      <Field label="Nuevo" value={title} onChangeText={setTitle} />
      <Button label="Añadir" onPress={() => mutate(async () => { await api("/api/trophies", { method: "POST", body: JSON.stringify({ title, description: "" }) }, session?.token); setTitle(""); })} />
      {(state?.trophies ?? []).map((trophy) => (
        <Pressable
          key={trophy.id}
          onPress={() =>
            mutate(() =>
              api(`/api/trophies/${trophy.id}`, {
                method: "PATCH",
                body: JSON.stringify({
                  title: trophy.title,
                  description: trophy.description,
                  unlocked: !trophy.unlocked,
                  unlockedAt: new Date().toISOString().slice(0, 10),
                }),
              }, session?.token).then(() => undefined),
            )
          }
        >
          <Card>
            <Text style={{ color: trophy.unlocked ? theme.gold2 : theme.muted }}>{trophy.title}</Text>
            <Muted>{trophy.unlocked ? "Abierto" : "Bloqueado"}</Muted>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
