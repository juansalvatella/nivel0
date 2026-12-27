import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Empty, ErrorBanner, HeaderAdd, Muted, Screen, Symbol } from "@/components/ui";

const SLOT = 72;

export default function BagScreen() {
  const { state, error, refresh, refreshing, mutate, session } = useStore();
  const items = state?.inventory ?? [];
  const slots = Math.max(12, Math.ceil(items.length / 4) * 4);

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Muted>{items.length} objetos</Muted>
        <HeaderAdd label="Añadir objeto" onPress={() => router.push("/item/new")} />
      </View>
      <ErrorBanner message={error} onRetry={refresh} />
      {items.length === 0 ? <Empty icon="bag" label="Bolsa vacía" /> : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {Array.from({ length: slots }, (_, index) => {
          const item = items[index];
          if (!item) {
            return <View key={`empty-${index}`} style={{ width: SLOT, height: SLOT, borderRadius: 12, borderWidth: 1, borderColor: theme.line, backgroundColor: "#120f0c" }} />;
          }
          return (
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
                  width: SLOT,
                  height: SLOT,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: theme.gold,
                  backgroundColor: theme.card,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {item.icon ? <Text style={{ fontSize: 24 }}>{item.icon}</Text> : <Symbol name="cube.fill" />}
                <Text style={{ color: theme.gold2 }}>{item.quantity}</Text>
              </Pressable>
            </Swipeable>
          );
        })}
      </View>
    </Screen>
  );
}
