import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";

export default function Home() {
  const router = useRouter();

  const [showWelcome, setShowWelcome] = useState(true);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  // ❤️ heartbeat animation
  const heartbeat = useRef(new Animated.Value(1)).current;

  const [typedText, setTypedText] = useState("");
  const fullText = "Welcome to NeuroCare";

  useEffect(() => {
    // Fade + scale welcome intro
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();

    // ❤️ heartbeat loop animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(heartbeat, {
          toValue: 1.15,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(heartbeat, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // ✍️ typing effect (fast)
    let i = 0;
    const speed = 40;

    const interval = setInterval(() => {
      setTypedText(fullText.slice(0, i));
      i++;

      if (i > fullText.length) {
        clearInterval(interval);
      }
    }, speed);

    // ⏱️ total intro time = 3 seconds
    const timer = setTimeout(() => {
      clearInterval(interval);
      setShowWelcome(false);
    }, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, []);

  return (
    <View style={styles.container}>
      {showWelcome ? (
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
            alignItems: "center",
          }}
        >
          {/* HEARTBEAT LOGO */}
          <Animated.Text
            style={[
              styles.title,
              {
                transform: [{ scale: heartbeat }],
              },
            ]}
          >
            NeuroCare
          </Animated.Text>

          <Text style={styles.subtitle}>{typedText}</Text>
        </Animated.View>
      ) : (
        <>
          <Text style={styles.title}>NeuroCare</Text>
          <Text style={styles.subtitle}>Choose your role</Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push("/patient/login")}
          >
            <Text style={styles.text}>Patient</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push("/doctor/login")}
          >
            <Text style={styles.text}>Doctor</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.admin]}
            onPress={() => router.push("/admin/login")}
          >
            <Text style={[styles.text, { color: "#fff" }]}>Admin</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9F9FB",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    gap: 15,
  },
  title: {
    fontSize: 32,
    fontWeight: "600",
    marginBottom: 5,
    textAlign: "center",
  },
  subtitle: {
    color: "#8E8E93",
    marginBottom: 30,
    textAlign: "center",
  },
  button: {
    width: "100%",
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 14,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  admin: {
    backgroundColor: "#007AFF",
  },
  text: {
    fontSize: 16,
    fontWeight: "500",
  },
});