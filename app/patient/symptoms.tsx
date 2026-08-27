import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";

const SYMPTOMS = [
  { id: "face_drooping", label: "Face Drooping", weight: 3 },
  { id: "arm_weakness", label: "Arm Weakness", weight: 3 },
  { id: "speech_difficulty", label: "Speech Difficulty", weight: 3 },
  { id: "sudden_headache", label: "Sudden Severe Headache", weight: 2 },
  { id: "vision_trouble", label: "Trouble Seeing", weight: 2 },
  { id: "dizziness", label: "Dizziness / Loss of Balance", weight: 2 },
  { id: "confusion", label: "Sudden Confusion", weight: 2 },
  { id: "numbness", label: "Numbness in Face/Arm/Leg", weight: 1 },
  { id: "trouble_walking", label: "Trouble Walking", weight: 1 },
];

export default function Symptoms() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState<null | { level: string; score: number }>(null);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleCheck = () => {
    const score = SYMPTOMS.filter((s) => selected.includes(s.id)).reduce(
      (acc, s) => acc + s.weight,
      0
    );
    const level = score >= 6 ? "High" : score >= 3 ? "Moderate" : "Low";
    setResult({ level, score });
  };

  const isHigh = result?.level === "High";
  const isModerate = result?.level === "Moderate";

  return (
    <ScrollView contentContainerStyle={styles.container}>

      {/* ✅ CLEAN BACK BUTTON */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Text style={styles.backText}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Symptom Checker</Text>
      <Text style={styles.subtitle}>
        Select all symptoms you are currently experiencing
      </Text>

      {SYMPTOMS.map((symptom) => (
        <TouchableOpacity
          key={symptom.id}
          style={[
            styles.symptomCard,
            selected.includes(symptom.id) && styles.symptomSelected,
          ]}
          onPress={() => toggle(symptom.id)}
        >
          <Text
            style={[
              styles.symptomText,
              selected.includes(symptom.id) && styles.symptomTextSelected,
            ]}
          >
            {selected.includes(symptom.id) ? "✓ " : ""}
            {symptom.label}
          </Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={styles.button}
        onPress={handleCheck}
        disabled={selected.length === 0}
      >
        <Text style={styles.buttonText}>Check Symptoms</Text>
      </TouchableOpacity>

      {result && (
        <View
          style={[
            styles.resultCard,
            isHigh
              ? styles.highRisk
              : isModerate
              ? styles.moderateRisk
              : styles.lowRisk,
          ]}
        >
          <Text style={styles.resultLabel}>Stroke Risk from Symptoms</Text>
          <Text style={styles.resultLevel}>{result.level} Risk</Text>
          <Text style={styles.resultDesc}>
            {isHigh
              ? "Your symptoms strongly suggest a possible stroke. Seek emergency help immediately."
              : isModerate
              ? "Your symptoms may be stroke-related. Please consult a doctor urgently."
              : "Your symptoms are low risk but monitor carefully."}
          </Text>

          {(isHigh || isModerate) && (
            <TouchableOpacity
              style={styles.emergencyBtn}
              onPress={() =>
                Alert.alert(
                  "🚨 Emergency Services",
                  "Calling 911...\n\nThis is a simulation of an emergency call.",
                  [{ text: "OK" }]
                )
              }
            >
              <Text style={styles.emergencyText}>🚨 Call Emergency</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F9F9FB",
    alignItems: "center",
    padding: 20,
    paddingTop: 60,
    gap: 12,
  },

  /* ✅ BACK BUTTON (NEW CLEAN STYLE) */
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

  title: { fontSize: 26, fontWeight: "600", textAlign: "center" },
  subtitle: { color: "#8E8E93", textAlign: "center", marginBottom: 5 },

  symptomCard: {
    width: "100%",
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },

  symptomSelected: {
    backgroundColor: "#007AFF15",
    borderColor: "#007AFF",
  },

  symptomText: { fontSize: 15, color: "#3C3C43" },
  symptomTextSelected: { color: "#007AFF", fontWeight: "500" },

  button: {
    width: "100%",
    padding: 16,
    backgroundColor: "#007AFF",
    borderRadius: 14,
    alignItems: "center",
    marginTop: 5,
  },
  buttonText: { fontSize: 16, fontWeight: "500", color: "#fff" },

  resultCard: {
    width: "100%",
    padding: 20,
    borderRadius: 14,
    alignItems: "center",
    gap: 8,
    marginTop: 5,
  },

  highRisk: {
    backgroundColor: "#FF3B3015",
    borderWidth: 1,
    borderColor: "#FF3B30",
  },
  moderateRisk: {
    backgroundColor: "#FF950015",
    borderWidth: 1,
    borderColor: "#FF9500",
  },
  lowRisk: {
    backgroundColor: "#34C75915",
    borderWidth: 1,
    borderColor: "#34C759",
  },

  resultLabel: { fontSize: 13, color: "#8E8E93" },
  resultLevel: { fontSize: 28, fontWeight: "700" },
  resultDesc: { fontSize: 14, color: "#3C3C43", textAlign: "center" },

  emergencyBtn: {
    marginTop: 10,
    backgroundColor: "#FF3B30",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 14,
  },
  emergencyText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});