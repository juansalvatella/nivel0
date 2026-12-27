import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { euros } from "@/lib/api";
import { useStore } from "@/lib/store";
import { theme } from "@/lib/theme";
import { Card, Empty, ErrorBanner, Muted, Screen, Symbol } from "@/components/ui";

export default function TodayScreen() {
  const { state, error, refresh, refreshing } = useStore();
  const xp = state?.skills.reduce((sum, skill) => sum + skill.level, 0) ?? 0;
  const max = (state?.skills.length ?? 0) * 4;
  const level = Math.floor(xp / 4);
  const open = state?.episodes.find((episode) => episode.draft) ?? null;

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ width: 54, height: 54, borderRadius: 27, borderWidth: 2, borderColor: theme.gold, alignItems: "center", justifyContent: "center", backgroundColor: "#14110d" }}>
            <Symbol name="person.fill" size={26} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: theme.gold2, fontSize: 20, fontWeight: "700" }}>Nivel {level}</Text>
            <Muted>XP {xp}/{max || 0}</Muted>
            <View style={{ height: 8, backgroundColor: "#100e0b", borderRadius: 99, overflow: "hidden" }}>
              <View style={{ width: `${max ? Math.round((xp / max) * 100) : 0}%`, height: 8, backgroundColor: theme.green }} />
            </View>
          </View>
          <Pressable onPress={() => router.push("/wallet")} style={{ alignItems: "flex-end", gap: 2 }}>
            <Symbol name="coloncurrencysign.circle.fill" />
            <Text style={{ color: theme.gold2, fontWeight: "700" }}>{euros(state?.walletCents ?? 0)}</Text>
          </Pressable>
        </View>
      </Card>
      <ErrorBanner message={error} onRetry={refresh} />
      {open ? (
        <Pressable onPress={() => router.push(`/episode/${open.id}`)}>
          <Card>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Symbol name="flag.fill" />
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.gold2, fontSize: 18 }}>#{open.number} {open.title}</Text>
                <Muted>Borrador</Muted>
              </View>
              <Symbol name="chevron.right" color={theme.muted} size={16} />
            </View>
          </Card>
        </Pressable>
      ) : (
        <Empty icon="flag" label="Sin misión abierta" />
      )}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Quick icon="arrow.up.circle.fill" label="Subir" onPress={() => router.push("/arbol")} />
        <Quick icon="plus.square.fill" label="Objeto" onPress={() => router.push("/item/new")} />
        <Quick icon="coloncurrencysign.circle.fill" label="Oro" onPress={() => router.push("/wallet")} />
      </View>
    </Screen>
  );
}

function Quick({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ flex: 1, alignItems: "center", gap: 6, paddingVertical: 12, borderRadius: 14, backgroundColor: theme.card, borderWidth: 1, borderColor: theme.line }}>
      <Symbol name={icon} />
      <Text style={{ color: theme.text, fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}
