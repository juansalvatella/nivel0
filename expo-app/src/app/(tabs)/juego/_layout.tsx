import { Stack } from "expo-router";
import { stackScreenOptions } from "@/lib/stackOptions";

export default function JuegoLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ title: "Juego" }} />
    </Stack>
  );
}
