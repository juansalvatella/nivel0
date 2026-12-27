import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { api } from "@/lib/api";
import { skillName } from "@/lib/glyphs";
import { moveId } from "@/lib/order";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { SkillPick } from "@/components/SkillPick";
import { Button, Card, Empty, ErrorBanner, Field, Muted, Screen, Symbol } from "@/components/ui";

export default function PlanScreen() {
  const { state, planning, session, error, refresh, refreshing, mutate } = useStore();
  const skills = state?.skills ?? [];
  const [idea, setIdea] = useState("");
  const [step, setStep] = useState("");
  const [skillId, setSkillId] = useState<number | null>(null);
  const [ordering, setOrdering] = useState(false);

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <ErrorBanner message={error} onRetry={refresh} />
      <Card>
        <Muted>Idea</Muted>
        <Field label="" value={idea} onChangeText={setIdea} placeholder="Captura rápida" />
        <SkillPick skills={skills} value={skillId} onChange={setSkillId} />
        <Button
          label="Añadir idea"
          onPress={() =>
            mutate(async () => {
              if (!idea.trim()) return;
              await api("/api/planning/notes", { method: "POST", body: JSON.stringify({ body: idea.trim(), skillId }) }, session?.token);
              setIdea("");
            })
          }
        />
      </Card>
      <Card>
        <Muted>Paso</Muted>
        <Field label="" value={step} onChangeText={setStep} placeholder="Siguiente episodio o paso" />
        <Button
          label="Añadir paso"
          tone="plain"
          onPress={() =>
            mutate(async () => {
              if (!step.trim()) return;
              await api("/api/planning/steps", { method: "POST", body: JSON.stringify({ title: step.trim(), skillId }) }, session?.token);
              setStep("");
            })
          }
        />
      </Card>

      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ color: theme.gold2, fontSize: 18, fontWeight: "700" }}>Ideas</Text>
        <Pressable onPress={() => setOrdering((value) => !value)}>
          <Text style={{ color: theme.gold2 }}>{ordering ? "Listo" : "Ordenar"}</Text>
        </Pressable>
      </View>
      {planning.notes.length === 0 ? <Empty icon="lightbulb.fill" label="Sin ideas" /> : null}
      {planning.notes.map((note) => (
        <Card key={note.id}>
          <Pressable onPress={() => router.push(`/note/${note.id}`)}>
            <Text style={{ color: theme.text, fontSize: 16 }}>{note.body}</Text>
            <Muted>{note.skillId ? skillName(skills, note.skillId) : "Suelta"}</Muted>
          </Pressable>
          {ordering ? (
            <View style={{ flexDirection: "row", gap: 16 }}>
              <Pressable
                onPress={() =>
                  mutate(() =>
                    api("/api/planning/notes", { method: "POST", body: JSON.stringify({ order: moveId(planning.notes.map((item) => item.id), note.id, -1) }) }, session?.token).then(() => undefined),
                  )
                }
              >
                <Symbol name="chevron.up" />
              </Pressable>
              <Pressable
                onPress={() =>
                  mutate(() =>
                    api("/api/planning/notes", { method: "POST", body: JSON.stringify({ order: moveId(planning.notes.map((item) => item.id), note.id, 1) }) }, session?.token).then(() => undefined),
                  )
                }
              >
                <Symbol name="chevron.down" />
              </Pressable>
            </View>
          ) : null}
        </Card>
      ))}

      <Text style={{ color: theme.gold2, fontSize: 18, fontWeight: "700" }}>Pasos</Text>
      {planning.steps.length === 0 ? <Empty icon="flag" label="Sin pasos" /> : null}
      {planning.steps.map((item) => (
        <Card key={item.id}>
          <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
            <Pressable
              onPress={() =>
                mutate(() =>
                  api(
                    `/api/planning/steps/${item.id}`,
                    { method: "PATCH", body: JSON.stringify({ title: item.title, notes: item.notes, skillId: item.skillId, done: !item.done }) },
                    session?.token,
                  ).then(() => undefined),
                )
              }
            >
              <Symbol name={item.done ? "checkmark.circle.fill" : "circle"} color={item.done ? theme.green : theme.gold} />
            </Pressable>
            <Pressable onPress={() => router.push(`/step/${item.id}`)} style={{ flex: 1 }}>
              <Text style={{ color: item.done ? theme.muted : theme.text, fontSize: 16, textDecorationLine: item.done ? "line-through" : "none" }}>{item.title}</Text>
              <Muted>{item.skillId ? skillName(skills, item.skillId) : "Suelto"}</Muted>
            </Pressable>
            {ordering ? (
              <View style={{ gap: 4 }}>
                <Pressable
                  onPress={() =>
                    mutate(() =>
                      api("/api/planning/steps", { method: "POST", body: JSON.stringify({ order: moveId(planning.steps.map((entry) => entry.id), item.id, -1) }) }, session?.token).then(() => undefined),
                    )
                  }
                >
                  <Symbol name="chevron.up" size={16} />
                </Pressable>
                <Pressable
                  onPress={() =>
                    mutate(() =>
                      api("/api/planning/steps", { method: "POST", body: JSON.stringify({ order: moveId(planning.steps.map((entry) => entry.id), item.id, 1) }) }, session?.token).then(() => undefined),
                    )
                  }
                >
                  <Symbol name="chevron.down" size={16} />
                </Pressable>
              </View>
            ) : null}
          </View>
        </Card>
      ))}
    </Screen>
  );
}
