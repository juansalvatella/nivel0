import React, { useState } from "react";
import { Text } from "react-native";
import { api, euros } from "@/lib/api";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, Card, Empty, Field, Muted, Screen, Title } from "@/components/ui";

export default function WalletScreen() {
  const { state, session, mutate, refresh, refreshing } = useStore();
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Title>{euros(state?.walletCents ?? 0)}</Title>
      <Field label="Concepto" value={title} onChangeText={setTitle} />
      <Field label="Euros" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
      <Button
        label="Entrada"
        onPress={() =>
          mutate(async () => {
            await api("/api/wallet", { method: "POST", body: JSON.stringify({ direction: "in", title, amountCents: Math.round(Number(amount.replace(",", ".")) * 100) }) }, session?.token);
            setTitle("");
            setAmount("");
          })
        }
      />
      <Button
        label="Salida"
        tone="plain"
        onPress={() =>
          mutate(async () => {
            await api("/api/wallet", { method: "POST", body: JSON.stringify({ direction: "out", title, amountCents: Math.round(Number(amount.replace(",", ".")) * 100) }) }, session?.token);
            setTitle("");
            setAmount("");
          })
        }
      />
      {(state?.wallet ?? []).length === 0 ? <Empty icon="coloncurrencysign.circle" label="Sin movimientos" /> : null}
      {(state?.wallet ?? []).map((entry) => (
        <Card key={entry.id}>
          <Text style={{ color: theme.text }}>{entry.title}</Text>
          <Muted>{entry.direction === "in" ? "+" : "−"}{euros(entry.amountCents)}</Muted>
        </Card>
      ))}
    </Screen>
  );
}
