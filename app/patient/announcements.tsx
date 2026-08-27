import { useEffect, useState } from "react";
import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../../firebase";

type Announcement = {
  id: string;
  title: string;
  message: string;
  target: string;
  createdAt: string;
};

export default function PatientAnnouncements() {
  const router = useRouter();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "announcements"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Announcement[];

      const filtered = data.filter(
        (a) => a.target === "all" || a.target === "patients"
      );

      setAnnouncements(filtered);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const isNew = (date: string) => {
    const created = new Date(date).getTime();
    const now = Date.now();
    const diffHours = (now - created) / (1000 * 60 * 60);
    return diffHours <= 24;
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Back button */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Text style={styles.backText}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Announcements</Text>
      <Text style={styles.subtitle}>
        Latest updates from NeuroCare
      </Text>

      {loading && (
        <ActivityIndicator size="large" color="#007AFF" />
      )}

      {!loading && announcements.length === 0 && (
        <Text style={styles.empty}>No announcements yet.</Text>
      )}

      {announcements.map((a, index) => (
        <Animated.View
          key={a.id}
          style={[
            styles.card,
            {
              opacity: 1,
              transform: [{ translateY: 0 }],
            },
          ]}
        >
          {/* Header */}
          <View style={styles.topRow}>
            {/* Target */}
            <View style={styles.leftRow}>
              <Text style={styles.icon}></Text>

              <View
                style={[
                  styles.tag,
                  a.target === "patients"
                    ? { backgroundColor: "#34C75920" }
                    : a.target === "doctors"
                    ? { backgroundColor: "#007AFF20" }
                    : { backgroundColor: "#FF950020" },
                ]}
              >
                <Text style={styles.tagText}>
                  {a.target}
                </Text>
              </View>
            </View>

            {/* New badge */}
            {isNew(a.createdAt) && (
              <View style={styles.newBadge}>
                <Text style={styles.newText}>NEW</Text>
              </View>
            )}
          </View>

          {/* Title */}
          <Text style={styles.titleText}>{a.title}</Text>

          {/* Message */}
          <Text style={styles.message}>{a.message}</Text>

          {/* Date */}
          <Text style={styles.date}>
            {new Date(a.createdAt).toLocaleString()}
          </Text>
        </Animated.View>
      ))}
    </ScrollView>
  );
}

/* Styles */
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F9F9FB",
    padding: 20,
    paddingTop: 60,
  },

  /* Back button */
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: "#fff",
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
    fontSize: 28,
    fontWeight: "600",
  },

  subtitle: {
    color: "#8E8E93",
    marginTop: 4,
    marginBottom: 20,
  },

  /* Card */
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  leftRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  icon: {
    fontSize: 20,
  },

  tag: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },

  tagText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#3C3C43",
    textTransform: "capitalize",
  },

  newBadge: {
    backgroundColor: "#FF3B30",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },

  newText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },

  titleText: {
    fontSize: 17,
    fontWeight: "700",
    marginTop: 10,
  },

  message: {
    fontSize: 14,
    color: "#3C3C43",
    marginTop: 6,
    lineHeight: 20,
  },

  date: {
    fontSize: 11,
    color: "#8E8E93",
    marginTop: 10,
  },

  empty: {
    textAlign: "center",
    color: "#8E8E93",
    marginTop: 40,
  },
});