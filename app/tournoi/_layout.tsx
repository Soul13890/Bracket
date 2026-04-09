import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Text, TouchableOpacity } from "react-native";
import { getTournois, Tournoi } from "../utils/storage";

export default function TournoiLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [tournoi, setTournoi] = useState<Tournoi | null>(null);
  const router = useRouter();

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
          headerTitle: () => (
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
          ),
          headerStyle: { backgroundColor: "#111" },
          headerTintColor: "white",
          // Header Left pour garder la flèche standard et naviguer vers la liste
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.push("/tournaments")}>
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
          ),
        }}
      />
    </Stack>
  );
}
