import { router, Stack } from "expo-router";
import { stackScreenOptions } from "@/lib/stackOptions";
import { HeaderAdd } from "@/components/ui";

export default function ArbolLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="index"
        options={{ title: "Árbol", headerRight: () => <HeaderAdd label="Nueva habilidad" onPress={() => router.push("/skill/new")} /> }}
      />
    </Stack>
  );
}
