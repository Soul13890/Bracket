import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { getTournois, deleteTournoi, Tournoi } from '../utils/storage';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function TournoiList() {
  const router = useRouter();
  const [tournois, setTournois] = useState<Tournoi[]>([]);

  const loadTournois = async () => {
    const all = await getTournois();
    setTournois(all);
  };

  const removeTournoi = async (id: string) => {
    await deleteTournoi(id);
    loadTournois();
  };

  useEffect(() => {
    loadTournois();
  }, []);

  return (
    <SafeAreaProvider>
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Liste des tournois</Text>

        {tournois.map((t) => (
          <TouchableOpacity
            key={t.id}
            style={styles.tournoiContainer}
            onPress={() => router.push(`/tournoi/${t.id}`)}
          >
            <View style={styles.tournoiInfo}>
              <Text style={styles.tournoiName}>{t.nom}</Text>
              <Text style={styles.tournoiParticipants}>{t.participants.length} joueurs</Text>
            </View>

            <TouchableOpacity onPress={() => removeTournoi(t.id)} style={styles.deleteButton}>
              <Text style={styles.deleteButtonText}>Supprimer</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#111' },
  title: { fontSize: 26, fontWeight: 'bold', marginTop: 20, marginBottom: 20, color: 'white' },
  
  tournoiContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1e1e2a', // fond du container
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
  },
  tournoiInfo: {
    flex: 1,
  },
  tournoiName: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  tournoiParticipants: { color: '#aaa', fontSize: 14, marginTop: 4 },
  deleteButton: { padding: 5 },
  deleteButtonText: { color: 'red', fontWeight: 'bold' },
});