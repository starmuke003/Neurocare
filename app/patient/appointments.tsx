import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { auth, db } from "../../firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  updateDoc,
  doc,
  deleteDoc,
} from "firebase/firestore";

export default function PatientAppointments() {
  const router = useRouter();

  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const [selectedDateTime, setSelectedDateTime] = useState(new Date());
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

  const userId = auth.currentUser?.uid;

  useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, "appointments"),
      where("patientId", "==", userId)
    );

    const unsub = onSnapshot(q, (snap) => {
      setAppointments(
        snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      );
      setLoading(false);
    });

    return () => unsub();
  }, [userId]);

  const cancelAppointment = async (id: string) => {
    Alert.alert("Cancel", "Are you sure?", [
      { text: "No" },
      {
        text: "Yes",
        style: "destructive",
        onPress: async () => {
          await deleteDoc(doc(db, "appointments", id));
        },
      },
    ]);
  };

  const openReschedule = (item: any) => {
    setSelectedAppointment(item);
    setSelectedDateTime(new Date());
    setShowModal(true);
  };

  const requestReschedule = async () => {
    if (!selectedAppointment) return;

    await updateDoc(doc(db, "appointments", selectedAppointment.id), {
      requestedDate: selectedDateTime.toLocaleDateString(),
      requestedTime: selectedDateTime.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      rescheduleStatus: "pending",
    });

    setShowModal(false);
    setSelectedAppointment(null);
  };

  return (
    <ScrollView style={styles.container}>
      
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

      <Text style={styles.title}>Appointments</Text>

      <TouchableOpacity
        style={styles.createBtn}
        onPress={() => router.push("/patient/createAppointment")}
      >
        <Text style={styles.createText}>+ Create Appointment</Text>
      </TouchableOpacity>

      {loading && <ActivityIndicator size="large" />}

      {appointments.map((a) => (
        <View key={a.id} style={styles.card}>
          <Text style={styles.doctor}>Dr {a.doctorName}</Text>

          <Text>{a.date} • {a.time}</Text>

          <Text>Status: {a.status}</Text>

          {a.rescheduleStatus === "pending" && (
            <Text style={{ color: "orange" }}>
              Waiting for doctor approval
            </Text>
          )}

          {a.rescheduleStatus === "approved" && (
            <Text style={{ color: "green" }}>
              Reschedule approved
            </Text>
          )}

          {a.rescheduleStatus === "rejected" && (
            <Text style={{ color: "red" }}>
              Reschedule rejected
            </Text>
          )}

          <View style={styles.row}>
            <TouchableOpacity onPress={() => openReschedule(a)}>
              <Text style={styles.reschedule}>Reschedule</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => cancelAppointment(a.id)}>
              <Text style={styles.cancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {/* MODAL */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              Request Reschedule
            </Text>

            <TouchableOpacity
              style={styles.btn}
              onPress={() => setShowPicker(true)}
            >
              <Text>Select Date & Time</Text>
            </TouchableOpacity>

            {showPicker && (
              <DateTimePicker
                value={selectedDateTime}
                mode="datetime"
                display="default"
                onChange={(e, d) => {
                  setShowPicker(false);
                  if (d) setSelectedDateTime(d);
                }}
              />
            )}

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={requestReschedule}
            >
              <Text style={{ color: "#fff" }}>Send Request</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Text style={{ marginTop: 10 }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 60, backgroundColor: "#f5f6fa" },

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
    color: "#4A90E2",
    fontSize: 16,
    fontWeight: "600",
  },

  title: { fontSize: 24, fontWeight: "800" },

  createBtn: {
    backgroundColor: "#4A90E2",
    padding: 15,
    borderRadius: 14,
    marginTop: 15,
    alignItems: "center",
  },
  createText: { color: "#fff", fontWeight: "700" },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginTop: 12,
  },

  doctor: { fontSize: 16, fontWeight: "700" },

  row: {
    flexDirection: "row",
    marginTop: 10,
    gap: 20,
  },

  cancel: { color: "red", fontWeight: "700" },
  reschedule: { color: "#4A90E2", fontWeight: "700" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "#00000066",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "90%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
  },

  btn: {
    padding: 12,
    backgroundColor: "#eee",
    borderRadius: 10,
    marginTop: 10,
  },

  saveBtn: {
    backgroundColor: "#4A90E2",
    padding: 12,
    borderRadius: 10,
    marginTop: 15,
    alignItems: "center",
  },
});