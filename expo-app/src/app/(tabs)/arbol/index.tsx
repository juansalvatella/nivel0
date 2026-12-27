import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { skillState, skillSymbol } from "@/lib/glyphs";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Card, Empty, ErrorBanner, LevelPips, Muted, Screen, Symbol } from "@/components/ui";

export default function TreeScreen() {
  const { state, error, refresh, refreshing } = useStore();
  const skills = state?.skills ?? [];

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <ErrorBanner message={error} onRetry={refresh} />
      {skills.length === 0 ? <Empty icon="point.3.connected.trianglepath.dotted" label="Sin habilidades" /> : null}
      {(state?.eras ?? []).map((era) => {
        const eraSkills = skills.filter((skill) => skill.eraId === era.id);
        if (eraSkills.length === 0) return null;
        return (
          <Card key={era.id}>
            <Muted>{era.name}</Muted>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {eraSkills.map((skill) => (
                <SkillOrb key={skill.id} skill={skill} skills={skills} />
              ))}
            </View>
          </Card>
        );
      })}
      {skills.some((skill) => skill.eraId == null) ? (
        <Card>
          <Muted>Libre</Muted>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {skills.filter((skill) => skill.eraId == null).map((skill) => (
              <SkillOrb key={skill.id} skill={skill} skills={skills} />
            ))}
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

function SkillOrb({ skill, skills }: { skill: { id: number; name: string; level: number; pillar: string; prerequisiteIds: number[] }; skills: { id: number; name: string; level: number; pillar: string; prerequisiteIds: number[]; eraId: number | null; description: string; level1: string; level2: string; level3: string; level4: string }[] }) {
  const status = skillState(skill as never, skills as never);
  const border = status === "leveled" ? theme.green : status === "available" ? theme.gold : "#3d3830";
  return (
    <Pressable onPress={() => router.push(`/skill/${skill.id}`)} style={{ width: 92, alignItems: "center", gap: 6, opacity: status === "locked" ? 0.62 : 1 }}>
      <View style={{ width: 62, height: 62, borderRadius: 31, borderWidth: 2, borderColor: border, alignItems: "center", justifyContent: "center", backgroundColor: "#14110d" }}>
        <Symbol name={skillSymbol(skill as never)} color={status === "locked" ? theme.muted : status === "leveled" ? theme.green : theme.gold} />
        {status === "locked" ? (
          <View style={{ position: "absolute", right: -2, top: -2 }}>
            <Symbol name="lock.fill" color={theme.muted} size={14} />
          </View>
        ) : null}
        <View style={{ position: "absolute", right: -4, bottom: -4, minWidth: 20, height: 20, borderRadius: 10, backgroundColor: theme.card2, borderWidth: 1, borderColor: border, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: theme.text, fontSize: 11, fontWeight: "700" }}>{skill.level}</Text>
        </View>
      </View>
      <Text style={{ color: theme.text, textAlign: "center", fontSize: 13 }}>{skill.name}</Text>
      <LevelPips level={skill.level} />
    </Pressable>
  );
}
