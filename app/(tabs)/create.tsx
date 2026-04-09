import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import 'react-native-get-random-values';
import { useCallback, useState } from "react";
import { useRouter } from "expo-router";
import { saveTournoi, Tournoi } from "../utils/storage";
import { v4 as uuidv4 } from "uuid"; // Pour générer un id unique
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function CreateTournoi() {
  const router = useRouter();

  const [nom, setNom] = useState("");
  const [typeTournoi, setTypeTournoi] = useState<"simple" | "double" | "swiss" | "">(
    "simple",
  );
  const [participants, setParticipants] = useState<string[]>([]);
  const [nouveauParticipant, setNouveauParticipant] = useState("");
  const [nbSwissRounds, setNbSwissRounds] = useState("");

  useFocusEffect(
    useCallback(() => {
      // Réinitialise le formulaire à chaque fois qu'on revient sur cette page
      setNom("");
      setTypeTournoi("simple");
      setParticipants([]);
      setNouveauParticipant("");
      setNbSwissRounds("");
    }, []),
  );

  const ajouterParticipant = () => {
    if (nouveauParticipant.trim() !== "") {
      setParticipants([...participants, nouveauParticipant.trim()]);
      setNouveauParticipant("");
    }
  };

  const commencerTournoi = async () => {
    if (!typeTournoi || participants.length < 2) {
      alert("Choisissez un type de tournoi et entrez au moins 2 participants.");
      return;
    }

    const tournoi: Tournoi = {
      id: uuidv4(),
      type: typeTournoi,
      participants,
      nom: nom.trim(),
      nbSwissRounds: typeTournoi === "swiss" ? parseInt(nbSwissRounds) : undefined,
    };

    await saveTournoi(tournoi);

    router.push(`/tournoi/${tournoi.id}`);
  };

  return (
    <SafeAreaProvider>
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Créer un nouveau tournoi</Text>

      <Text style={styles.label}>Nom du tournoi :</Text>
      <TextInput
        style={styles.input}
        value={nom}
        onChangeText={setNom}
        placeholder="Ex: Tournoi Open 2026"
        placeholderTextColor="#888"
      />

      <Text style={styles.label}>Type de tournoi :</Text>
      <View style={styles.types}>
        <TouchableOpacity
          style={[
            styles.typeButton,
            typeTournoi === "simple" && styles.typeButtonSelected,
          ]}
          onPress={() => setTypeTournoi("simple")}
        >
          <Text style={styles.typeButtonText}>Simple élimination</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.typeButton,
            typeTournoi === "double" && styles.typeButtonSelected,
          ]}
          onPress={() => setTypeTournoi("double")}
        >
          <Text style={styles.typeButtonText}>Double élimination</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.typeButton,
            typeTournoi === "swiss" && styles.typeButtonSelected,
          ]}
          onPress={() => setTypeTournoi("swiss")}
        >
          <Text style={styles.typeButtonText}>Rounds suisse</Text>
        </TouchableOpacity>
      </View>

      {typeTournoi === "swiss" && (
        <>
          <Text style={styles.label}>Rounds :</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={nbSwissRounds}
              onChangeText={setNbSwissRounds}             
              placeholder="Nombre de Rounds"
              placeholderTextColor="#888"
            />              
          </View>
        </>
      )}

      <Text style={styles.label}>Participants :</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={nouveauParticipant}
          onChangeText={setNouveauParticipant}
          onSubmitEditing={ajouterParticipant}
          placeholder="Nom du participant"
          placeholderTextColor="#888"
        />
        <TouchableOpacity style={styles.addButton} onPress={ajouterParticipant}>
          <Text style={{ color: "white" }}>Ajouter</Text>
        </TouchableOpacity>
      </View>

      {participants.map((p, index) => (
        <Text key={index} style={styles.participant}>
          {index + 1}. {p}
        </Text>
      ))}

      <TouchableOpacity style={styles.startButton} onPress={commencerTournoi}>
        <Text style={{ color: "white", fontWeight: "bold" }}>
          Commencer le tournoi
        </Text>
      </TouchableOpacity>
    </ScrollView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#111" },
  title: { fontSize: 26, fontWeight: "bold", marginTop: 20, color: "white" },
  label: { fontSize: 18, marginTop: 20, marginBottom: 10, color: "white" },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#888",
    borderRadius: 8,
    padding: 10,
    color: "white",
  },
  inputRow: { flexDirection: "row", marginBottom: 10 },
  addButton: {
    marginLeft: 10,
    backgroundColor: "#333",
    padding: 10,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  participant: { color: "white", marginBottom: 5 },
  startButton: {
    marginTop: 30,
    backgroundColor: "#0a84ff",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  listItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    alignItems: "center",
  },
  listItemText: { color: "white" },
  deleteButtonText: { color: "red" },
  typeButton: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: "#888",
    borderRadius: 8,
    marginRight: 10,
  },
  types: { flexDirection: 'row', marginBottom: 10 },
  typeButtonSelected: { backgroundColor: "#555" },
  typeButtonText: { color: "white", textAlign: "center" },
});
