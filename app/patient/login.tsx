import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase";
import { styles as globalStyles } from "../../styles/authStyles";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace("/patient/dashboard");
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <View style={globalStyles.container}>

      {/* BACK BUTTON */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={localStyles.backButton}
      >
        <Text style={localStyles.backText}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={globalStyles.title}>Login</Text>
      <Text style={globalStyles.subtitle}>Welcome back</Text>

      {/* EMAIL */}
      <TextInput
        style={globalStyles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
      />

      {/* PASSWORD */}
      <View style={globalStyles.passwordBox}>
        <TextInput
          style={globalStyles.passwordInput}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
        />

        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <Text style={globalStyles.eyeText}>
            {showPassword ? "Hide" : "Show"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* LOGIN BUTTON */}
      <TouchableOpacity style={globalStyles.button} onPress={handleLogin}>
        <Text style={globalStyles.buttonText}>Login</Text>
      </TouchableOpacity>

      {/* REGISTER LINK */}
      <Text style={globalStyles.link}>
        Don’t have an account?{" "}
        <Text
          style={globalStyles.linkBold}
          onPress={() => router.push("/patient/register")}
        >
          Sign up
        </Text>
      </Text>

    </View>
  );
}

/* ---------------- BACK BUTTON STYLES ---------------- */
const localStyles = StyleSheet.create({
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#F2F2F7",
    borderWidth: 1,
    borderColor: "#E5E5EA",
    zIndex: 10,
  },

  backText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
  },
});