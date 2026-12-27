import React, { useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { api } from "@/lib/api";
import { moveId } from "@/lib/order";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Card, Empty, Field, Muted, Screen, Symbol } from "@/components/ui";

export default function PillarsScreen() {
  const { state, session, mutate, refresh, refreshing } = useStore();
  const pillars = state?.pillars ?? [];
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftBlurb, setDraftBlurb] = useState("");

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Field label="Nuevo pilar" value={name} onChangeText={setName} />
      <Button
        label="Añadir"
        onPress={() =>
          mutate(async () => {
            if (!name.trim()) return;
            await api("/api/pillars", { method: "POST", body: JSON.stringify({ name: name.trim(), blurb: "" }) }, session?.token);
            setName("");
          })
        }
      />
      {pillars.length === 0 ? <Empty icon="square.and.pencil" label="Sin pilares" /> : null}
      {pillars.map((pillar) => (
        <Card key={pillar.id}>
          {editing === pillar.id ? (
            <>
              <Field label="Nombre" value={draftName} onChangeText={setDraftName} />
              <Field label="Texto" value={draftBlurb} onChangeText={setDraftBlurb} />
              <Button
                label="Guardar"
                onPress={() =>
                  mutate(async () => {
                    await api(`/api/pillars/${pillar.id}`, { method: "PATCH", body: JSON.stringify({ name: draftName.trim(), blurb: draftBlurb.trim() }) }, session?.token);
                    setEditing(null);
                  })
                }
              />
            </>
          ) : (
            <Pressable
              onPress={() => {
                setEditing(pillar.id);
                setDraftName(pillar.name);
                setDraftBlurb(pillar.blurb);
              }}
            >
              <Text style={{ color: theme.gold2, fontSize: 17 }}>{pillar.id} · {pillar.name}</Text>
              {pillar.blurb ? <Muted>{pillar.blurb}</Muted> : null}
            </Pressable>
          )}
          <View style={{ flexDirection: "row", gap: 16 }}>
            <Pressable onPress={() => mutate(() => api("/api/pillars", { method: "POST", body: JSON.stringify({ order: moveId(pillars.map((item) => item.id), pillar.id, -1) }) }, session?.token).then(() => undefined))}>
              <Symbol name="chevron.up" />
            </Pressable>
            <Pressable onPress={() => mutate(() => api("/api/pillars", { method: "POST", body: JSON.stringify({ order: moveId(pillars.map((item) => item.id), pillar.id, 1) }) }, session?.token).then(() => undefined))}>
              <Symbol name="chevron.down" />
            </Pressable>
            <Pressable
              onPress={() =>
                Alert.alert("Borrar pilar", pillar.name, [
                  { text: "Cancelar", style: "cancel" },
                  { text: "Borrar", style: "destructive", onPress: () => mutate(() => api(`/api/pillars/${pillar.id}`, { method: "DELETE" }, session?.token).then(() => undefined)) },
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
