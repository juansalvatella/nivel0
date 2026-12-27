import React, { useState } from "react";
import { Alert, Pressable, Switch, Text, View } from "react-native";
import { api } from "@/lib/api";
import { moveId } from "@/lib/order";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Card, Empty, Field, Muted, Screen, Symbol } from "@/components/ui";

export default function TrophiesScreen() {
  const { state, session, mutate, refresh, refreshing } = useStore();
  const trophies = state?.trophies ?? [];
  const [title, setTitle] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftDescription, setDraftDescription] = useState("");

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Field label="Nuevo logro" value={title} onChangeText={setTitle} />
      <Button
        label="Añadir"
        onPress={() =>
          mutate(async () => {
            if (!title.trim()) return;
            await api("/api/trophies", { method: "POST", body: JSON.stringify({ title: title.trim(), description: "" }) }, session?.token);
            setTitle("");
          })
        }
      />
      {trophies.length === 0 ? <Empty icon="trophy" label="Sin logros" /> : null}
      {trophies.map((trophy) => (
        <Card key={trophy.id}>
          {editing === trophy.id ? (
            <>
              <Field label="Título" value={draftTitle} onChangeText={setDraftTitle} />
              <Field label="Descripción" value={draftDescription} onChangeText={setDraftDescription} multiline />
              <Button
                label="Guardar"
                onPress={() =>
                  mutate(async () => {
                    await api(
                      `/api/trophies/${trophy.id}`,
                      {
                        method: "PATCH",
                        body: JSON.stringify({
                          title: draftTitle.trim(),
                          description: draftDescription.trim(),
                          unlocked: trophy.unlocked,
                          unlockedAt: trophy.unlockedAt ?? new Date().toISOString().slice(0, 10),
                        }),
                      },
                      session?.token,
                    );
                    setEditing(null);
                  })
                }
              />
            </>
          ) : (
            <Pressable
              onPress={() => {
                setEditing(trophy.id);
                setDraftTitle(trophy.title);
                setDraftDescription(trophy.description);
              }}
            >
              <Text style={{ color: trophy.unlocked ? theme.gold2 : theme.text, fontSize: 17 }}>{trophy.title}</Text>
              {trophy.description ? <Muted>{trophy.description}</Muted> : null}
            </Pressable>
          )}
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Muted>{trophy.unlocked ? "Abierto" : "Bloqueado"}</Muted>
            <Switch
              value={trophy.unlocked}
              onValueChange={(unlocked) =>
                mutate(() =>
                  api(
                    `/api/trophies/${trophy.id}`,
                    {
                      method: "PATCH",
                      body: JSON.stringify({
                        title: trophy.title,
                        description: trophy.description,
                        unlocked,
                        unlockedAt: new Date().toISOString().slice(0, 10),
                      }),
                    },
                    session?.token,
                  ).then(() => undefined),
                )
              }
            />
          </View>
          <View style={{ flexDirection: "row", gap: 16 }}>
            <Pressable onPress={() => mutate(() => api("/api/trophies", { method: "POST", body: JSON.stringify({ order: moveId(trophies.map((item) => item.id), trophy.id, -1) }) }, session?.token).then(() => undefined))}>
              <Symbol name="chevron.up" />
            </Pressable>
            <Pressable onPress={() => mutate(() => api("/api/trophies", { method: "POST", body: JSON.stringify({ order: moveId(trophies.map((item) => item.id), trophy.id, 1) }) }, session?.token).then(() => undefined))}>
              <Symbol name="chevron.down" />
            </Pressable>
            <Pressable
              onPress={() =>
                Alert.alert("Borrar logro", trophy.title, [
                  { text: "Cancelar", style: "cancel" },
                  { text: "Borrar", style: "destructive", onPress: () => mutate(() => api(`/api/trophies/${trophy.id}`, { method: "DELETE" }, session?.token).then(() => undefined)) },
                ])
              }
            >
              <Symbol name="trash.fill" color={theme.red} />
            </Pressable>
          </View>
        </Card>
      ))}
    </Screen>
  );
}
