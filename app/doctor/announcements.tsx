import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  setDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebase";

type Announcement = {
  id: string;
  title: string;
  message: string;
  target: string;
  createdAt: string;
};

export default function DoctorAnnouncements() {
  const router = useRouter();

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "announcements"),
      orderBy("createdAt", "desc")
    );

    const unsub = onSnapshot(q, async (snapshot) => {
      const data = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Announcement[];

      const filtered = data.filter(
        (a) => a.target === "all" || a.target === "doctors"
      );

      setAnnouncements(filtered);
      setLoading(false);

      const userId = auth.currentUser?.uid;
      if (!userId) return;

      for (const a of filtered) {
        await setDoc(
          doc(db, "users", userId, "readAnnouncements", a.id),
          {
            read: true,
            readAt: new Date().toISOString(),
          }
        );
      }
    });

    return unsub;
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>

      {/* BACK BUTTON (FIXED) */}
      <Pressable
        onPress={() => router.back()}
        style={({ pressed }) => [
          styles.backButton,
          pressed && { transform: [{ scale: 0.96 }], opacity: 0.85 },
        ]}
      >
        <Text style={styles.backText}>‹ Back</Text>
      </Pressable>

      <Text style={styles.title}>Announcements</Text>

      <Text style={styles.subtitle}>
        Hospital updates & important notices
      </Text>

      {loading && (
        <ActivityIndicator size="large" color="#007AFF" />
      )}

      {!loading && announcements.length === 0 && (
        <Text style={styles.empty}>No announcements yet.</Text>
      )}

      {announcements.map((a) => (
        <View key={a.id} style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.cardTitle}>{a.title}</Text>
          </View>

          <Text style={styles.date}>
            {new Date(a.createdAt).toLocaleString()}
          </Text>

          <Text style={styles.message}>{a.message}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F9F9FB",
    padding: 20,
    paddingTop: 60,
  },

  // BACK BUTTON
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E5EA",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },

  backText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
  },

  title: {
    fontSize: 26,
    fontWeight: "600",
  },

  subtitle: {
    color: "#8E8E93",
    marginBottom: 20,
  },

  empty: {
    textAlign: "center",
    color: "#8E8E93",
    marginTop: 40,
  },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    elevation: 3,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: "600",
  },

  date: {
    fontSize: 12,
    color: "#8E8E93",
    marginVertical: 6,
  },

  message: {
    fontSize: 14,
    color: "#3C3C43",
  },
});