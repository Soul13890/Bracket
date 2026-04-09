import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ConfettiCannon from "react-native-confetti-cannon";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { getTournois, Tournoi, updateTournoi } from "../utils/storage";

type Joueur = { id: string; name: string };
type Match = { id: string; joueur1: Joueur; joueur2: Joueur; gagnant?: Joueur };
type Round = { id: string; matches: Match[] };

export default function TournoiDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [tournoi, setTournoi] = useState<Tournoi | null>(null);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [roundLocked, setRoundLocked] = useState<Set<number>>(new Set());
  const [showClassement, setShowClassement] = useState(false);
  const [classement, setClassement] = useState<Joueur[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const insets = useSafeAreaInsets();

  // 🎬 animations
  const anim1 = useRef(new Animated.Value(0)).current;
  const anim2 = useRef(new Animated.Value(0)).current;
  const anim3 = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  const glowStyle = {
    shadowColor: "#FFD700",
    shadowOpacity: glowAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 1],
    }),
    shadowRadius: glowAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [5, 25],
    }),
    shadowOffset: { width: 0, height: 0 },
  };

  useEffect(() => {
    if (!showClassement) return; // animation seulement si classement affiché

    Animated.sequence([
      Animated.timing(fade, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(anim3, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.spring(anim2, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.spring(anim1, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
  }, [showClassement]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: false,
        }),
      ]),
    ).start();
  }, []);

  // Dès que le classement s'affiche
  useEffect(() => {
    if (showClassement) {
      const timer = setTimeout(() => setShowConfetti(true), 2500);
      return () => clearTimeout(timer);
    }
  }, [showClassement]);

  const lastRound = rounds[rounds.length - 1];
  const isCurrentRoundFinished = lastRound?.matches.every((m) => m.gagnant);
  const remainingPlayers = lastRound?.matches
    .map((m) => m.gagnant)
    .filter(Boolean).length;
  const isTournamentFinished =
    tournoi?.type === "swiss"
      ? rounds.length === tournoi.nbSwissRounds && isCurrentRoundFinished
      : isCurrentRoundFinished && remainingPlayers === 1;

  useEffect(() => {
    const loadTournoi = async () => {
      const allTournois = await getTournois();
      const t = allTournois.find((x) => x.id === id);
      if (!t) return;
      setTournoi(t);

      // Si le tournoi a déjà des rounds sauvegardés, les charger
      if (t.rounds && t.rounds.length > 0) {
        setRounds(t.rounds);
        // Verrouiller les rounds complets
        const locked = new Set<number>();
        t.rounds.forEach((r, idx) => {
          if (r.matches.every((m) => m.gagnant)) locked.add(idx);
        });
        setRoundLocked(locked);
        return;
      }

      const allRoundsFinished = t.rounds?.every((r) =>
        r.matches.every((m) => m.gagnant),
      );
      if (allRoundsFinished) {
        calculerClassement(t.rounds);
      }

      // Sinon, générer le premier round
      const participants = t.participants.map((p, idx) => ({
        id: String(idx + 1),
        name: p,
      }));
      const matches: Match[] = [];
      for (let i = 0; i < participants.length; i += 2) {
        if (participants[i + 1]) {
          matches.push({
            id: String(i / 2 + 1),
            joueur1: participants[i],
            joueur2: participants[i + 1],
          });
        } else {
          matches.push({
            id: String(i / 2 + 1),
            joueur1: participants[i],
            joueur2: { id: "bye", name: "BYE" },
            gagnant: participants[i],
          });
        }
      }
      const firstRound = [{ id: "1", matches }];
      setRounds(firstRound);

      // Sauvegarder le tournoi avec les rounds
      await updateTournoi({ ...t, rounds: firstRound });
    };
    loadTournoi();
  }, [id]);

  const jouerMatch = async (
    roundIndex: number,
    matchIndex: number,
    gagnant: Joueur,
  ) => {
    if (roundLocked.has(roundIndex)) return;

    const newRounds = [...rounds];
    newRounds[roundIndex].matches[matchIndex].gagnant = gagnant;
    setRounds(newRounds);

    // Sauvegarder l’avancement
    if (tournoi) {
      await updateTournoi({ ...tournoi, rounds: newRounds });
    }
  };

  const lancerRoundSuivant = async () => {
    const lastRoundIndex = rounds.length - 1;
    const currentRound = rounds[lastRoundIndex];

    if (currentRound.matches.some((m) => !m.gagnant)) {
      alert(
        "Tous les matchs doivent avoir un gagnant avant de lancer le round suivant.",
      );
      return;
    }

    const newLocked = new Set(roundLocked);
    newLocked.add(lastRoundIndex);
    setRoundLocked(newLocked);

    if (tournoi?.type === "swiss") {
      if (tournoi.nbSwissRounds && rounds.length >= tournoi.nbSwissRounds) {
        calculerClassement();
        return;
      }

      const joueurs = tournoi.participants.map((p, idx) => ({
        id: String(idx + 1),
        name: p,
      }));

      const nextMatches = getSwissPairings(rounds, joueurs);

      const newRounds = [
        ...rounds,
        { id: String(rounds.length + 1), matches: nextMatches },
      ];

      setRounds(newRounds);

      if (tournoi) {
        await updateTournoi({ ...tournoi, rounds: newRounds });
      }

      return;
    }

    const winners = currentRound.matches.map((m) => m.gagnant!);
    if (winners.length <= 1) {
      calculerClassement();
      return;
    }

    // Générer round suivant
    const nextMatches: Match[] = [];
    for (let i = 0; i < winners.length; i += 2) {
      if (winners[i + 1]) {
        nextMatches.push({
          id: String(i / 2 + 1),
          joueur1: winners[i],
          joueur2: winners[i + 1],
        });
      } else {
        nextMatches.push({
          id: String(i / 2 + 1),
          joueur1: winners[i],
          joueur2: { id: "bye", name: "BYE" },
          gagnant: winners[i],
        });
      }
    }

    const newRounds = [
      ...rounds,
      { id: String(rounds.length + 1), matches: nextMatches },
    ];
    setRounds(newRounds);

    // Sauvegarder le tournoi avec le nouveau round
    if (tournoi) {
      await updateTournoi({ ...tournoi, rounds: newRounds });
    }
  };

  const getSwissPairings = (rounds: Round[], participants: Joueur[]) => {
    // 🧮 1. Calcul des scores
    const scores: Record<string, number> = {};

    participants.forEach((p) => {
      scores[p.id] = 0;
    });

    rounds.forEach((round) => {
      round.matches.forEach((m) => {
        if (m.gagnant) {
          scores[m.gagnant.id] += 1;
        }
      });
    });

    // 🧠 2. Historique des matchs (pour éviter rematch)
    const dejaJoues = new Set<string>();

    rounds.forEach((round) => {
      round.matches.forEach((m) => {
        const key1 = `${m.joueur1.id}-${m.joueur2.id}`;
        const key2 = `${m.joueur2.id}-${m.joueur1.id}`;
        dejaJoues.add(key1);
        dejaJoues.add(key2);
      });
    });

    // 🔢 3. Trier par score
    const sorted = [...participants].sort(
      (a, b) => scores[b.id] - scores[a.id],
    );

    const pairings: Match[] = [];
    const used = new Set<string>();

    // ⚔️ 4. Appariement intelligent
    for (let i = 0; i < sorted.length; i++) {
      const p1 = sorted[i];
      if (used.has(p1.id)) continue;

      let opponentIndex = -1;

      for (let j = i + 1; j < sorted.length; j++) {
        const p2 = sorted[j];
        if (used.has(p2.id)) continue;

        const key = `${p1.id}-${p2.id}`;

        // éviter rematch si possible
        if (!dejaJoues.has(key)) {
          opponentIndex = j;
          break;
        }
      }

      // fallback si tout le monde a déjà joué
      if (opponentIndex === -1) {
        for (let j = i + 1; j < sorted.length; j++) {
          if (!used.has(sorted[j].id)) {
            opponentIndex = j;
            break;
          }
        }
      }

      if (opponentIndex !== -1) {
        const p2 = sorted[opponentIndex];

        pairings.push({
          id: String(pairings.length + 1),
          joueur1: p1,
          joueur2: p2,
        });

        used.add(p1.id);
        used.add(p2.id);
      } else {
        // 🎁 BYE
        pairings.push({
          id: String(pairings.length + 1),
          joueur1: p1,
          joueur2: { id: "bye", name: "BYE" },
          gagnant: p1,
        });

        used.add(p1.id);
      }
    }

    return pairings;
  };

  const calculerClassement = (roundsToUse?: Round[]) => {
    const currentRounds = roundsToUse || rounds;

    if (tournoi?.type === "swiss") {
      const scores: Record<string, { joueur: Joueur; points: number }> = {};

      currentRounds.forEach((round) => {
        round.matches.forEach((m) => {
          if (!m.gagnant) return;

          if (m.joueur1.id !== "bye") {
            if (!scores[m.joueur1.id]) {
              scores[m.joueur1.id] = { joueur: m.joueur1, points: 0 };
            }
          }

          if (m.joueur2.id !== "bye") {
            if (!scores[m.joueur2.id]) {
              scores[m.joueur2.id] = { joueur: m.joueur2, points: 0 };
            }
          }

          if (m.gagnant.id !== "bye") {
            scores[m.gagnant.id].points += 1;
          }
        });
      });

      const classementTrie = Object.values(scores)
        .sort((a, b) => b.points - a.points)
        .map((s) => s.joueur);

      setClassement(classementTrie);
      setShowClassement(true);
      return;
    }

    const classementFinal: Joueur[] = [];
    const perdants: Joueur[] = [];

    currentRounds.forEach((round) => {
      round.matches.forEach((m) => {
        if (!m.gagnant) return;
        const loser = m.joueur1.id === m.gagnant.id ? m.joueur2 : m.joueur1;
        if (loser.id !== "bye") perdants.unshift(loser);
      });
    });

    const dernierGagnant =
      currentRounds[currentRounds.length - 1].matches[0].gagnant!;
    classementFinal.push(dernierGagnant);
    classementFinal.push(...perdants.filter((p) => p.id !== dernierGagnant.id));

    setClassement(classementFinal);
    setShowClassement(true);
  };

  if (!tournoi)
    return (
      <Text style={{ color: "white", margin: 20 }}>
        Chargement du tournoi...
      </Text>
    );

  if (showClassement) {
    const top3 = classement.slice(0, 3);
    const others = classement.slice(3);

    const translate = (anim: Animated.Value, height: number) => ({
      transform: [
        {
          translateY: anim.interpolate({
            inputRange: [0, 1],
            outputRange: [height, 0], // monte depuis le bas
          }),
        },
      ],
      opacity: anim,
    });

    return (
      <>
        {/* Confettis */}
        {showConfetti && (
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 20,
              right: 0,
              bottom: 0,
              zIndex: 999,
            }}
            pointerEvents="none"
          >
            <ConfettiCannon
              count={50}
              origin={{ x: -20, y: 0 }}
              fadeOut
              autoStart
              fallSpeed={2500} // plus lent
              explosionSpeed={200} // plus lent
            />
          </View>
        )}

        <SafeAreaView style={{ flex: 1, backgroundColor: "#111" }}>
          <Animated.ScrollView
            style={{ flex: 1, backgroundColor: "#111", opacity: fade }}
            contentContainerStyle={{
              flexGrow: 1,
              alignItems: "center",
              paddingHorizontal: 30,
              paddingBottom: 30,
            }}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.title, { marginBottom: 30 }]}>
              🏆 Classement final
            </Text>

            {/* Podium centré et animé */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "flex-end",
                justifyContent: "center",
                marginBottom: 40,
              }}
            >
              {/* 🥈 */}
              {top3[1] && (
                <Animated.View
                  style={[
                    { alignItems: "center", marginHorizontal: 10 },
                    translate(anim2, 150),
                  ]}
                >
                  <Text style={{ fontSize: 30, marginBottom: 10 }}>🥈</Text>
                  <View
                    style={{
                      height: 90,
                      width: 75,
                      backgroundColor: "#C0C0C0",
                      borderRadius: 10,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ fontWeight: "bold" }}>2</Text>
                  </View>
                  <Text style={{ color: "#fff", marginTop: 6 }}>
                    {top3[1].name}
                  </Text>
                </Animated.View>
              )}

              {/* 🥇 */}
              {top3[0] && (
                <Animated.View
                  style={[
                    { alignItems: "center", marginHorizontal: 10 },
                    translate(anim1, 200),
                  ]}
                >
                  <Text style={{ fontSize: 36, marginBottom: 10 }}>🥇</Text>
                  <Animated.View
                    style={[
                      {
                        height: 120,
                        width: 90,
                        backgroundColor: "#FFD700",
                        borderRadius: 12,
                        justifyContent: "center",
                        alignItems: "center",
                      },
                      glowStyle,
                    ]}
                  >
                    <Text style={{ fontWeight: "bold", fontSize: 20 }}>1</Text>
                  </Animated.View>
                  <Text
                    style={{ color: "#fff", marginTop: 6, fontWeight: "bold" }}
                  >
                    {top3[0].name}
                  </Text>
                </Animated.View>
              )}

              {/* 🥉 */}
              {top3[2] && (
                <Animated.View
                  style={[
                    { alignItems: "center", marginHorizontal: 10 },
                    translate(anim3, 120),
                  ]}
                >
                  <Text style={{ fontSize: 28, marginBottom: 10 }}>🥉</Text>
                  <View
                    style={{
                      height: 70,
                      width: 75,
                      backgroundColor: "#CD7F32",
                      borderRadius: 10,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ fontWeight: "bold" }}>3</Text>
                  </View>
                  <Text style={{ color: "#fff", marginTop: 6 }}>
                    {top3[2].name}
                  </Text>
                </Animated.View>
              )}
            </View>

            {/* Autres joueurs */}
            {others.map((j, idx) => (
              <Text key={j.id} style={styles.classement}>
                {idx + 4}. {j.name}
              </Text>
            ))}
          </Animated.ScrollView>
        </SafeAreaView>
      </>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#111" }}
      contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 50 }}
    >
      {rounds.map((round, roundIndex) => (
        <View key={round.id} style={styles.round}>
          <Text style={styles.roundTitle}>Round {round.id}</Text>
          <View style={styles.matches}>
            {round.matches.map((match, matchIndex) => (
              <View key={match.id} style={styles.match}>
                <TouchableOpacity
                  onPress={() =>
                    jouerMatch(roundIndex, matchIndex, match.joueur1)
                  }
                  style={[
                    styles.player,
                    match.gagnant?.id === match.joueur1.id && styles.winner,
                    roundLocked.has(roundIndex) && styles.locked,
                  ]}
                >
                  <Text style={styles.playerText}>{match.joueur1.name}</Text>
                </TouchableOpacity>

                <Text style={{ color: "white", marginHorizontal: 5 }}>vs</Text>

                <TouchableOpacity
                  onPress={() =>
                    jouerMatch(roundIndex, matchIndex, match.joueur2)
                  }
                  style={[
                    styles.player,
                    match.gagnant?.id === match.joueur2.id && styles.winner,
                    roundLocked.has(roundIndex) && styles.locked,
                  ]}
                >
                  <Text style={styles.playerText}>{match.joueur2.name}</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      ))}

      {/* Bouton “Lancer le round suivant” ou “Afficher le classement” */}
      {isCurrentRoundFinished && (
        <TouchableOpacity
          style={styles.nextButton}
          onPress={
            isTournamentFinished
              ? () => calculerClassement()
              : lancerRoundSuivant
          }
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>
            {isTournamentFinished
              ? "Afficher le classement"
              : "Lancer le round suivant"}
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: "bold", color: "white", marginBottom: 20 },
  classementTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
  },
  round: { marginBottom: 30 },
  roundTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    marginBottom: 10,
  },
  matches: { flexDirection: "column" },
  match: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  player: { flex: 1, padding: 10, backgroundColor: "#333", borderRadius: 8 },
  winner: { backgroundColor: "gold" },
  locked: { opacity: 0.6 },
  playerText: { color: "white", textAlign: "center" },
  nextButton: {
    marginTop: 10,
    backgroundColor: "#0a84ff",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  classement: { color: "white", fontSize: 18, marginBottom: 5 },
});
