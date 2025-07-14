import { useOnboarding } from "@/contexts/OnboardingContext";
import { useState } from "react";
import { Alert, TextInput, TouchableOpacity, View, Text, ActivityIndicator } from "react-native";

// Step 4: Password
export default function OnboardingPasswordScreen() {
  const { userData, completeOnboarding, goToPreviousStep } = useOnboarding();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);

  const isPasswordValid = password.length >= 8;
  const passwordsMatch = password === confirmPassword;
  const canProceed = isPasswordValid && passwordsMatch && password.length > 0;

  const createUserAccount = async (userData: any, password: string) => {
	// TODO: Replace with actual API call
	return new Promise((resolve) => {
	  setTimeout(() => {
		console.log('Creating user account with:', {
		  name: userData.name,
		  county: userData.county,
		  tags: userData.tags,
		  password: '***hidden***'
		});
		resolve({ success: true, userId: 'user_123' });
	  }, 2000);
	});
  };

  const handleComplete = async () => {
	if (!canProceed) return;
	
	setIsCreatingAccount(true);
	try {
	  // Create user account (API call placeholder)
	  const result = await createUserAccount(userData, password);
	  console.log('Account creation result:', result);
	  
	  // Complete onboarding (password is not stored locally)
	  await completeOnboarding({
		// Don't store password locally
		accountCreated: true
	  });
	} catch (error) {
	  console.error('Error creating account:', error);
	  Alert.alert('Error', 'Failed to create account. Please try again.');
	} finally {
	  setIsCreatingAccount(false);
	}
  };

  return (
	<View className="flex-1 p-5 justify-center bg-white">
	  <Text className="text-3xl font-bold mb-2.5 text-center text-gray-800">Almost done!</Text>
	  <Text className="text-base mb-5 text-center text-gray-600">Create a password for your account</Text>

	  <TextInput
		className="border border-gray-300 p-4 mb-5 rounded-lg text-base bg-gray-50 text-black"
		placeholder="Enter password (min 8 characters)"
		value={password}
		onChangeText={setPassword}
		secureTextEntry
		placeholderTextColor="#999"
	  />
	  
	  <TextInput
		className="border border-gray-300 p-4 mb-5 rounded-lg text-base bg-gray-50 text-black"
		placeholder="Confirm password"
		value={confirmPassword}
		onChangeText={setConfirmPassword}
		secureTextEntry
		placeholderTextColor="#999"
	  />
	  
	  {password.length > 0 && !isPasswordValid && (
		<Text className="text-red-500 text-sm mb-2.5 text-center">Password must be at least 6 characters</Text>
	  )}
	  
	  {confirmPassword.length > 0 && !passwordsMatch && (
		<Text className="text-red-500 text-sm mb-2.5 text-center">Passwords don't match</Text>
	  )}

	  <TouchableOpacity
		className={`p-4 rounded-lg mb-2.5 ${(!canProceed || isCreatingAccount) ? 'bg-gray-400' : 'bg-blue-500'}`}
		onPress={handleComplete}
		disabled={!canProceed || isCreatingAccount}
	  >
		{isCreatingAccount ? (
		  <ActivityIndicator color="white" />
		) : (
		  <Text className="text-white text-center text-base font-semibold">Create Account</Text>
		)}
	  </TouchableOpacity>
	  
	  <TouchableOpacity 
		className={`p-4 ${isCreatingAccount ? 'opacity-50' : ''}`}
		onPress={goToPreviousStep}
		disabled={isCreatingAccount}
	  >
		<Text className="text-center text-base text-blue-500">Back</Text>
	  </TouchableOpacity>
	</View>
  );
};