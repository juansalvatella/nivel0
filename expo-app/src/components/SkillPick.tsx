import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { theme } from "@/lib/theme";

export function SkillPick({
  skills,
  value,
  onChange,
}: {
  skills: { id: number; name: string }[];
  value: number | null;
  onChange: (id: number | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = skills.find((skill) => skill.id === value)?.name ?? "Suelta";
  return (
    <View style={{ gap: 8 }}>
      <Pressable
        onPress={() => setOpen((current) => !current)}
        style={{
          minHeight: 40,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: theme.line,
          backgroundColor: theme.card2,
          paddingHorizontal: 12,
          justifyContent: "center",
        }}
      >
        <Text style={{ color: theme.gold2, fontSize: 15 }}>{selected}</Text>
      </Pressable>
      {open ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Chip
            label="Suelta"
            active={value == null}
            onPress={() => {
              onChange(null);
              setOpen(false);
            }}
          />
          {skills.map((skill) => (
            <Chip
              key={skill.id}
              label={skill.name}
              active={value === skill.id}
              onPress={() => {
                onChange(skill.id);
                setOpen(false);
              }}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 10,
        paddingVertical: 6,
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
