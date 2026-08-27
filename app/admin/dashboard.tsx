import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { auth, db } from "../../firebase";
import { collection, getDocs } from "firebase/firestore";

import {
  MaterialIcons,
  FontAwesome5,
  Ionicons,
  Feather,
} from "@expo/vector-icons";

export default function AdminDashboard() {
  const router = useRouter();

  const [patientsCount, setPatientsCount] = useState(0);
  const [doctorsCount, setDoctorsCount] = useState(0);

  const handleLogout = async () => {
    await auth.signOut();
    router.replace("/");
  };

  const fetchCounts = async () => {
    try {
      const usersSnap = await getDocs(collection(db, "users"));

      let patients = 0;
      let doctors = 0;

      usersSnap.forEach((doc) => {
        const data = doc.data();

        if (data.role === "patient") patients += 1;
        if (data.role === "doctor") doctors += 1;
      });

      setPatientsCount(patients);
      setDoctorsCount(doctors);
    } catch (error) {
      console.error("Error fetching counts:", error);
    }
  };

  useEffect(() => {
    fetchCounts();

    const interval = setInterval(() => {
      fetchCounts();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>NeuroCare</Text>
        <Text style={styles.subtitle}>
          Healthcare Administration System
        </Text>
      </View>

      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Welcome Admin</Text>
        <Text style={styles.heroText}>
          Manage patients, doctors, reports and announcements.
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <MaterialIcons name="people" size={30} color="#007AFF" />
          <Text style={styles.statNumber}>{patientsCount}</Text>
          <Text style={styles.statLabel}>Patients</Text>
        </View>

        <View style={styles.statCard}>
          <FontAwesome5 name="user-md" size={28} color="#34C759" />
          <Text style={styles.statNumber}>{doctorsCount}</Text>
          <Text style={styles.statLabel}>Doctors</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/admin/patients")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#E8F1FF" }]}>
          <MaterialIcons name="people-alt" size={28} color="#007AFF" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Manage Patients</Text>
          <Text style={styles.cardDesc}>
            View and manage all registered patients
          </Text>
        </View>

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/admin/doctors")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#EAFBF0" }]}>
          <FontAwesome5 name="user-md" size={24} color="#34C759" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Manage Doctors</Text>
          <Text style={styles.cardDesc}>
            View and manage all registered doctors
          </Text>
        </View>

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/admin/reports")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#FFF4E5" }]}>
          <Ionicons name="stats-chart" size={24} color="#FF9500" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Reports & Analytics</Text>
          <Text style={styles.cardDesc}>
            View system reports and statistics
          </Text>
        </View>

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/admin/announcements")}
      >
        <View style={[styles.iconBox, { backgroundColor: "#F4ECFF" }]}>
          <Ionicons name="megaphone" size={24} color="#AF52DE" />
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Announcements</Text>
          <Text style={styles.cardDesc}>
            Post announcements to doctors and patients
          </Text>
        </View>

        <Feather name="chevron-right" size={22} color="#999" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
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
    marginBottom: 25,
  },

  logo: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#007AFF",
  },

  subtitle: {
    fontSize: 15,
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
    lineHeight: 20,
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
    fontSize: 13,
    color: "#8E8E93",
    marginTop: 4,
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