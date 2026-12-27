import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { api } from "@/lib/api";
import { moveId } from "@/lib/order";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Card, Empty, Field, Screen, Symbol } from "@/components/ui";

export default function RulesScreen() {
  const { state, session, mutate, refresh, refreshing } = useStore();
  const rules = state?.rules ?? [];
  const [draft, setDraft] = useState("");

  async function save(next: string[]) {
    await api("/api/rules", { method: "PUT", body: JSON.stringify({ rules: next }) }, session?.token);
  }

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      {rules.length === 0 ? <Empty icon="list.bullet" label="Sin normas" /> : null}
      {rules.map((rule) => (
        <Card key={rule.id}>
          <Text style={{ color: theme.text }}>{rule.body}</Text>
          <View style={{ flexDirection: "row", gap: 16 }}>
            <Pressable
              onPress={() =>
                mutate(() => {
                  const ids = moveId(
                    rules.map((item) => item.id),
                    rule.id,
                    -1,
                  );
                  return save(ids.map((id) => rules.find((item) => item.id === id)?.body ?? "").filter(Boolean));
                })
              }
            >
              <Symbol name="chevron.up" />
            </Pressable>
            <Pressable
              onPress={() =>
                mutate(() => {
                  const ids = moveId(
                    rules.map((item) => item.id),
                    rule.id,
                    1,
                  );
                  return save(ids.map((id) => rules.find((item) => item.id === id)?.body ?? "").filter(Boolean));
                })
              }
            >
              <Symbol name="chevron.down" />
            </Pressable>
            <Pressable onPress={() => mutate(() => save(rules.filter((item) => item.id !== rule.id).map((item) => item.body)))}>
              <Symbol name="trash.fill" color={theme.red} />
            </Pressable>
          </View>
        </Card>
      ))}
      <Field label="Nueva norma" value={draft} onChangeText={setDraft} />
      <Button
        label="Añadir"
        onPress={() =>
          mutate(async () => {
            if (!draft.trim()) return;
            await save([...rules.map((rule) => rule.body), draft.trim()]);
            setDraft("");
          })
        }
      />
    </Screen>
  );
}
