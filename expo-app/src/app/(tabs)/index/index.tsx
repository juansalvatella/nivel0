import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { api } from "@/lib/api";
import { isLocked, skillName, skillState, skillSymbol } from "@/lib/glyphs";
import { moveId, moveWithinGroup } from "@/lib/order";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Card, Empty, ErrorBanner, LevelPips, Muted, Screen, Symbol } from "@/components/ui";

export default function TreeScreen() {
  const { state, planning, error, refresh, refreshing, mutate, session } = useStore();
  const [ordering, setOrdering] = useState(false);
  const skills = state?.skills ?? [];
  const eras = state?.eras ?? [];
  const pillars =
    state?.pillars?.length
      ? state.pillars
      : [...new Set(skills.map((skill) => skill.pillar))].map((id, index) => ({ id, name: id, blurb: "", sortOrder: index }));

  const bands = [
    ...eras.map((era) => ({ key: String(era.id), eraId: era.id as number | null, name: era.name })),
    { key: "none", eraId: null, name: "Libre" },
  ];

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <ErrorBanner message={error} onRetry={refresh} />
      <Pressable onPress={() => setOrdering((value) => !value)} style={{ alignSelf: "flex-end" }}>
        <Text style={{ color: theme.gold2, fontSize: 16 }}>{ordering ? "Listo" : "Ordenar"}</Text>
      </Pressable>
      {skills.length === 0 && eras.length === 0 ? <Empty icon="point.3.connected.trianglepath.dotted" label="Sin árbol" /> : null}
      {bands.map((band, bandIndex) => {
        const eraSkills = skills.filter((skill) => skill.eraId === band.eraId);
        if (band.eraId == null && eraSkills.length === 0) return null;
        return (
          <Card key={band.key}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={{ color: theme.gold2, fontSize: 16, fontWeight: "700", flex: 1 }}>{band.name}</Text>
              {ordering && band.eraId != null ? (
                <Reorder
                  onUp={() =>
                    mutate(() =>
                      api("/api/eras", { method: "POST", body: JSON.stringify({ order: moveId(eras.map((era) => era.id), band.eraId as number, -1) }) }, session?.token).then(() => undefined),
                    )
                  }
                  onDown={() =>
                    mutate(() =>
                      api("/api/eras", { method: "POST", body: JSON.stringify({ order: moveId(eras.map((era) => era.id), band.eraId as number, 1) }) }, session?.token).then(() => undefined),
                    )
                  }
                />
              ) : (
                <Pressable
                  accessibilityLabel={`Añadir a ${band.name}`}
                  onPress={() => router.push(band.eraId == null ? "/skill/new" : `/skill/new?eraId=${band.eraId}`)}
                  hitSlop={8}
                >
                  <Symbol name="plus" color={theme.gold2} size={22} />
                </Pressable>
              )}
            </View>
            {eraSkills.length === 0 ? <Muted>Vacía</Muted> : null}
            {pillars
              .filter((pillar) => eraSkills.some((skill) => skill.pillar === pillar.id))
              .map((pillar) => (
                <View key={pillar.id} style={{ gap: 8 }}>
                  <Muted>
                    {pillar.id} · {pillar.name}
                  </Muted>
                  {eraSkills
                    .filter((skill) => skill.pillar === pillar.id)
                    .map((skill) => {
                      const status = skillState(skill, skills);
                      const locked = isLocked(skill, skills);
                      const reqs = skill.prerequisiteIds.map((id) => skillName(skills, id));
                      const opens = skills.filter((item) => item.prerequisiteIds.includes(skill.id)).map((item) => item.name);
                      const planned = planning.skillPlans.some(
                        (plan) => plan.skillId === skill.id && (plan.tools || plan.materials || plan.episodeIdeas || plan.notes),
                      );
                      return (
                        <Pressable
                          key={skill.id}
                          onPress={() => router.push(`/skill/${skill.id}`)}
                          style={{
                            flexDirection: "row",
                            gap: 10,
                            paddingVertical: 8,
                            opacity: locked ? 0.7 : 1,
                            borderTopWidth: 1,
                            borderTopColor: theme.line,
                          }}
                        >
                          <View
                            style={{
                              width: 46,
                              height: 46,
                              borderRadius: 23,
                              borderWidth: 2,
                              borderColor: status === "leveled" ? theme.green : status === "available" ? theme.gold : "#3d3830",
                              alignItems: "center",
                              justifyContent: "center",
                              backgroundColor: "#14110d",
                            }}
                          >
                            <Symbol name={skillSymbol(skill)} color={status === "locked" ? theme.muted : status === "leveled" ? theme.green : theme.gold} size={20} />
                            {locked ? (
                              <View style={{ position: "absolute", right: -3, top: -3 }}>
                                <Symbol name="lock.fill" color={theme.muted} size={12} />
                              </View>
                            ) : null}
                          </View>
                          <View style={{ flex: 1, gap: 3 }}>
                            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                              <Text style={{ color: theme.text, fontSize: 16, fontWeight: "600", flex: 1 }}>{skill.name}</Text>
                              <Text style={{ color: theme.gold2, fontWeight: "700" }}>{skill.level}</Text>
                            </View>
                            <LevelPips level={skill.level} />
                            {reqs.length ? <Text style={{ color: theme.gold, fontSize: 13 }}>← {reqs.join(" · ")}</Text> : null}
                            {opens.length ? <Text style={{ color: theme.muted, fontSize: 13 }}>→ {opens.join(" · ")}</Text> : null}
                            {planned ? <Text style={{ color: theme.muted, fontSize: 12 }}>Plan</Text> : null}
                          </View>
                          {ordering ? (
                            <Reorder
                              onUp={() =>
                                mutate(() =>
                                  api(
                                    "/api/skills",
                                    {
                                      method: "POST",
                                      body: JSON.stringify({
                                        order: moveWithinGroup(
                                          skills.map((item) => item.id),
                                          eraSkills.map((item) => item.id),
                                          skill.id,
                                          -1,
                                        ),
                                      }),
                                    },
                                    session?.token,
                                  ).then(() => undefined),
                                )
                              }
                              onDown={() =>
                                mutate(() =>
                                  api(
                                    "/api/skills",
                                    {
                                      method: "POST",
                                      body: JSON.stringify({
                                        order: moveWithinGroup(
                                          skills.map((item) => item.id),
                                          eraSkills.map((item) => item.id),
                                          skill.id,
                                          1,
                                        ),
                                      }),
                                    },
                                    session?.token,
                                  ).then(() => undefined),
                                )
                              }
                            />
                          ) : (
                            <Symbol name="chevron.right" color={theme.muted} size={16} />
                          )}
                        </Pressable>
                      );
                    })}
                </View>
              ))}
          </Card>
        );
      })}
    </Screen>
  );
}

function Reorder({ onUp, onDown }: { onUp: () => void; onDown: () => void }) {
  return (
    <View style={{ justifyContent: "center", gap: 4 }}>
      <Pressable onPress={onUp} hitSlop={6}>
        <Symbol name="chevron.up" color={theme.gold2} size={16} />
      </Pressable>
      <Pressable onPress={onDown} hitSlop={6}>
        <Symbol name="chevron.down" color={theme.gold2} size={16} />
      </Pressable>
    </View>
  );
}
