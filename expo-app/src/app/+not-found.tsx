import { Link } from "expo-router";
import { Text, View } from "react-native";
import { theme } from "@/lib/theme";

export default function NotFound() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: theme.bg }}>
      <Link href="/index"><Text style={{ color: theme.gold2 }}>Volver</Text></Link>
    </View>
  );
}
