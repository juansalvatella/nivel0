import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import React from "react";
import { Platform } from "react-native";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "@/lib/theme";

export function Screen({
  children,
  refreshing,
  onRefresh,
}: {
  children: React.ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 28, gap: 12 }}
      refreshControl={onRefresh ? <RefreshControl refreshing={Boolean(refreshing)} onRefresh={onRefresh} tintColor={theme.gold} /> : undefined}
    >
      {children}
    </ScrollView>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Title({ children }: { children: React.ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Muted({ children }: { children: React.ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  tone = "gold",
}: {
  label: string;
  onPress: () => void;
  tone?: "gold" | "plain" | "danger";
}) {
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
        onPress();
      }}
      style={[styles.button, tone === "gold" && styles.goldBtn, tone === "danger" && styles.dangerBtn]}
    >
      <Text style={[styles.buttonText, tone === "gold" && { color: "#1a140c" }]}>{label}</Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.muted}>{props.label}</Text>
      <TextInput
        placeholderTextColor={theme.muted}
        {...props}
        style={[styles.input, props.multiline ? { minHeight: 88, paddingTop: 10, textAlignVertical: "top" } : null, props.style]}
      />
    </View>
  );
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  if (!message) return null;
  return (
    <View style={styles.error}>
      <Text style={styles.errorText}>{message}</Text>
      {onRetry ? <Button label="Reintentar" onPress={onRetry} tone="plain" /> : null}
    </View>
  );
}

export function Empty({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={styles.empty}>
      <Symbol name={icon} size={34} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export function Loading() {
  return <ActivityIndicator color={theme.gold} />;
}

const ION: Record<string, keyof typeof Ionicons.glyphMap> = {
  "person.fill": "person",
  "coloncurrencysign.circle.fill": "logo-euro",
  "coloncurrencysign.circle": "logo-euro",
  "flag.fill": "flag",
  flag: "flag-outline",
  "chevron.right": "chevron-forward",
  "arrow.up.circle.fill": "arrow-up-circle",
  "plus.square.fill": "add-circle",
  plus: "add",
  "leaf.fill": "leaf",
  "flame.fill": "flame",
  "hammer.fill": "hammer",
  "bag.fill": "bag",
  bag: "bag-outline",
  "lock.fill": "lock-closed",
  "trophy.fill": "trophy",
  trophy: "trophy-outline",
  "chart.bar.fill": "stats-chart",
  "list.bullet": "list",
  "point.3.connected.trianglepath.dotted": "git-network-outline",
  "camera.macro": "flower",
  "drop.fill": "water",
  "fork.knife": "restaurant",
  "shippingbox.fill": "cube",
  "cup.and.saucer.fill": "cafe",
  "cube.fill": "cube",
  "wrench.and.screwdriver.fill": "construct",
  "lock.open.fill": "lock-open",
  scissors: "cut",
  "wrench.fill": "build",
  "cpu.fill": "hardware-chip",
  "tag.fill": "pricetag",
  "arrow.left.arrow.right": "swap-horizontal",
  "doc.text.fill": "document-text",
  "play.rectangle.fill": "play",
  "circle.fill": "ellipse",
  "square.and.pencil": "create-outline",
  "line.3.horizontal": "reorder-three",
  "chevron.up": "chevron-up",
  "chevron.down": "chevron-down",
  "trash.fill": "trash",
  "lightbulb.fill": "bulb",
  "map.fill": "map",
  "slider.horizontal.3": "options",
  "checkmark.circle.fill": "checkmark-circle",
  "circle": "ellipse-outline",
  "folder.fill": "folder",
  map: "map-outline",
};

export function Symbol({ name, color = theme.gold, size = 22 }: { name: string; color?: string; size?: number }) {
  if (Platform.OS !== "ios") {
    return <Ionicons name={ION[name] ?? "ellipse"} color={color} size={size} />;
  }
  return <SymbolView name={name as never} tintColor={color} size={size} />;
}

export function HeaderAdd({ onPress, label }: { onPress: () => void; label: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
        onPress();
      }}
      hitSlop={8}
      style={{ paddingHorizontal: 4 }}
    >
      <Symbol name="plus" color={theme.gold2} size={24} />
    </Pressable>
  );
}

export function LevelPips({ level }: { level: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 4 }}>
      {[1, 2, 3, 4].map((pip) => (
        <View
          key={pip}
          style={{
            width: 8,
            height: 8,
            borderRadius: 99,
            backgroundColor: level >= pip ? theme.green : "#2a241c",
            borderWidth: 1,
            borderColor: level >= pip ? theme.green : theme.line,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg },
  card: {
    backgroundColor: theme.card,
    borderColor: theme.line,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  title: { color: theme.gold2, fontSize: 22, fontWeight: "700" },
  muted: { color: theme.muted, fontSize: 15 },
  button: {
    minHeight: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    backgroundColor: theme.card2,
    borderWidth: 1,
    borderColor: theme.line,
  },
  goldBtn: { backgroundColor: theme.gold, borderColor: theme.gold },
  dangerBtn: { borderColor: theme.red },
  buttonText: { color: theme.text, fontSize: 16, fontWeight: "600" },
  input: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: "#100e0b",
    color: theme.text,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  error: { gap: 8, padding: 12, borderRadius: 12, backgroundColor: "#2a1614" },
  errorText: { color: "#ffd0d2" },
  empty: { paddingVertical: 36, alignItems: "center", gap: 10 },
});
