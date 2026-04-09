import { Stack } from 'expo-router';
import { Text, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getTournois, Tournoi } from '../utils/storage';
import { Ionicons } from '@expo/vector-icons';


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
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18, marginLeft: 10, marginTop: 50 }}>
                {tournoi ? `${tournoi.nom} - ${tournoi.participants.length} participants` : ''}
              </Text>
            ),
            headerStyle: { backgroundColor: '#111' },
            headerTintColor: 'white',
            // Header Left pour garder la flèche standard et naviguer vers la liste
            headerLeft: () => (
              <TouchableOpacity
                style={{ marginTop: 50 }}
                onPress={() => router.push('/tournaments')}
              >
                <Ionicons name="arrow-back" size={24} color="white" />
              </TouchableOpacity>
            ),
          }}
        />      
      </Stack>      
  );
}