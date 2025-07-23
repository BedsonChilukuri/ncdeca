import AsyncStorage from '@react-native-async-storage/async-storage';

export interface OnboardingData {
  isCompleted: boolean;
  currentStep: number;
  userData?: {
    name?: string;
    county?: string;
    memberType?: string;
	tags?: {
		id: string;
		name: string;
		color: string; // Hex color code
	}[];
  };
}

export interface AuthData {
  userId: string;
  accessToken: string;
  refreshToken: string;
  expiresIn?: number;
  expiresAt?: number; // Timestamp when token expires
}

const ONBOARDING_KEY = 'onboarding_data';
const AUTH_KEY = 'auth_data';

export const StorageService = {
  // Get onboarding data
  async getOnboardingData(): Promise<OnboardingData | null> {
    try {
      const data = await AsyncStorage.getItem(ONBOARDING_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting onboarding data:', error);
      return null;
    }
  },

  // Save onboarding data
  async saveOnboardingData(data: OnboardingData): Promise<void> {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving onboarding data:', error);
    }
  },

  // Update onboarding step
  async updateOnboardingStep(step: number, userData?: any): Promise<void> {
    try {
      const existingData = await this.getOnboardingData();
      const updatedData: OnboardingData = {
        isCompleted: false,
        currentStep: step,
        userData: { ...existingData?.userData, ...userData },
      };
      await this.saveOnboardingData(updatedData);
    } catch (error) {
      console.error('Error updating onboarding step:', error);
    }
  },

  // Mark onboarding as completed
  async completeOnboarding(finalUserData?: any): Promise<void> {
    try {
      const existingData = await this.getOnboardingData();
      const completedData: OnboardingData = {
        isCompleted: true,
        currentStep: 0,
        userData: { ...existingData?.userData, ...finalUserData },
      };
      await this.saveOnboardingData(completedData);
    } catch (error) {
      console.error('Error completing onboarding:', error);
    }
  },

  // Reset onboarding (for testing)
  async resetOnboarding(): Promise<void> {
    try {
      await AsyncStorage.removeItem(ONBOARDING_KEY);
    } catch (error) {
      console.error('Error resetting onboarding:', error);
    }
  },

  // Authentication Storage Methods
  
  // Save authentication data
  async saveAuthData(authData: AuthData): Promise<void> {
    try {
      // Calculate expiration timestamp if expiresIn is provided
      const authDataWithExpiration = {
        ...authData,
        expiresAt: authData.expiresIn ? Date.now() + (authData.expiresIn * 1000) : undefined
      };
      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authDataWithExpiration));
    } catch (error) {
      console.error('Error saving auth data:', error);
    }
  },

  // Get authentication data
  async getAuthData(): Promise<AuthData | null> {
    try {
      const data = await AsyncStorage.getItem(AUTH_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting auth data:', error);
      return null;
    }
  },

  // Clear authentication data (logout)
  async clearAuthData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(AUTH_KEY);
    } catch (error) {
      console.error('Error clearing auth data:', error);
    }
  },

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      const authData = await this.getAuthData();
      if (!authData?.accessToken) return false;
      
      // Check if token is expired
      if (authData.expiresAt && Date.now() >= authData.expiresAt) {
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error checking authentication:', error);
      return false;
    }
  },

  // Check if access token is expired or will expire soon (within 1 minute)
  async isTokenExpired(): Promise<boolean> {
    try {
      const authData = await this.getAuthData();
      if (!authData?.expiresAt) return false;
      
      // Consider token expired if it expires within 1 minute
      const bufferTime = 60 * 1000; // 1 minute in milliseconds
      return Date.now() >= (authData.expiresAt - bufferTime);
    } catch (error) {
      console.error('Error checking token expiration:', error);
      return true; // Assume expired on error
    }
  },

  // Get current user ID
  async getCurrentUserId(): Promise<string | null> {
    try {
      const authData = await this.getAuthData();
      return authData?.userId || null;
    } catch (error) {
      console.error('Error getting current user ID:', error);
      return null;
    }
  },
};
