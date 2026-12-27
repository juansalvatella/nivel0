import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Switch, Text, View } from "react-native";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Field, Screen, Title } from "@/components/ui";

export default function EpisodeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, session, mutate } = useStore();
  const episode = state?.episodes.find((entry) => String(entry.id) === id);
  const creating = id === "new";
  const [title, setTitle] = useState(episode?.title ?? "");
  const [process, setProcess] = useState(episode?.process ?? "");
  const [failures, setFailures] = useState(episode?.failures ?? "");
  const [result, setResult] = useState(episode?.result ?? "");
  const [draft, setDraft] = useState(episode?.draft ?? true);
  const [leveledUp, setLeveledUp] = useState(episode?.leveledUp ?? false);
  const [sold, setSold] = useState(episode?.sold ?? false);
  const [sale, setSale] = useState(String((episode?.saleCents ?? 0) / 100));

  function payload(nextDraft: boolean) {
    return {
      number: episode?.number ?? (state?.episodes.at(-1)?.number ?? 0) + 1,
      title: title || "Misión",
      date: episode?.date ?? new Date().toISOString().slice(0, 10),
      youtubeUrl: episode?.youtubeUrl ?? "",
      skillId: episode?.skillId ?? null,
      targetLevel: episode?.targetLevel ?? 1,
      startingNotes: episode?.startingNotes ?? "",
      process,
      failures,
      result,
      leveledUp,
      sold,
      saleCents: Math.round(Number(sale.replace(",", ".")) * 100) || 0,
      endingNotes: episode?.endingNotes ?? "",
      applyLevel: !nextDraft && leveledUp,
      applySale: !nextDraft && sold,
      draft: nextDraft,
    };
  }

  return (
    <Screen>
      <Title>{creating ? "Misión" : `#${episode?.number}`}</Title>
      <Field label="Título" value={title} onChangeText={setTitle} />
      <Field label="Proceso" value={process} onChangeText={setProcess} multiline />
      <Field label="Fallos" value={failures} onChangeText={setFailures} multiline />
      <Field label="Resultado" value={result} onChangeText={setResult} multiline />
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ color: theme.text }}>Subió</Text>
        <Switch value={leveledUp} onValueChange={setLeveledUp} />
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ color: theme.text }}>Vendido</Text>
        <Switch value={sold} onValueChange={setSold} />
      </View>
      {sold ? <Field label="Venta €" value={sale} onChangeText={setSale} keyboardType="decimal-pad" /> : null}
      <Button
        label="Guardar borrador"
        tone="plain"
        onPress={() =>
          mutate(async () => {
            setDraft(true);
            if (creating) await api("/api/episodes", { method: "POST", body: JSON.stringify(payload(true)) }, session?.token);
            else await api(`/api/episodes/${id}`, { method: "PATCH", body: JSON.stringify(payload(true)) }, session?.token);
            router.back();
          })
        }
      />
      <Button
        label="Cerrar misión"
        onPress={() =>
          mutate(async () => {
            setDraft(false);
            if (creating) await api("/api/episodes", { method: "POST", body: JSON.stringify(payload(false)) }, session?.token);
            else await api(`/api/episodes/${id}`, { method: "PATCH", body: JSON.stringify(payload(false)) }, session?.token);
            router.back();
          })
        }
      />
      <Button label="Cancelar" tone="plain" onPress={() => router.back()} />
    </Screen>
  );
}
