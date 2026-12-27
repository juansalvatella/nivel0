import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { Button, Field, Screen } from "@/components/ui";
import { SkillPick } from "@/components/SkillPick";

export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, planning, session, mutate } = useStore();
  const note = planning.notes.find((item) => String(item.id) === id);
  const [body, setBody] = useState(note?.body ?? "");
  const [skillId, setSkillId] = useState<number | null>(note?.skillId ?? null);

  return (
    <Screen>
      <Field label="Idea" value={body} onChangeText={setBody} multiline />
      <SkillPick skills={state?.skills ?? []} value={skillId} onChange={setSkillId} />
      <Button
        label="Guardar"
        onPress={() =>
          mutate(async () => {
            await api(`/api/planning/notes/${id}`, { method: "PATCH", body: JSON.stringify({ body, skillId }) }, session?.token);
            router.back();
          })
        }
      />
      <Button label="Borrar" tone="danger" onPress={() => mutate(async () => { await api(`/api/planning/notes/${id}`, { method: "DELETE" }, session?.token); router.back(); })} />
      <Button label="Cancelar" tone="plain" onPress={() => router.back()} />
    </Screen>
  );
}
