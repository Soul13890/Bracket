import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getTournois, Tournoi } from "../utils/storage";

export default function TournoiLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [tournoi, setTournoi] = useState<Tournoi | null>(null);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const load = async () => {
      const all = await getTournois();
      const t = all.find((x) => x.id === id);
      if (t) setTournoi(t);
    };
    load();
  }, [id]);

  return (
    <Stack>
      <Stack.Screen
        name="[id]"
        options={{
          header: () => (
            <View
              style={{
                backgroundColor: "#111",
                paddingTop: insets.top,
              }}
            >
              <View
                style={{
                  minHeight: 56,
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 16,
                }}
              >
                <TouchableOpacity
                  onPress={() => router.push("/tournaments")}
                  style={{ marginRight: 16 }}
                >
                  <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <Text
                  style={{
                    color: "white",
                    fontWeight: "bold",
                    fontSize: 18,
                  }}
                >
                  {tournoi
                    ? `${tournoi.nom} - ${tournoi.participants.length} participants`
                    : ""}
                </Text>
              </View>
            </View>
          ),
        }}
      />
    </Stack>
  );
}
