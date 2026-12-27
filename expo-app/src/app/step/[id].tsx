import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Switch, Text, View } from "react-native";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Field, Screen } from "@/components/ui";
import { SkillPick } from "@/components/SkillPick";

export default function StepScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, planning, session, mutate } = useStore();
  const step = planning.steps.find((item) => String(item.id) === id);
  const [title, setTitle] = useState(step?.title ?? "");
  const [notes, setNotes] = useState(step?.notes ?? "");
  const [skillId, setSkillId] = useState<number | null>(step?.skillId ?? null);
  const [done, setDone] = useState(step?.done ?? false);

  return (
    <Screen>
      <Field label="Paso" value={title} onChangeText={setTitle} />
      <Field label="Notas" value={notes} onChangeText={setNotes} multiline />
      <SkillPick skills={state?.skills ?? []} value={skillId} onChange={setSkillId} />
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ color: theme.text }}>Hecho</Text>
        <Switch value={done} onValueChange={setDone} />
      </View>
      <Button
        label="Guardar"
        onPress={() =>
          mutate(async () => {
            await api(`/api/planning/steps/${id}`, { method: "PATCH", body: JSON.stringify({ title, notes, skillId, done }) }, session?.token);
            router.back();
          })
        }
      />
      <Button label="Borrar" tone="danger" onPress={() => mutate(async () => { await api(`/api/planning/steps/${id}`, { method: "DELETE" }, session?.token); router.back(); })} />
      <Button label="Cancelar" tone="plain" onPress={() => router.back()} />
    </Screen>
  );
}
