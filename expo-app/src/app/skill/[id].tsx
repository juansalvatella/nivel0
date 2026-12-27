import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { Button, Field, LevelPips, Muted, Screen } from "@/components/ui";

export default function SkillScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, session, mutate } = useStore();
  const skill = state?.skills.find((item) => String(item.id) === id);
  const creating = id === "new";
  const [name, setName] = useState(skill?.name ?? "");
  const [level, setLevel] = useState(String(skill?.level ?? 0));
  const [description, setDescription] = useState(skill?.description ?? "");
  const payload = useMemo(
    () => ({
      name,
      pillar: skill?.pillar ?? "A",
      eraId: skill?.eraId ?? null,
      description,
      level: Number(level) || 0,
      level1: skill?.level1 ?? "",
      level2: skill?.level2 ?? "",
      level3: skill?.level3 ?? "",
      level4: skill?.level4 ?? "",
      prerequisiteIds: skill?.prerequisiteIds ?? [],
    }),
    [name, level, description, skill],
  );

  return (
    <Screen>
      {!creating ? <LevelPips level={skill?.level ?? 0} /> : null}
      {!creating ? <Muted>Nv {skill?.level ?? 0}</Muted> : null}
      <Field label="Nombre" value={name} onChangeText={setName} />
      {!creating ? <Field label="Nivel" value={level} onChangeText={setLevel} keyboardType="number-pad" /> : null}
      <Field label="Nota" value={description} onChangeText={setDescription} />
      <Button
        label="Guardar"
        onPress={() =>
          mutate(async () => {
            if (creating) await api("/api/skills", { method: "POST", body: JSON.stringify(payload) }, session?.token);
            else await api(`/api/skills/${id}`, { method: "PATCH", body: JSON.stringify(payload) }, session?.token);
            router.back();
          })
        }
      />
      <Button label="Cancelar" tone="plain" onPress={() => router.back()} />
    </Screen>
  );
}
