import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import React from "react";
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
      <TextInput placeholderTextColor={theme.muted} {...props} style={[styles.input, props.style]} />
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

export function Empty({ label }: { label: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export function Loading() {
  return <ActivityIndicator color={theme.gold} />;
}

export function Symbol({ name }: { name: string }) {
  return <SymbolView name={name as never} tintColor={theme.gold} size={22} />;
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
  empty: { padding: 24, alignItems: "center" },
});
