import { router } from "expo-router";
import React from "react";
import { useStore } from "@/lib/store";
import { Button, Screen, Title } from "@/components/ui";

export default function MoreScreen() {
  const { setSession } = useStore();
  return (
    <Screen>
      <Title>Más</Title>
      <Button label="Oro" onPress={() => router.push("/wallet")} />
      <Button label="Logros" tone="plain" onPress={() => router.push("/trophies")} />
      <Button label="Stats" tone="plain" onPress={() => router.push("/stats")} />
      <Button label="Normas" tone="plain" onPress={() => router.push("/rules")} />
      <Button label="Salir" tone="danger" onPress={() => setSession(null)} />
    </Screen>
  );
}
