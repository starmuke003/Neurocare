import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";

import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";

type Patient = {
  name?: string;
  age?: number;
  bmi?: string;
  glucose?: string;
  bloodPressure?: string;
  prediction?: string;
  gender?: string;
  smoking_status?: string;
};

export default function PatientDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!id) return;

      const ref = doc(db, "patients", String(id));
      const snap = await getDoc(ref);

      if (snap.exists()) {
        setPatient(snap.data() as Patient);
      }

      setLoading(false);
    };

    fetch();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!patient) {
    return (
      <View style={styles.centered}>
        <Text>Patient not found</Text>
      </View>
    );
  }

  const highRisk = patient.prediction === "High Risk";

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{patient.name || "Unknown Patient"}</Text>

      {/* RISK BADGE */}
      <View
        style={[
          styles.badge,
          { backgroundColor: highRisk ? "#FF3B30" : "#34C759" },
        ]}
      >
        <Text style={styles.badgeText}>
          {patient.prediction || "Unknown"}
        </Text>
      </View>

      {/* INFO CARDS */}
      <View style={styles.card}>
        <Text style={styles.label}>Age</Text>
        <Text style={styles.value}>{patient.age ?? "N/A"}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Gender</Text>
        <Text style={styles.value}>{patient.gender || "N/A"}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Smoking Status</Text>
        <Text style={styles.value}>
          {patient.smoking_status || "N/A"}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>BMI</Text>
        <Text style={styles.value}>{patient.bmi || "N/A"}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Glucose</Text>
        <Text style={styles.value}>{patient.glucose || "N/A"}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Blood Pressure</Text>
        <Text style={styles.value}>{patient.bloodPressure || "N/A"}</Text>
      </View>

      {/* FUTURE CHART AREA */}
      <View style={styles.chartBox}>
        <Text style={styles.chartTitle}>📊 Patient Chart</Text>
        <Text style={styles.chartText}>
          (Next step: glucose, BMI, BP trends over time)
        </Text>
      </View>
    </ScrollView>
  );
}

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
    gap: 12,
  },

  back: {
    color: "#007AFF",
    fontSize: 16,
    marginBottom: 10,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
  },

  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  badgeText: {
    color: "#fff",
    fontWeight: "700",
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
  },

  label: {
    color: "#888",
    fontSize: 13,
  },

  value: {
    fontSize: 16,
    fontWeight: "600",
  },

  chartBox: {
    marginTop: 10,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },

  chartTitle: {
    fontSize: 16,
    fontWeight: "700",
  },

  chartText: {
    marginTop: 8,
    color: "#888",
    textAlign: "center",
  },
});