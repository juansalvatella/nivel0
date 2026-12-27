import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Button, ErrorBanner, Muted, Screen, Title } from "@/components/ui";

export default function BagScreen() {
  const { state, error, refresh, refreshing, mutate, session } = useStore();
  const items = state?.inventory ?? [];
  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Title>Bolsa</Title>
      <Muted>{items.length} objetos</Muted>
      <ErrorBanner message={error} onRetry={refresh} />
      <Button label="Añadir" onPress={() => router.push("/item/new")} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {items.map((item) => (
          <Swipeable
            key={item.id}
            renderRightActions={() => (
              <Pressable
                onPress={() => mutate(() => api(`/api/inventory/${item.id}/consume`, { method: "POST", body: JSON.stringify({ quantity: 1 }) }, session?.token).then(() => undefined))}
                style={{ backgroundColor: theme.red, justifyContent: "center", paddingHorizontal: 16, borderRadius: 12 }}
              >
                <Text style={{ color: "white" }}>Usar</Text>
              </Pressable>
            )}
          >
            <Pressable
              onPress={() => router.push(`/item/${item.id}`)}
              style={{
                width: 78,
                height: 78,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: theme.gold,
                backgroundColor: theme.card,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 24 }}>{item.icon || "▣"}</Text>
              <Text style={{ color: theme.gold2 }}>{item.quantity}</Text>
            </Pressable>
          </Swipeable>
        ))}
      </View>
    </Screen>
  );
}
