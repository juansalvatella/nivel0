import { router, Stack } from "expo-router";
import { api } from "@/lib/api";
import { stackScreenOptions } from "@/lib/stackOptions";
import { useStore } from "@/lib/store";
import { HeaderAdd } from "@/components/ui";

function AddMission() {
  const { state, session, mutate } = useStore();
  return (
    <HeaderAdd
      label="Nueva misión"
      onPress={() => {
        const number = (state?.episodes.at(-1)?.number ?? 0) + 1;
        mutate(async () => {
          const created = await api<{ id: number }>(
            "/api/episodes",
            {
              method: "POST",
              body: JSON.stringify({
                number,
                title: `Misión ${number}`,
                date: new Date().toISOString().slice(0, 10),
                draft: true,
              }),
            },
            session?.token,
          );
          router.push(`/episode/${created.id}`);
        }).catch(() => undefined);
      }}
    />
  );
}

export default function HoyLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ title: "Hoy", headerRight: () => <AddMission /> }} />
    </Stack>
  );
}
