import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import { auth, db } from "../../firebase";
import { useEffect, useState, useCallback } from "react";
import { collection, getDocs, onSnapshot } from "firebase/firestore";
import { useFocusEffect } from "@react-navigation/native";

import {
  MaterialIcons,
  FontAwesome5,
  Ionicons,
  Feather,
} from "@expo/vector-icons";

export default function DoctorDashboard() {
  const router = useRouter();

  const [hasUnread, setHasUnread] = useState(false);
  const [highRiskCount, setHighRiskCount] = useState(0);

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
      return (
        (data.target === "all" || data.target === "doctors") &&
        !readIds.has(doc.id)
      );
    });

    setHasUnread(unreadExists);
  };

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "patients"), (snap) => {
      const count = snap.docs.filter(
        (d) => d.data().prediction === "High Risk"
      ).length;

      setHighRiskCount(count);
    });

    return unsub;
  }, []);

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

  const logout = async () => {
    await signOut(auth);
    router.replace("/doctor/login");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>NeuroCare</Text>
        <Text style={styles.subtitle}>Doctor Dashboard</Text>
      </View>

      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Welcome Doctor</Text>
        <Text style={styles.heroText}>
          Monitor patients, appointments and stroke risk alerts.
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="warning" size={28} color="#FF3B30" />
          <Text style={styles.statNumber}>{highRiskCount}</Text>
          <Text style={styles.statLabel}>High Risk</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="notifications" size={28} color="#FF9500" />
          <Text style={styles.statNumber}>{hasUnread ? "1+" : "0"}</Text>
          <Text style={styles.statLabel}>Alerts</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/doctor/patients")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#E8F1FF" }]}>
          <MaterialIcons name="people-alt" size={28} color="#007AFF" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>My Patients</Text>
          <Text style={styles.cardDesc}>View stroke risk patients</Text>
        </View>

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/doctor/reports")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#FFF4E5" }]}>
          <Ionicons name="bar-chart" size={24} color="#FF9500" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Patient Charts</Text>
          <Text style={styles.cardDesc}>
            View medical trends & history
          </Text>
        </View>

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/doctor/appointments")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#EAFBF0" }]}>
          <Ionicons name="calendar" size={24} color="#34C759" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Appointments</Text>
          <Text style={styles.cardDesc}>
            Approve / Reject / Reschedule
          </Text>
        </View>

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/doctor/announcements")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#F4ECFF" }]}>
          <Ionicons name="megaphone" size={24} color="#AF52DE" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Announcements</Text>
          <Text style={styles.cardDesc}>Hospital updates & notices</Text>
        </View>

        {hasUnread && <View style={styles.badge} />}

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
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

  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  statCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
    alignItems: "center",
    elevation: 3,
  },

  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 8,
  },

  statLabel: {
    color: "#8E8E93",
    marginTop: 4,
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

  badge: {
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