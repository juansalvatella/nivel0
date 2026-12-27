import { router, Stack } from "expo-router";
import { HeaderAdd } from "@/components/ui";
import { stackScreenOptions } from "@/lib/stackOptions";

export default function BolsaLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="index"
        options={{ title: "Bolsa", headerRight: () => <HeaderAdd label="Añadir objeto" onPress={() => router.push("/item/new")} /> }}
      />
    </Stack>
  );
}
