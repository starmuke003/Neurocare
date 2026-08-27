import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  orderBy,
  query,
} from "firebase/firestore";
import { db, auth } from "../../firebase";

type Announcement = {
  id: string;
  title: string;
  message: string;
  target: string;
  createdAt: string;
};

export default function AdminAnnouncements() {
  const router = useRouter();

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState<"all" | "doctors" | "patients">("all");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchAnnouncements = async () => {
    const q = query(
      collection(db, "announcements"),
      orderBy("createdAt", "desc")
    );

    const snap = await getDocs(q);

    const data = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as Announcement[];

    setAnnouncements(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handlePost = async () => {
    if (!title || !message) {
      Alert.alert("Error", "Please fill in title and message.");
      return;
    }

    setSaving(true);

    try {
      await addDoc(collection(db, "announcements"), {
        title,
        message,
        target,
        createdAt: new Date().toISOString(),
        postedBy: auth.currentUser?.uid,
      });

      setTitle("");
      setMessage("");
      setTarget("all");

      fetchAnnouncements();
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert("Delete", "Remove this announcement?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteDoc(doc(db, "announcements", id));
          fetchAnnouncements();
        },
      },
    ]);
  };

  const targetColor = (t: string) =>
    t === "doctors" ? "#007AFF" : t === "patients" ? "#34C759" : "#FF9500";

  return (
    <ScrollView contentContainerStyle={styles.container}>

      {/* ✅ MODERN BACK BUTTON */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Text style={styles.backText}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Announcements</Text>
      <Text style={styles.subtitle}>
        Post updates to doctors or patients
      </Text>

      {/* CREATE CARD */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Create Announcement</Text>

        <TextInput
          style={styles.input}
          placeholder="Title"
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          style={[styles.input, { height: 100 }]}
          placeholder="Message"
          multiline
          value={message}
          onChangeText={setMessage}
        />

        <Text style={styles.label}>Target</Text>

        <View style={styles.row}>
          {(["all", "doctors", "patients"] as const).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setTarget(t)}
              style={[
                styles.tag,
                target === t && { backgroundColor: targetColor(t) },
              ]}
            >
              <Text
                style={[
                  styles.tagText,
                  target === t && { color: "#fff" },
                ]}
              >
                {t.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={handlePost}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryBtnText}>
              Post Announcement
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* LIST */}
      <Text style={styles.section}>Posted</Text>

      {loading && <ActivityIndicator />}

      {announcements.map((a) => (
        <View key={a.id} style={styles.cardItem}>
          <Text style={styles.itemTitle}>{a.title}</Text>
          <Text style={styles.itemMsg}>{a.message}</Text>

          <View style={styles.footer}>
            <Text style={styles.date}>
              {new Date(a.createdAt).toLocaleString()}
            </Text>

            <TouchableOpacity onPress={() => handleDelete(a.id)}>
              <Text style={styles.delete}>Delete</Text>
            </TouchableOpacity>
          </View>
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

  /* ✅ MODERN BACK BUTTON */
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
    fontSize: 28,
    fontWeight: "700",
  },

  subtitle: {
    color: "#8E8E93",
    marginBottom: 15,
  },

  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 14,
    marginBottom: 20,
    elevation: 3,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },

  input: {
    backgroundColor: "#F2F2F7",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },

  label: {
    fontWeight: "600",
    marginTop: 5,
  },

  row: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },

  tag: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#E5E5EA",
  },

  tagText: {
    fontSize: 12,
    fontWeight: "600",
  },

  primaryBtn: {
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    elevation: 3,
  },

  primaryBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },

  section: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
  },

  cardItem: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    elevation: 2,
  },

  itemTitle: {
    fontSize: 16,
    fontWeight: "700",
  },

  itemMsg: {
    marginTop: 5,
    color: "#3C3C43",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  date: {
    fontSize: 12,
    color: "#8E8E93",
  },

  delete: {
    color: "#FF3B30",
    fontWeight: "700",
  },
});