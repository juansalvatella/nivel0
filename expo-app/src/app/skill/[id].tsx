import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { api } from "@/lib/api";
import { LEVELS } from "@/lib/models";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Card, Field, LevelPips, Muted, Screen } from "@/components/ui";

export default function SkillScreen() {
  const { id, eraId } = useLocalSearchParams<{ id: string; eraId?: string }>();
  const { state, planning, session, mutate } = useStore();
  const skill = state?.skills.find((item) => String(item.id) === id);
  const creating = id === "new";
  const plan = planning.skillPlans.find((item) => item.skillId === skill?.id);
  const [name, setName] = useState(skill?.name ?? "");
  const [pillar, setPillar] = useState(skill?.pillar ?? state?.pillars[0]?.id ?? "A");
  const [era, setEra] = useState<number | null>(skill?.eraId ?? (eraId ? Number(eraId) : null));
  const [description, setDescription] = useState(skill?.description ?? "");
  const [level, setLevel] = useState(skill?.level ?? 0);
  const [level1, setLevel1] = useState(skill?.level1 ?? "");
  const [level2, setLevel2] = useState(skill?.level2 ?? "");
  const [level3, setLevel3] = useState(skill?.level3 ?? "");
  const [level4, setLevel4] = useState(skill?.level4 ?? "");
  const [prerequisiteIds, setPrerequisiteIds] = useState<number[]>(skill?.prerequisiteIds ?? []);
  const [tools, setTools] = useState(plan?.tools ?? "");
  const [materials, setMaterials] = useState(plan?.materials ?? "");
  const [episodeIdeas, setEpisodeIdeas] = useState(plan?.episodeIdeas ?? "");
  const [notes, setNotes] = useState(plan?.notes ?? "");

  useEffect(() => {
    if (!skill) return;
    setName(skill.name);
    setPillar(skill.pillar);
    setEra(skill.eraId);
    setDescription(skill.description);
    setLevel(skill.level);
    setLevel1(skill.level1);
    setLevel2(skill.level2);
    setLevel3(skill.level3);
    setLevel4(skill.level4);
    setPrerequisiteIds(skill.prerequisiteIds);
  }, [skill]);

  useEffect(() => {
    setTools(plan?.tools ?? "");
    setMaterials(plan?.materials ?? "");
    setEpisodeIdeas(plan?.episodeIdeas ?? "");
    setNotes(plan?.notes ?? "");
  }, [plan]);

  const payload = useMemo(
    () => ({
      name,
      pillar,
      eraId: era,
      description,
      level,
      level1,
      level2,
      level3,
      level4,
      prerequisiteIds,
    }),
    [name, pillar, era, description, level, level1, level2, level3, level4, prerequisiteIds],
  );

  async function save() {
    await mutate(async () => {
      if (creating) {
        const created = await api<{ id: number }>("/api/skills", { method: "POST", body: JSON.stringify(payload) }, session?.token);
        await api(`/api/planning/skills/${created.id}`, { method: "PUT", body: JSON.stringify({ tools, materials, episodeIdeas, notes }) }, session?.token);
      } else {
        await api(`/api/skills/${id}`, { method: "PATCH", body: JSON.stringify(payload) }, session?.token);
        await api(`/api/planning/skills/${id}`, { method: "PUT", body: JSON.stringify({ tools, materials, episodeIdeas, notes }) }, session?.token);
      }
      router.back();
    });
  }

  return (
    <Screen>
      {!creating ? <LevelPips level={level} /> : null}
      <Field label="Nombre" value={name} onChangeText={setName} />
      <Muted>Pilar</Muted>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {(state?.pillars ?? []).map((item) => (
          <Choice key={item.id} label={`${item.id} · ${item.name}`} active={pillar === item.id} onPress={() => setPillar(item.id)} />
        ))}
      </View>
      <Muted>Era</Muted>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        <Choice label="Libre" active={era == null} onPress={() => setEra(null)} />
        {(state?.eras ?? []).map((item) => (
          <Choice key={item.id} label={item.name} active={era === item.id} onPress={() => setEra(item.id)} />
        ))}
      </View>
      <Field label="Descripción" value={description} onChangeText={setDescription} multiline />
      <Card>
        <Muted>1 · Decorativo</Muted>
        <Field label="" value={level1} onChangeText={setLevel1} />
        <Muted>2 · Funcional</Muted>
        <Field label="" value={level2} onChangeText={setLevel2} />
        <Muted>3 · Vendible</Muted>
        <Field label="" value={level3} onChangeText={setLevel3} />
        <Muted>4 · Premium</Muted>
        <Field label="" value={level4} onChangeText={setLevel4} />
      </Card>
      <Muted>Prerrequisitos</Muted>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {(state?.skills ?? [])
          .filter((item) => String(item.id) !== id)
          .map((item) => (
            <Choice
              key={item.id}
              label={item.name}
              active={prerequisiteIds.includes(item.id)}
              onPress={() =>
                setPrerequisiteIds((current) => (current.includes(item.id) ? current.filter((value) => value !== item.id) : [...current, item.id]))
              }
            />
          ))}
      </View>
      {!creating ? (
        <Card>
          <Muted>Nivel actual</Muted>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {LEVELS.map((item) => (
              <Choice key={item.level} label={`${item.level} ${item.name}`} active={level === item.level} onPress={() => setLevel(item.level)} />
            ))}
          </View>
        </Card>
      ) : null}
      <Card>
        <Text style={{ color: theme.gold2, fontWeight: "700" }}>Plan privado</Text>
        <Field label="Herramientas" value={tools} onChangeText={setTools} multiline />
        <Field label="Materiales" value={materials} onChangeText={setMaterials} multiline />
        <Field label="Ideas de episodio" value={episodeIdeas} onChangeText={setEpisodeIdeas} multiline />
        <Field label="Notas" value={notes} onChangeText={setNotes} multiline />
      </Card>
      <Button label="Guardar" onPress={() => save().catch(() => undefined)} />
      {!creating ? (
        <Button
          label="Borrar"
          tone="danger"
          onPress={() =>
            Alert.alert("Borrar habilidad", skill?.name ?? "", [
              { text: "Cancelar", style: "cancel" },
              {
                text: "Borrar",
                style: "destructive",
                onPress: () => mutate(async () => { await api(`/api/skills/${id}`, { method: "DELETE" }, session?.token); router.back(); }),
              },
            ])
          }
        />
      ) : null}
      <Button label="Cancelar" tone="plain" onPress={() => router.back()} />
    </Screen>
  );
}

function Choice({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 99,
        borderWidth: 1,
        borderColor: active ? theme.gold : theme.line,
        backgroundColor: active ? "#2a2316" : theme.card2,
      }}
    >
      <Text style={{ color: active ? theme.gold2 : theme.muted, fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}
