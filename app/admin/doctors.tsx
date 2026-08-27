import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Modal,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  query,
  where,
} from "firebase/firestore";
import { db } from "../../firebase";

type Doctor = {
  id: string;
  name: string;
  email: string;
  specialization: string;
};

export default function AdminDoctors() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Doctor | null>(null);

  const fetchDoctors = async () => {
    try {
      const q = query(collection(db, "users"), where("role", "==", "doctor"));
      const snap = await getDocs(q);

      setDoctors(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as Doctor[]
      );

      setLoading(false);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleDelete = async (id: string) => {
    Alert.alert("Delete Doctor", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteDoc(doc(db, "users", id));
          setSelected(null);
          fetchDoctors();
        },
      },
    ]);
  };

  if (loading)
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      
      {/* ✅ MODERN BACK BUTTON */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Text style={styles.backText}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Manage Doctors</Text>
      <Text style={styles.subtitle}>
        {doctors.length} registered doctors
      </Text>

      {doctors.map((d) => (
        <TouchableOpacity
          key={d.id}
          style={styles.card}
          onPress={() => setSelected(d)}
        >
          <Text style={styles.cardName}>{d.name}</Text>
          <Text>{d.email}</Text>
        </TouchableOpacity>
      ))}

      <Modal visible={!!selected} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selected?.name}</Text>

            <TouchableOpacity
              onPress={() => selected && handleDelete(selected.id)}
              style={styles.deleteBtn}
            >
              <Text style={styles.deleteBtnText}>Delete</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setSelected(null)}>
              <Text style={{ marginTop: 10, color: "#007AFF" }}>
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  container: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#F9F9FB",
    flexGrow: 1,
  },

  /* ✅ BACK BUTTON (MATCHES YOUR OTHER SCREENS) */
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
    fontSize: 24,
    fontWeight: "600",
  },

  subtitle: {
    color: "gray",
    marginBottom: 10,
  },

  card: {
    padding: 15,
    backgroundColor: "#fff",
    marginVertical: 5,
    borderRadius: 10,
  },

  cardName: {
    fontWeight: "600",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#00000060",
  },

  modalContent: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 20,
    borderRadius: 12,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
  },

  deleteBtn: {
    backgroundColor: "red",
    padding: 10,
    marginTop: 10,
    borderRadius: 8,
  },

  deleteBtnText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
  },
});