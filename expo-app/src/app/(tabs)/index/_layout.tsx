import { router, Stack } from "expo-router";
import { Pressable, View } from "react-native";
import { HeaderAdd, Symbol } from "@/components/ui";
import { stackScreenOptions } from "@/lib/stackOptions";
import { theme } from "@/lib/theme";

export default function TreeLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="index"
        options={{
          title: "Árbol",
          headerRight: () => (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Eras"
                onPress={() => router.push("/eras")}
                hitSlop={8}
                style={{ paddingHorizontal: 8 }}
              >
                <Symbol name="folder.fill" color={theme.gold2} size={22} />
              </Pressable>
              <HeaderAdd label="Nueva habilidad" onPress={() => router.push("/skill/new")} />
            </View>
          ),
        }}
      />
    </Stack>
  );
}
