import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <Text style={styles.title}>Gestionnaire de tournois</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/create')}
        >
          <Text style={styles.buttonText}>Créer un tournoi</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={() => router.push('/tournaments')}
        >
          <Text style={styles.buttonText}>Tournois existants</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#111', 
    padding: 20 
  },
  title: { 
    fontSize: 32, 
    fontWeight: 'bold', 
    color: 'white', 
    marginBottom: 60, 
    textAlign: 'center' 
  },
  button: { 
    backgroundColor: '#0a84ff', 
    paddingVertical: 15, 
    paddingHorizontal: 40, 
    borderRadius: 8, 
    marginBottom: 20, 
    width: '80%', 
    alignItems: 'center' 
  },
  secondaryButton: { 
    backgroundColor: '#333' 
  },
  buttonText: { 
    color: 'white', 
    fontSize: 18, 
    fontWeight: 'bold' 
  },
});