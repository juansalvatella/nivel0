import React, { useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { api } from "@/lib/api";
import { moveId } from "@/lib/order";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Card, Empty, Field, Muted, Screen, Symbol } from "@/components/ui";

export default function ErasScreen() {
  const { state, session, mutate, refresh, refreshing } = useStore();
  const eras = state?.eras ?? [];
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState("");

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Field label="Nueva era" value={name} onChangeText={setName} />
      <Button
        label="Añadir"
        onPress={() =>
          mutate(async () => {
            if (!name.trim()) return;
            await api("/api/eras", { method: "POST", body: JSON.stringify({ name: name.trim() }) }, session?.token);
            setName("");
          })
        }
      />
      {eras.length === 0 ? <Empty icon="folder.fill" label="Sin eras" /> : null}
      {eras.map((era) => (
        <Card key={era.id}>
          {editing === era.id ? (
            <>
              <Field label="Nombre" value={draft} onChangeText={setDraft} />
              <Button
                label="Guardar"
                onPress={() =>
                  mutate(async () => {
                    await api(`/api/eras/${era.id}`, { method: "PATCH", body: JSON.stringify({ name: draft.trim() }) }, session?.token);
                    setEditing(null);
                  })
                }
              />
            </>
          ) : (
            <Pressable
              onPress={() => {
                setEditing(era.id);
                setDraft(era.name);
              }}
            >
              <Text style={{ color: theme.text, fontSize: 17 }}>{era.name}</Text>
              <Muted>{(state?.skills ?? []).filter((skill) => skill.eraId === era.id).length} habilidades</Muted>
            </Pressable>
          )}
          <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
            <Pressable onPress={() => mutate(() => api("/api/eras", { method: "POST", body: JSON.stringify({ order: moveId(eras.map((item) => item.id), era.id, -1) }) }, session?.token).then(() => undefined))}>
              <Symbol name="chevron.up" />
            </Pressable>
            <Pressable onPress={() => mutate(() => api("/api/eras", { method: "POST", body: JSON.stringify({ order: moveId(eras.map((item) => item.id), era.id, 1) }) }, session?.token).then(() => undefined))}>
              <Symbol name="chevron.down" />
            </Pressable>
            <Pressable
              onPress={() =>
                Alert.alert("Borrar era", era.name, [
                  { text: "Cancelar", style: "cancel" },
                  { text: "Borrar", style: "destructive", onPress: () => mutate(() => api(`/api/eras/${era.id}`, { method: "DELETE" }, session?.token).then(() => undefined)) },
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
