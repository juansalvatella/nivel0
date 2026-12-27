import { router, Stack } from "expo-router";
import { stackScreenOptions } from "@/lib/stackOptions";
import { HeaderAdd } from "@/components/ui";

export default function MisionesLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="index"
        options={{ title: "Misiones", headerRight: () => <HeaderAdd label="Nueva misión" onPress={() => router.push("/episode/new")} /> }}
      />
    </Stack>
  );
}
