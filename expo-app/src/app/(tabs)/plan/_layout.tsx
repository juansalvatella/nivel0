import { Stack } from "expo-router";
import { stackScreenOptions } from "@/lib/stackOptions";

export default function PlanLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ title: "Plan" }} />
    </Stack>
  );
}
