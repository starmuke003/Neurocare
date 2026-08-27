import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { useRouter } from "expo-router";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase";

type Patient = {
  bloodPressure: string;
  bmi: string;
  glucose: string;
  smoking: string;
  age: string;
  residence: string;
  prediction: string;
};

export default function DoctorPatientReports() {
  const router = useRouter();

  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const snapshot = await getDocs(collection(db, "patients"));
        const data = snapshot.docs.map((doc) => doc.data() as Patient);
        setPatients(data);
      } catch (error) {
        console.log("ERROR:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const safe = (v: any) => {
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  const total = patients.length || 1;

  const highBP = patients.filter((p) => safe(p.bloodPressure) >= 140).length;
  const obese = patients.filter((p) => safe(p.bmi) >= 30).length;
  const smokers = patients.filter((p) => p.smoking === "smokes").length;
  const highRisk = patients.filter((p) => p.prediction === "High Risk").length;

  const lowRisk = total - highRisk;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* IDENTICAL BACK BUTTON (ADMIN STYLE) */}
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Text style={styles.backText}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Doctor Reports</Text>
      <Text style={styles.subtitle}>
        Based on {patients.length} patients
      </Text>

      <Text style={styles.sectionTitle}>Overview</Text>

      <View style={styles.summaryRow}>
        <SummaryCard label="Patients" value={patients.length} color="#007AFF" />
        <SummaryCard label="High Risk" value={highRisk} color="#FF3B30" />
      </View>

      <View style={styles.summaryRow}>
        <SummaryCard label="High BP" value={highBP} color="#FF9500" />
        <SummaryCard label="Obese" value={obese} color="#AF52DE" />
      </View>

      <View style={styles.summaryRow}>
        <SummaryCard label="Smokers" value={smokers} color="#34C759" />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Risk Breakdown</Text>

        <Bar label="High Risk" value={highRisk} total={total} color="#FF3B30" />
        <Bar label="Low Risk" value={lowRisk} total={total} color="#34C759" />
      </View>
    </ScrollView>
  );
}

/* ---------------- COMPONENTS ---------------- */

function SummaryCard({ label, value, color }: any) {
  return (
    <View style={[summaryStyles.card, { borderLeftColor: color }]}>
      <Text style={[summaryStyles.value, { color }]}>{value}</Text>
      <Text style={summaryStyles.label}>{label}</Text>
    </View>
  );
}

function Bar({ label, value, total, color }: any) {
  const percent = total ? (value / total) * 100 : 0;

  return (
    <View style={{ marginTop: 12 }}>
      <View style={styles.barHeader}>
        <Text>{label}</Text>
        <Text>
          {value} ({Math.round(percent)}%)
        </Text>
      </View>

      <View style={styles.barBg}>
        <View
          style={{
            width: `${percent}%`,
            height: 10,
            backgroundColor: color,
            borderRadius: 5,
          }}
        />
      </View>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F9F9FB",
    padding: 20,
    paddingTop: 60,
    gap: 15,
  },

  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  /* IDENTICAL ADMIN BACK BUTTON */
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
    marginBottom: 5,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 5,
  },

  summaryRow: {
    flexDirection: "row",
    gap: 12,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 20,
    elevation: 3,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },

  barHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  barBg: {
    height: 10,
    backgroundColor: "#EEE",
    borderRadius: 5,
    marginTop: 5,
    overflow: "hidden",
  },
});

/* SUMMARY CARD STYLES */
const summaryStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 4,
    elevation: 3,
  },

  value: {
    fontSize: 28,
    fontWeight: "700",
  },

  label: {
    fontSize: 13,
    color: "#8E8E93",
  },
});