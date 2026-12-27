import { Stack } from "expo-router";
import { stackScreenOptions } from "@/lib/stackOptions";

export default function MasLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ title: "Más" }} />
    </Stack>
  );
}
