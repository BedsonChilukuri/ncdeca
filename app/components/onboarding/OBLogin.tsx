import { useState } from "react";
import {
  TextInput,
  TouchableOpacity,
  View,
  Text,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from "react-native";
import { useOnboarding } from "@/contexts/OnboardingContext";
import { StorageService } from "@/utils/storage";
import { loginUser } from "@/api/user";

// Login screen for existing users
export default function OnboardingLoginScreen() {
  const { completeOnboarding, goToStep } = useOnboarding();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState("");

  const isUsernameValid = username.trim().length >= 3;
  const isPasswordValid = password.length >= 8;
  const canProceed = isUsernameValid && isPasswordValid;

  const handleLogin = async () => {
    if (!canProceed) return;

    setIsLoggingIn(true);
    setError("");

    try {
      // Use the new loginUser API function
      const result = await loginUser(username.trim(), password);
      console.log("Login result:", result);

      // Store authentication data
      await StorageService.saveAuthData(result.authData);
      console.log("Authentication data stored successfully");

      // Complete onboarding process (skip registration steps)
      await completeOnboarding({
        accountCreated: true,
        userId: result.authData.userId,
      });
    } catch (error) {
      console.error("Login error:", error);
      setError(
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "Login failed. Please check your credentials.",
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleBackToSignup = () => {
    goToStep(0);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === "ios" ? "padding" : "height"} // iOS uses padding
    >
      <View className="flex-1 p-5 justify-center bg-white">
        <Text className="text-3xl font-bold mb-2.5 text-center text-gray-800">
          Welcome back!
        </Text>
        <Text className="text-base mb-5 text-center text-gray-600">
          Login to your existing account
        </Text>

        <TextInput
          style={{ fontSize: 16, lineHeight: 20 }}
          className="border border-gray-300 p-4 mb-5 rounded-lg text-base bg-gray-50 text-black"
          placeholder="Enter your username"
          value={username}
          onChangeText={setUsername}
          placeholderTextColor="#999"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="username"
          autoComplete="username"
        />

        <TextInput
          style={{ fontSize: 16, lineHeight: 20 }}
          className="border border-gray-300 p-4 mb-5 rounded-lg text-base bg-gray-50 text-black"
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          textContentType="password"
          autoComplete="password"
          placeholderTextColor="#999"
        />

        {username.length > 0 && !isUsernameValid && (
          <Text className="text-red-500 text-sm mb-2.5 text-center">
            Username must be at least 3 characters
          </Text>
        )}

        {password.length > 0 && !isPasswordValid && (
          <Text className="text-red-500 text-sm mb-2.5 text-center">
            Password must be at least 8 characters
          </Text>
        )}

        {error && (
          <Text className="text-red-500 text-sm mb-2.5 text-center">
            {error}
          </Text>
        )}

        <TouchableOpacity
          className={`p-4 rounded-lg mb-2.5 ${!canProceed || isLoggingIn ? "bg-gray-400" : "bg-blue-500"}`}
          onPress={handleLogin}
          disabled={!canProceed || isLoggingIn}
        >
          {isLoggingIn ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-center text-base font-semibold">
              Login
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className={`p-4 ${isLoggingIn ? "opacity-50" : ""}`}
          onPress={handleBackToSignup}
          disabled={isLoggingIn}
        >
          <Text className="text-center text-base text-blue-500">
            Don&apos;t have an account? Sign up here
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="p-2"
          onPress={() => {
            Linking.openURL("https://hiant.tech/deca/privacy");
          }}
        >
          <Text className="text-center text-base text-blue-500 underline">
            Privacy Policy
          </Text>
        </TouchableOpacity>

        {/* <TouchableOpacity
        className={`p-4 mt-2 ${isLoggingIn ? "opacity-50" : ""}`}
        onPress={() => {
          // Handle forgot password
          console.log("Forgot password");
        }}
        disabled={isLoggingIn}
      >
        <Text className="text-center text-sm text-gray-500 underline">
          Forgot password?
        </Text>
      </TouchableOpacity> */}
      </View>
    </KeyboardAvoidingView>
  );
}
