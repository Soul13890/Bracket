import AsyncStorage from '@react-native-async-storage/async-storage';
import { Int32 } from 'react-native/Libraries/Types/CodegenTypes';

export type Joueur = { id: string; name: string };
export type Match = { id: string; joueur1: Joueur; joueur2: Joueur; gagnant?: Joueur };
export type Round = { id: string; matches: Match[] };

export type Tournoi = {
  id: string;
  type: 'simple' | 'double' | 'swiss';
  participants: string[];
  nom: string;
  rounds?: Round[];
  nbSwissRounds?: number;  
};

const TOURNAMENT_KEY = '@tournois';

export const getTournois = async (): Promise<Tournoi[]> => {
  try {
    const data = await AsyncStorage.getItem(TOURNAMENT_KEY);

    if (!data) return [];

    return JSON.parse(data);
  } catch (error) {
    console.error('Erreur getTournois:', error);
    return [];
  }
};

export const saveTournoi = async (tournoi: Tournoi) => {
  try {
    const tournois = await getTournois();

    console.log('Avant push:', tournois);

    tournois.push(tournoi);

    await AsyncStorage.setItem(TOURNAMENT_KEY, JSON.stringify(tournois));

    console.log('Sauvegarde réussie');
  } catch (error) {
    console.error('Erreur saveTournoi:', error);
  }
};

export const deleteTournoi = async (id: string) => {
  const tournois = await getTournois();
  const filtered = tournois.filter((t) => t.id !== id);
  await AsyncStorage.setItem(TOURNAMENT_KEY, JSON.stringify(filtered));
};

export const updateTournoi = async (updated: Tournoi) => {
  const tournois = await getTournois();
  const newList = tournois.map((t) => (t.id === updated.id ? updated : t));
  await AsyncStorage.setItem(TOURNAMENT_KEY, JSON.stringify(newList));
};