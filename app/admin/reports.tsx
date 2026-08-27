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
  maritalStatus: string;
};

export default function AdminReports() {
  const router = useRouter();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      const [pSnap, dSnap] = await Promise.all([
        getDocs(collection(db, "patients")),
        getDocs(collection(db, "doctors")),
      ]);

      setPatients(pSnap.docs.map((d) => d.data() as Patient));
      setDoctors(dSnap.docs.map((d) => d.data()));
      setLoading(false);
    };

    fetchAll();
  }, []);

  if (loading)
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );

  const total = patients.length || 1;

  const highBP = patients.filter(
    (p) => parseFloat(p.bloodPressure) >= 140
  ).length;

  const normalBP = total - highBP;

  const underweight = patients.filter(
    (p) => parseFloat(p.bmi) < 18.5
  ).length;

  const normalBMI = patients.filter(
    (p) => parseFloat(p.bmi) >= 18.5 && parseFloat(p.bmi) < 25
  ).length;

  const overweight = patients.filter(
    (p) => parseFloat(p.bmi) >= 25 && parseFloat(p.bmi) < 30
  ).length;

  const obese = patients.filter(
    (p) => parseFloat(p.bmi) >= 30
  ).length;

  const age1 = patients.filter((p) => parseFloat(p.age) < 30).length;
  const age2 = patients.filter(
    (p) => parseFloat(p.age) >= 30 && parseFloat(p.age) < 50
  ).length;
  const age3 = patients.filter(
    (p) => parseFloat(p.age) >= 50 && parseFloat(p.age) < 70
  ).length;
  const age4 = patients.filter((p) => parseFloat(p.age) >= 70).length;

  const urban = patients.filter((p) => p.residence === "Urban").length;
  const rural = patients.filter((p) => p.residence === "Rural").length;

  const smokingMap: Record<string, number> = {};
  patients.forEach((p) => {
    const s = p.smoking || "unknown";
    smokingMap[s] = (smokingMap[s] || 0) + 1;
  });

  const highGlucose = patients.filter(
    (p) => parseFloat(p.glucose) > 140
  ).length;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Back button */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backButton} 
      >
        <Text style={styles.backText}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>System Reports</Text>
      <Text style={styles.subtitle}>
        Based on {patients.length} patients · {doctors.length} doctors
      </Text>

      <Text style={styles.sectionTitle}>Overview</Text>

      <View style={styles.summaryRow}>
        <SummaryCard
          label="Total Patients"
          value={patients.length}
          color="#007AFF"
        />
        <SummaryCard
          label="Total Doctors"
          value={doctors.length}
          color="#34C759"
        />
      </View>

      <View style={styles.summaryRow}>
        <SummaryCard label="High BP" value={highBP} color="#FF3B30" />
        <SummaryCard
          label="High Glucose"
          value={highGlucose}
          color="#FF9500"
        />
      </View>

      <View style={styles.summaryRow}>
        <SummaryCard label="Obese" value={obese} color="#FF3B30" />
        <SummaryCard
          label="Smokers"
          value={smokingMap["smokes"] || 0}
          color="#FF9500"
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Blood Pressure</Text>
        <BarChart
          bars={[
            {
              label: "High BP (≥140)",
              value: highBP,
              total,
              color: "#FF3B30",
            },
            {
              label: "Normal",
              value: normalBP,
              total,
              color: "#34C759",
            },
          ]}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>BMI Distribution</Text>
        <BarChart
          bars={[
            {
              label: "Underweight",
              value: underweight,
              total,
              color: "#007AFF",
            },
            {
              label: "Normal",
              value: normalBMI,
              total,
              color: "#34C759",
            },
            {
              label: "Overweight",
              value: overweight,
              total,
              color: "#FF9500",
            },
            {
              label: "Obese",
              value: obese,
              total,
              color: "#FF3B30",
            },
          ]}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Age Groups</Text>
        <BarChart
          bars={[
            { label: "Under 30", value: age1, total, color: "#34C759" },
            { label: "30–49", value: age2, total, color: "#007AFF" },
            { label: "50–69", value: age3, total, color: "#FF9500" },
            { label: "70+", value: age4, total, color: "#FF3B30" },
          ]}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Residence Type</Text>
        <BarChart
          bars={[
            { label: "Urban", value: urban, total, color: "#007AFF" },
            { label: "Rural", value: rural, total, color: "#34C759" },
          ]}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Smoking Status</Text>
        <BarChart
          bars={Object.entries(smokingMap).map(([label, value]) => ({
            label:
              label.charAt(0).toUpperCase() + label.slice(1),
            value,
            total,
            color:
              label === "smokes"
                ? "#FF3B30"
                : label === "formerly"
                ? "#FF9500"
                : "#34C759",
          }))}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Glucose Levels</Text>
        <BarChart
          bars={[
            {
              label: "High (>140 mg/dL)",
              value: highGlucose,
              total,
              color: "#FF3B30",
            },
            {
              label: "Normal",
              value: total - highGlucose,
              total,
              color: "#34C759",
            },
          ]}
        />
      </View>
    </ScrollView>
  );
}

/* Components */
function BarChart({ bars }: any) {
  return (
    <View style={{ gap: 10, marginTop: 10 }}>
      {bars.map((bar: any) => (
        <View key={bar.label}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 4,
            }}
          >
            <Text style={{ fontSize: 13, color: "#3C3C43" }}>
              {bar.label}
            </Text>
            <Text style={{ fontSize: 13, color: "#8E8E93" }}>
              {bar.value} (
              {Math.round((bar.value / bar.total) * 100)}%)
            </Text>
          </View>

          <View
            style={{
              height: 12,
              backgroundColor: "#F2F2F7",
              borderRadius: 6,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                height: 12,
                width: `${Math.round(
                  (bar.value / bar.total) * 100
                )}%`,
                backgroundColor: bar.color,
                borderRadius: 6,
              }}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

function SummaryCard({ label, value, color }: any) {
  return (
    <View style={[summaryStyles.card, { borderLeftColor: color }]}>
      <Text style={[summaryStyles.value, { color }]}>{value}</Text>
      <Text style={summaryStyles.label}>{label}</Text>
    </View>
  );
}

/* Styles */
const summaryStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    gap: 4,
  },
  value: { fontSize: 28, fontWeight: "700" },
  label: { fontSize: 13, color: "#8E8E93" },
});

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

  title: { fontSize: 26, fontWeight: "600" },
  subtitle: { color: "#8E8E93", marginBottom: 5 },
  sectionTitle: { fontSize: 18, fontWeight: "600", marginTop: 5 },

  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
  },

  summaryRow: {
    flexDirection: "row",
    gap: 12,
  },
});