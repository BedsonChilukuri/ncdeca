import { createUserAccount, checkUsernameAvailability } from "@/api/user";
import { useOnboarding } from "@/contexts/OnboardingContext";
import { StorageService } from "@/utils/storage";
import { useState, useEffect } from "react";
import {
  TextInput,
  TouchableOpacity,
  View,
  Text,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

// Step 4: Password
export default function OnboardingPasswordScreen() {
  const { userData, completeOnboarding, goToPreviousStep } = useOnboarding();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [error, setError] = useState("");
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(
    null,
  );

  const isPasswordValid = password.length >= 8;
  const passwordsMatch = password === confirmPassword;
  const isUsernameValid = username.length >= 3;
  const isUsernameAvailableAndValid =
    isUsernameValid && usernameAvailable === true;
  const canProceed =
    isPasswordValid &&
    passwordsMatch &&
    isUsernameAvailableAndValid &&
    password.length > 0;

  // Check username availability when username changes and is valid
  useEffect(() => {
    const checkUsername = async () => {
      if (username.length >= 3) {
        setIsCheckingUsername(true);
        try {
          const available = await checkUsernameAvailability(username);
          setUsernameAvailable(available);
        } catch (error) {
          console.error("Error checking username availability:", error);
          setUsernameAvailable(false);
        } finally {
          setIsCheckingUsername(false);
        }
      } else {
        setUsernameAvailable(null);
        setIsCheckingUsername(false);
      }
    };

    // Debounce the username check
    const timeoutId = setTimeout(checkUsername, 500);
    return () => clearTimeout(timeoutId);
  }, [username]);

  const handleComplete = async () => {
    if (!canProceed) return;

    setIsCreatingAccount(true);
    setError(""); // Clear any previous errors

    try {
      // Create user account and get authentication data
      const result = await createUserAccount({
        username,
        password,
        ...userData,
      });
      console.log("Account creation result:", result);

      // Store authentication data
      await StorageService.saveAuthData(result.authData);
      console.log("Authentication data stored successfully");

      // Complete onboarding (password is not stored locally)
      await completeOnboarding({
        accountCreated: true,
        userId: result.authData.userId,
      });
    } catch (error) {
      console.error("Error creating account:", error);
      setError(
        typeof error === "string"
          ? error
          : "Failed to create account. Please try again.",
      );
    } finally {
      setIsCreatingAccount(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-white"
    >
      <View className="flex-1 p-5 justify-center bg-white">
        <Text className="text-3xl font-bold mb-2.5 text-center text-gray-800">
          Almost done!
        </Text>
        <Text className="text-base mb-5 text-center text-gray-600">
          Create a username and password for your account
        </Text>

        <TextInput
          style={{ fontSize: 16, lineHeight: 20 }}
          className="border border-gray-300 p-4 mb-5 rounded-lg text-base bg-gray-50 text-black"
          placeholder="Enter username (min 3 characters)"
          value={username}
          onChangeText={setUsername}
          placeholderTextColor="#999"
          textContentType="username"
          autoComplete="username"
        />

        <TextInput
          style={{ fontSize: 16, lineHeight: 20 }}
          className="border border-gray-300 p-4 mb-5 rounded-lg text-base bg-gray-50 text-black"
          placeholder="Enter password (min 8 characters)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholderTextColor="#999"
          textContentType="newPassword"
          autoComplete="new-password"
        />

        {/* Confirm password input */}
        <TextInput
          style={{ fontSize: 16, lineHeight: 20 }}
          className="border border-gray-300 p-4 mb-5 rounded-lg text-base bg-gray-50 text-black"
          placeholder="Confirm password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          placeholderTextColor="#999"
          textContentType="newPassword"
          autoComplete="new-password"
        />

        {username.length > 0 && !isUsernameValid && (
          <Text className="text-red-500 text-sm mb-2.5 text-center">
            Username must be at least 3 characters
          </Text>
        )}

        {isUsernameValid && isCheckingUsername && (
          <Text className="text-blue-500 text-sm mb-2.5 text-center">
            Checking username availability...
          </Text>
        )}

        {isUsernameValid &&
          !isCheckingUsername &&
          usernameAvailable === false && (
            <Text className="text-red-500 text-sm mb-2.5 text-center">
              Username is already taken
            </Text>
          )}

        {password.length > 0 && !isPasswordValid && (
          <Text className="text-red-500 text-sm mb-2.5 text-center">
            Password must be at least 8 characters
          </Text>
        )}

        {confirmPassword.length > 0 && !passwordsMatch && (
          <Text className="text-red-500 text-sm mb-2.5 text-center">
            Passwords don&apos;t match
          </Text>
        )}

        {error && (
          <Text className="text-red-500 text-sm mb-2.5 text-center">
            {error}
          </Text>
        )}

        <TouchableOpacity
          className={`p-4 rounded-lg mb-2.5 ${!canProceed || isCreatingAccount ? "bg-gray-400" : "bg-blue-500"}`}
          onPress={handleComplete}
          disabled={!canProceed || isCreatingAccount}
        >
          {isCreatingAccount ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-center text-base font-semibold">
              Create Account
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className={`p-4 ${isCreatingAccount ? "opacity-50" : ""}`}
          onPress={goToPreviousStep}
          disabled={isCreatingAccount}
        >
          <Text className="text-center text-base text-blue-500">Back</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
