import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  Pressable,
} from "react-native";

import { useRouter } from "expo-router";

import {
  doc,
  getDoc,
  addDoc,
  collection,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "../../firebase";

export default function Predict() {
  const router = useRouter();

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [screenLoading, setScreenLoading] = useState(true);
  const [result, setResult] = useState<any>(null);

  const [glucose, setGlucose] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");

  const [conditions, setConditions] = useState({
    hypertension: false,
    heartDisease: false,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          Alert.alert("Error", "No user logged in");
          setScreenLoading(false);
          return;
        }

        const snap = await getDoc(doc(db, "users", user.uid));

        if (snap.exists()) {
          const d = snap.data();
          setProfile(d);

          setHeight(d.height ? String(d.height) : "");
          setWeight(d.weight ? String(d.weight) : "");
        }
      } catch (e: any) {
        Alert.alert("Error", e.message);
      } finally {
        setScreenLoading(false);
      }
    };

    load();
  }, []);

  const bmi =
    height && weight
      ? Number(weight) / Math.pow(Number(height) / 100, 2)
      : 0;

  const predict = async () => {
    try {
      if (!profile) {
        Alert.alert("Error", "Profile not loaded");
        return;
      }

      if (!height || !weight || !glucose) {
        Alert.alert("Missing Fields", "Fill all required inputs");
        return;
      }

      setLoading(true);

      const response = await fetch(
        "https://scaling-passage-porridge.ngrok-free.dev/predict",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            age: profile.age,
            gender: profile.gender,
            ever_married: profile.ever_married,
            work_type: profile.work_type,
            Residence_type: profile.residence_type,
            smoking_status: profile.smoking_status,

            avg_glucose_level: Number(glucose),
            bmi: Number(bmi),

            hypertension: conditions.hypertension ? 1 : 0,
            heart_disease: conditions.heartDisease ? 1 : 0,
          }),
        }
      );

      const text = await response.text();
      const data = JSON.parse(text);

      if (!response.ok) throw new Error(data.error || "Prediction failed");

      setResult(data);

      const user = auth.currentUser;

      if (user) {
        await updateDoc(doc(db, "users", user.uid), {
          lastPrediction: {
            bmi,
            glucose: Number(glucose),
            hypertension: conditions.hypertension,
            heart_disease: conditions.heartDisease,
            probability: data.probability,
            risk_level: data.risk_level,
            updatedAt: serverTimestamp(),
          },
        });

        await addDoc(collection(db, "users", user.uid, "predictions"), {
          bmi,
          glucose: Number(glucose),
          hypertension: conditions.hypertension,
          heart_disease: conditions.heartDisease,
          probability: data.probability,
          risk_level: data.risk_level,
          createdAt: serverTimestamp(),
        });
      }
    } catch (e: any) {
      Alert.alert("Prediction Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  if (screenLoading) {
    return (
      <View style={styles.center}>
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

      <Text style={styles.title}>Stroke Risk Predictor</Text>

      {/* BMI CARD */}
      <View style={styles.bmiCard}>
        <Text style={styles.bmiLabel}>Your BMI</Text>
        <Text style={styles.bmiValue}>
          {bmi ? bmi.toFixed(1) : "--"}
        </Text>
      </View>

      <TextInput
        placeholder="Glucose Level"
        keyboardType="numeric"
        style={styles.input}
        value={glucose}
        onChangeText={setGlucose}
      />

      {/* TOGGLES */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Health Conditions</Text>

        <View style={styles.row}>
          <TouchableOpacity
            style={[
              styles.toggleBtn,
              conditions.hypertension && styles.toggleActive,
            ]}
            onPress={() =>
              setConditions((p) => ({
                ...p,
                hypertension: !p.hypertension,
              }))
            }
          >
            <Text
              style={[
                styles.toggleText,
                conditions.hypertension && styles.toggleTextActive,
              ]}
            >
              Hypertension
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.toggleBtn,
              conditions.heartDisease && styles.toggleActive,
            ]}
            onPress={() =>
              setConditions((p) => ({
                ...p,
                heartDisease: !p.heartDisease,
              }))
            }
          >
            <Text
              style={[
                styles.toggleText,
                conditions.heartDisease && styles.toggleTextActive,
              ]}
            >
              Heart Disease
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* BUTTON */}
      <TouchableOpacity style={styles.button} onPress={predict}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Predict</Text>
        )}
      </TouchableOpacity>

      {/* RESULT */}
      {result && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Risk Level</Text>

          <Text style={styles.riskText}>
            {result.risk_level}
          </Text>

          <View style={styles.gaugeBackground}>
            <View
              style={[
                styles.gaugeFill,
                {
                  width: `${Math.min(result.probability * 100, 100)}%`,
                  backgroundColor:
                    result.probability < 0.3
                      ? "#2ecc71"
                      : result.probability < 0.7
                      ? "#f1c40f"
                      : "#e74c3c",
                },
              ]}
            />
          </View>

          <Text style={styles.percentText}>
            {(result.probability * 100).toFixed(1)}%
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 60, gap: 12 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  title: { fontSize: 26, fontWeight: "700" },

  input: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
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

  // BMI
  bmiCard: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
    elevation: 3,
  },
  bmiLabel: { fontSize: 14, color: "#666" },
  bmiValue: {
    fontSize: 28,
    fontWeight: "700",
    color: "#007AFF",
    marginTop: 4,
  },

  // TOGGLES
  section: { marginTop: 10 },
  sectionTitle: { fontSize: 16, fontWeight: "600", marginBottom: 8 },

  row: { flexDirection: "row", gap: 10 },

  toggleBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#fff",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  toggleActive: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  toggleText: { color: "#333", fontWeight: "500" },
  toggleTextActive: { color: "#fff" },

  // BUTTON
  button: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
  },

  // RESULT
  resultCard: {
    marginTop: 20,
    padding: 18,
    backgroundColor: "#fff",
    borderRadius: 16,
    elevation: 3,
  },
  resultTitle: { fontSize: 16, fontWeight: "600" },
  riskText: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginVertical: 10,
  },

  // GAUGE
  gaugeBackground: {
    height: 14,
    width: "100%",
    backgroundColor: "#eee",
    borderRadius: 10,
    overflow: "hidden",
  },
  gaugeFill: {
    height: "100%",
    borderRadius: 10,
  },
  percentText: {
    textAlign: "center",
    marginTop: 10,
    fontWeight: "600",
  },
});