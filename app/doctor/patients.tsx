import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Pressable,
} from "react-native";

import { useRouter } from "expo-router";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../../firebase";

type Patient = {
  id: string;
  name?: string;
  age?: number;
  bmi?: string;
  glucose?: string;
  bloodPressure?: string;
  prediction?: string;
  gender?: string;
  smoking_status?: string;
};

export default function Patients() {
  const router = useRouter();

  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const q = query(
      collection(db, "patients"),
      where("role", "==", "patient")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const data: Patient[] = snapshot.docs.map((doc) => {
        const d = doc.data();
        return {
          id: doc.id,
          name: d.name ?? "",
          age: d.age ?? null,
          bmi: d.bmi ?? "",
          glucose: d.glucose ?? "",
          bloodPressure: d.bloodPressure ?? "",
          prediction: d.prediction ?? "Unknown",
          gender: d.gender ?? "",
          smoking_status: d.smoking_status ?? "",
        };
      });

      setPatients(data);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      
      {/* BACK BUTTON */}
      <Pressable
        onPress={() => router.back()}
        style={({ pressed }) => [
          styles.backButton,
          pressed && { transform: [{ scale: 0.96 }], opacity: 0.85 },
        ]}
      >
        <Text style={styles.backText}>‹ Back</Text>
      </Pressable>

      <Text style={styles.title}>Patients</Text>

      <TextInput
        placeholder="Search patients..."
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      {patients
        .filter((p) =>
          (p.name || "").toLowerCase().includes(search.toLowerCase())
        )
        .map((patient) => (
          <TouchableOpacity
            key={patient.id}
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: "/doctor/patientDetails",
                params: { id: patient.id },
              })
            }
          >
            <Text style={styles.name}>{patient.name || "Unknown"}</Text>

            <Text style={styles.info}>Age: {patient.age ?? "N/A"}</Text>
            <Text style={styles.info}>Gender: {patient.gender || "N/A"}</Text>
            <Text style={styles.info}>
              Smoking: {patient.smoking_status || "N/A"}
            </Text>

            <View
              style={[
                styles.badge,
                {
                  backgroundColor:
                    patient.prediction === "High Risk"
                      ? "#FF3B30"
                      : "#34C759",
                },
              ]}
            >
              <Text style={styles.badgeText}>
                {patient.prediction || "Unknown"}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F9F9FB",
  },

  container: {
    flexGrow: 1,
    backgroundColor: "#F9F9FB",
    padding: 20,
    paddingTop: 60,
    gap: 15,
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
    fontSize: 28,
    fontWeight: "600",
  },

  search: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    gap: 5,
  },

  name: {
    fontSize: 18,
    fontWeight: "600",
  },

  info: {
    color: "#3C3C43",
  },

  badge: {
    marginTop: 10,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  badgeText: {
    color: "#fff",
    fontWeight: "600",
  },
});