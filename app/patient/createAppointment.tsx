import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";
import { auth, db } from "../../firebase";

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";

import { useRouter } from "expo-router";

export default function CreateAppointment() {
  const router = useRouter();

  const [doctors, setDoctors] = useState<any[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);

  const [date, setDate] = useState(new Date());
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);

  const userId = auth.currentUser?.uid;

  // ---------------- LOAD DOCTORS ----------------
  useEffect(() => {
    const loadDoctors = async () => {
      const q = query(
        collection(db, "users"),
        where("role", "==", "doctor")
      );

      const snap = await getDocs(q);

      setDoctors(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
      );
    };

    loadDoctors();
  }, []);

  // ---------------- CREATE APPOINTMENT ----------------
  const createAppointment = async () => {
    if (!selectedDoctor) {
      return Alert.alert("Error", "Please select a doctor");
    }

    if (!userId) {
      return Alert.alert("Error", "User not logged in");
    }

    const userSnap = await getDoc(doc(db, "users", userId));
    const userData = userSnap.exists() ? userSnap.data() : null;

    const patientName = userData?.name || "Patient";

    await addDoc(collection(db, "appointments"), {
      patientId: userId,
      patientName,

      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,

      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),

      status: "pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    Alert.alert("Success", "Appointment created!");

    setSelectedDoctor(null);
    setDate(new Date());
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>

      {/* REAL MODERN BACK BUTTON (SAME AS SYMPTOMS) */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Text style={styles.backText}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Book Appointment</Text>

      {/* ---------------- DOCTOR LIST ---------------- */}
      <Text style={styles.sectionTitle}>Select Doctor</Text>

      {doctors.map((doc) => (
        <TouchableOpacity
          key={doc.id}
          style={[
            styles.card,
            selectedDoctor?.id === doc.id && styles.selected,
          ]}
          onPress={() => setSelectedDoctor(doc)}
        >
          <Text style={styles.name}>Dr {doc.name}</Text>
          <Text>{doc.specialization || "General"}</Text>
        </TouchableOpacity>
      ))}

      {/* ---------------- DATE ---------------- */}
      <Text style={styles.sectionTitle}>Select Date</Text>

      <TouchableOpacity onPress={() => setShowDate(true)} style={styles.box}>
        <Text>{date.toLocaleDateString()}</Text>
      </TouchableOpacity>

      {showDate && (
        <DateTimePicker
          value={date}
          mode="date"
          onChange={(e, d) => {
            setShowDate(false);
            if (d) setDate(d);
          }}
        />
      )}

      {/* ---------------- TIME ---------------- */}
      <Text style={styles.sectionTitle}>Select Time</Text>

      <TouchableOpacity onPress={() => setShowTime(true)} style={styles.box}>
        <Text>
          {date.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </TouchableOpacity>

      {showTime && (
        <DateTimePicker
          value={date}
          mode="time"
          onChange={(e, t) => {
            setShowTime(false);
            if (t) setDate(t);
          }}
        />
      )}

      {/* ---------------- BUTTON ---------------- */}
      <TouchableOpacity style={styles.button} onPress={createAppointment}>
        <Text style={styles.buttonText}>Book Appointment</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#F9F9FB",
  },

  /* ✅ EXACT SAME BACK BUTTON STYLE YOU LIKED */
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
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 20,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 15,
    marginBottom: 10,
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },

  selected: {
    borderWidth: 2,
    borderColor: "#4A90E2",
  },

  name: {
    fontSize: 16,
    fontWeight: "700",
  },

  box: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
  },

  button: {
    backgroundColor: "#4A90E2",
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },
});