import React, { useState } from "react";
import { Text } from "react-native";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Card, Empty, Field, Screen } from "@/components/ui";

export default function RulesScreen() {
  const { state, session, mutate, refresh, refreshing } = useStore();
  const [draft, setDraft] = useState((state?.rules ?? []).map((rule) => rule.body).join("\n"));
  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      {(state?.rules ?? []).length === 0 ? <Empty icon="list.bullet" label="Sin normas" /> : null}
      {(state?.rules ?? []).map((rule) => (
        <Card key={rule.id}><Text style={{ color: theme.text }}>{rule.body}</Text></Card>
      ))}
      <Field label="Editar" value={draft} onChangeText={setDraft} multiline />
      <Button label="Guardar" onPress={() => mutate(() => api("/api/rules", { method: "PUT", body: JSON.stringify({ rules: draft.split("\n").map((line) => line.trim()).filter(Boolean) }) }, session?.token).then(() => undefined))} />
    </Screen>
  );
}
