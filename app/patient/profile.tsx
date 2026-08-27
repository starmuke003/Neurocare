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

import DateTimePicker from "@react-native-community/datetimepicker";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { useRouter } from "expo-router";

const OPTIONS = {
  gender: ["Male", "Female"],
  ever_married: ["Yes", "No"],
  residence_type: ["Urban", "Rural"],
  work_type: ["Private", "Self-employed", "Govt_job", "children", "Never_worked"],
  smoking_status: ["never smoked", "formerly smoked", "smokes", "Unknown"],
};

export default function Profile() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [nameLocked, setNameLocked] = useState(false);

  const [gender, setGender] = useState("Male");
  const [everMarried, setEverMarried] = useState("No");
  const [residence, setResidence] = useState("Urban");
  const [workType, setWorkType] = useState("Private");
  const [smoking, setSmoking] = useState("never smoked");

  const [dob, setDob] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [age, setAge] = useState(0);

  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");

  const calculateAge = (birth: Date) => {
    const today = new Date();
    let a = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) a--;
    return a;
  };

  const getMaxDOB = () =>
    new Date(
      new Date().getFullYear() - 18,
      new Date().getMonth(),
      new Date().getDate()
    );

  const formatDate = (date: Date) =>
    `${String(date.getDate()).padStart(2, "0")}/${String(
      date.getMonth() + 1
    ).padStart(2, "0")}/${date.getFullYear()}`;

  useEffect(() => {
    const load = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        setName(user.displayName || "");

        const snap = await getDoc(doc(db, "users", user.uid));

        if (snap.exists()) {
          const d = snap.data();

          setName(d.name || user.displayName || "");
          setNameLocked(true);

          setGender(d.gender || "Male");
          setEverMarried(d.ever_married || "No");
          setResidence(d.residence_type || "Urban");
          setWorkType(d.work_type || "Private");
          setSmoking(d.smoking_status || "never smoked");

          setHeight(d.height ? String(d.height) : "");
          setWeight(d.weight ? String(d.weight) : "");

          if (d.dob) {
            const date = new Date(d.dob);
            setDob(date);
            setAge(calculateAge(date));
          }
        }
      } catch (e: any) {
        Alert.alert("Error", e.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const bmi =
    height && weight
      ? Number(weight) / Math.pow(Number(height) / 100, 2)
      : 0;

  const save = async () => {
    const user = auth.currentUser;
    if (!user) return;

    if (!name.trim()) {
      Alert.alert("Missing Name", "Enter full name");
      return;
    }

    if (age < 18) {
      Alert.alert("Not Allowed", "Must be 18+");
      return;
    }

    setSaving(true);

    try {
      await setDoc(
        doc(db, "users", user.uid),
        {
          name,
          gender,
          ever_married: everMarried,
          residence_type: residence,
          work_type: workType,
          smoking_status: smoking,
          dob: dob.toISOString(),
          age,

          height: height ? Number(height) : 0,
          weight: weight ? Number(weight) : 0,
          bmi: bmi || 0,

          role: "patient",
          updatedAt: new Date().toISOString(),

          lastPrediction: null,
        },
        { merge: true }
      );

      setNameLocked(true);

      Alert.alert("Success", "Profile saved");
      router.push("/patient/dashboard");
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>

      {/* ✅ BACK BUTTON */}
      <TouchableOpacity
        onPress={() => router.push("/patient/dashboard")}
        style={styles.backButton}
      >
        <Text style={styles.backText}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Profile</Text>

      <TextInput
        style={[styles.input, nameLocked && styles.locked]}
        value={name}
        editable={!nameLocked}
        onChangeText={setName}
      />

      <Text style={styles.label}>Gender</Text>
      <Row options={OPTIONS.gender} value={gender} setValue={setGender} />

      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        style={styles.dateBox}
      >
        <Text>Date: {formatDate(dob)}</Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={dob}
          mode="date"
          maximumDate={getMaxDOB()}
          onChange={(_, d) => {
            setShowPicker(false);
            if (!d) return;
            setDob(d);
            setAge(calculateAge(d));
          }}
        />
      )}

      <Text>Age: {age}</Text>

      <Text style={styles.label}>Ever Married</Text>
      <Row options={OPTIONS.ever_married} value={everMarried} setValue={setEverMarried} />

      <Text style={styles.label}>Residence Type</Text>
      <Row options={OPTIONS.residence_type} value={residence} setValue={setResidence} />

      <Text style={styles.label}>Work Type</Text>
      <Row options={OPTIONS.work_type} value={workType} setValue={setWorkType} />

      <Text style={styles.label}>Smoking Status</Text>
      <Row options={OPTIONS.smoking_status} value={smoking} setValue={setSmoking} />

      <Text style={styles.label}>Height (cm)</Text>
      <TextInput
        style={styles.input}
        value={height}
        onChangeText={setHeight}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Weight (kg)</Text>
      <TextInput
        style={styles.input}
        value={weight}
        onChangeText={setWeight}
        keyboardType="numeric"
      />

      <View style={styles.bmiBox}>
        <Text>BMI: {bmi ? bmi.toFixed(1) : "0.0"}</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={save}>
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Save</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

/* ---------------- ROW ---------------- */
function Row({ options, value, setValue }: any) {
  return (
    <View style={styles.row}>
      {options.map((o: string) => (
        <TouchableOpacity
          key={o}
          onPress={() => setValue(o)}
          style={[styles.option, value === o && styles.active]}
        >
          <Text style={value === o ? styles.activeText : styles.text}>
            {o}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 60,
    gap: 12,
    backgroundColor: "#F9F9FB",
  },

  center: { flex: 1, justifyContent: "center", alignItems: "center" },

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
    fontWeight: "600",
    fontSize: 16,
  },

  title: { fontSize: 28, fontWeight: "600" },
  label: { fontWeight: "600", marginTop: 8 },
  input: { backgroundColor: "#fff", padding: 14, borderRadius: 12 },
  locked: { backgroundColor: "#E5E5EA" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  option: { padding: 10, borderRadius: 20, backgroundColor: "#fff" },
  active: { backgroundColor: "#007AFF" },
  text: { color: "#333" },
  activeText: { color: "#fff" },
  dateBox: { backgroundColor: "#fff", padding: 14, borderRadius: 12 },
  bmiBox: { backgroundColor: "#EAF2FF", padding: 12, borderRadius: 12 },
  button: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "600" },
});