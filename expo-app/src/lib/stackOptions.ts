import { theme } from "@/lib/theme";

export const stackScreenOptions = {
  headerLargeTitle: true,
  headerStyle: { backgroundColor: theme.bg },
  headerTintColor: theme.gold2,
  headerTitleStyle: { color: theme.gold2, fontSize: 28, fontWeight: "700" as const },
  headerLargeTitleStyle: { color: theme.gold2 },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: theme.bg },
} as const;
