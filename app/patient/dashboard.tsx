import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

import { useRouter } from "expo-router";
import { auth, db } from "../../firebase";
import { useEffect, useState, useCallback } from "react";
import { collection, onSnapshot, getDocs } from "firebase/firestore";
import { useFocusEffect } from "@react-navigation/native";

import {
  MaterialIcons,
  Ionicons,
  Feather,
} from "@expo/vector-icons";

export default function PatientDashboard() {
  const router = useRouter();
  const [hasUnread, setHasUnread] = useState(false);

  const checkUnread = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    const snapshot = await getDocs(collection(db, "announcements"));

    const readSnap = await getDocs(
      collection(db, "users", userId, "readAnnouncements")
    );

    const readIds = new Set(readSnap.docs.map((d) => d.id));

    const unreadExists = snapshot.docs.some((doc) => {
      const data = doc.data();
      const allowed =
        data.target === "all" || data.target === "patients";

      return allowed && !readIds.has(doc.id);
    });

    setHasUnread(unreadExists);
  };

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "announcements"), () => {
      checkUnread();
    });

    checkUnread();
    return unsub;
  }, []);

  useFocusEffect(
    useCallback(() => {
      checkUnread();
    }, [])
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>NeuroCare</Text>
        <Text style={styles.subtitle}>My Dashboard</Text>
      </View>

      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Welcome Patient</Text>
        <Text style={styles.heroText}>
          Track your health, symptoms and stroke risk in one place.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/patient/predict")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#E8F1FF" }]}>
          <MaterialIcons name="analytics" size={28} color="#007AFF" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Stroke Risk Prediction</Text>
          <Text style={styles.cardDesc}>
            Check your stroke risk level
          </Text>
        </View>

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/patient/symptoms")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#EAFBF0" }]}>
          <Ionicons name="fitness" size={24} color="#34C759" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Check Symptoms</Text>
          <Text style={styles.cardDesc}>
            Evaluate your health symptoms
          </Text>
        </View>

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/patient/announcements")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#F4ECFF" }]}>
          <Ionicons name="megaphone" size={24} color="#AF52DE" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Announcements</Text>
          <Text style={styles.cardDesc}>
            Hospital updates & alerts
          </Text>
        </View>

        {hasUnread && <View style={styles.redDot} />}

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/patient/appointments")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#FFF4E5" }]}>
          <Ionicons name="calendar" size={24} color="#FF9500" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>My Appointments</Text>
          <Text style={styles.cardDesc}>
            View and manage bookings
          </Text>
        </View>

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/patient/profile")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#E8F1FF" }]}>
          <Ionicons name="person" size={24} color="#007AFF" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>My Profile</Text>
          <Text style={styles.cardDesc}>
            View and update your details
          </Text>
        </View>

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={() => {
          auth.signOut();
          router.replace("/");
        }}
      >
        <Ionicons name="log-out-outline" size={22} color="#fff" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F5F7FB",
    padding: 20,
    paddingTop: 60,
  },

  header: {
    marginBottom: 20,
  },

  logo: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#007AFF",
  },

  subtitle: {
    color: "#8E8E93",
    marginTop: 4,
  },

  heroCard: {
    backgroundColor: "#007AFF",
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
  },

  heroTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },

  heroText: {
    color: "#EAF4FF",
    marginTop: 8,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
    marginBottom: 15,
    elevation: 3,
  },

  iconBox: {
    width: 55,
    height: 55,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },

  cardContent: {
    flex: 1,
    marginLeft: 15,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
  },

  cardDesc: {
    color: "#8E8E93",
    marginTop: 4,
    fontSize: 13,
  },

  redDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#FF3B30",
    marginRight: 10,
  },

  logoutButton: {
    backgroundColor: "#FF3B30",
    height: 55,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginTop: 10,
    marginBottom: 30,
  },

  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
});