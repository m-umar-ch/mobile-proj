import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import {
  Button,
  Card,
  Dialog,
  Divider,
  Portal,
  Snackbar,
  Text,
  TextInput,
} from "react-native-paper";

export default function ProfileScreen() {
  const { user, logout, updatePassword } = useAuth();
  const router = useRouter();
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword || !confirmPassword) {
      setError("Please fill all fields");
      return;
    }
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await updatePassword(newPassword);
      setSuccess("Password updated successfully!");
      setPasswordDialog(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(err.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="headlineSmall" style={styles.title}>
              Profile
            </Text>
            <Divider style={styles.divider} />
            <View style={styles.info}>
              <Text variant="bodyLarge" style={styles.label}>
                Email:
              </Text>
              <Text variant="bodyMedium">{user?.email || "N/A"}</Text>
            </View>
            <View style={styles.info}>
              <Text variant="bodyLarge" style={styles.label}>
                User ID:
              </Text>
              <Text variant="bodySmall" style={styles.userId}>
                {user?.uid || "N/A"}
              </Text>
            </View>
          </Card.Content>
        </Card>
        <Button
          mode="outlined"
          onPress={() => setPasswordDialog(true)}
          style={styles.button}
        >
          Change Password
        </Button>
        <Button
          mode="contained"
          onPress={handleLogout}
          buttonColor="#d32f2f"
          style={styles.button}
        >
          Logout
        </Button>
      </ScrollView>
      <Portal>
        <Dialog
          visible={passwordDialog}
          onDismiss={() => {
            setPasswordDialog(false);
            setError("");
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
          }}
        >
          <Dialog.Title>Change Password</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="New Password *"
              value={newPassword}
              onChangeText={setNewPassword}
              mode="outlined"
              secureTextEntry
              style={styles.input}
            />
            <TextInput
              label="Confirm Password *"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              mode="outlined"
              secureTextEntry
              style={styles.input}
            />
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </Dialog.Content>
          <Dialog.Actions>
            <Button
              onPress={() => {
                setPasswordDialog(false);
                setError("");
                setNewPassword("");
                setConfirmPassword("");
              }}
            >
              Cancel
            </Button>
            <Button
              onPress={handleChangePassword}
              loading={loading}
              disabled={loading}
            >
              Update
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      <Snackbar
        visible={!!success}
        onDismiss={() => setSuccess("")}
        duration={3000}
      >
        {success}
      </Snackbar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: "#f5f5f5",
    backgroundColor: "black",
  },
  scrollContent: {
    padding: 20,
  },
  card: {
    marginBottom: 20,
  },
  title: {
    marginBottom: 16,
  },
  divider: {
    marginBottom: 16,
  },
  info: {
    marginBottom: 16,
  },
  label: {
    fontWeight: "bold",
    marginBottom: 4,
  },
  userId: {
    color: "#666",
  },
  input: {
    marginBottom: 12,
  },
  errorText: {
    color: "#d32f2f",
    marginTop: 8,
  },
  button: {
    marginTop: 12,
  },
});
