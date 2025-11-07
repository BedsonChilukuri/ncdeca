import AsyncStorage from "@react-native-async-storage/async-storage";

// Debug flag - flip to false to silence logs
const DEBUG_STORAGE = false;
const NS = "[StorageService]";
const log = (...args: any[]) => {
  if (DEBUG_STORAGE) {
    // eslint-disable-next-line no-console
    console.log(NS, ...args);
  }
};
const logError = (...args: any[]) => {
  if (DEBUG_STORAGE) {
    // eslint-disable-next-line no-console
    console.error(NS, ...args);
  }
};

// Avoid leaking tokens directly
const mask = (val?: string) => {
  if (!val) return val;
  if (val.length <= 8) return "***";
  return `${val.substring(0, 4)}...${val.substring(val.length - 4)}`;
};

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

const ONBOARDING_KEY = "onboarding_data";
const AUTH_KEY = "auth_data";

export const StorageService = {
  // Get onboarding data
  async getOnboardingData(): Promise<OnboardingData | null> {
    try {
      log("getOnboardingData: start");
      const data = await AsyncStorage.getItem(ONBOARDING_KEY);
      const parsed = data ? JSON.parse(data) : null;
      log("getOnboardingData: success", {
        hasData: !!parsed,
        step: parsed?.currentStep,
        completed: parsed?.isCompleted,
      });
      return parsed;
    } catch (error) {
      logError("getOnboardingData: error", error);
      return null;
    }
  },

  // Save onboarding data
  async saveOnboardingData(data: OnboardingData): Promise<void> {
    try {
      log("saveOnboardingData: start", {
        step: data.currentStep,
        completed: data.isCompleted,
      });
      await AsyncStorage.setItem(ONBOARDING_KEY, JSON.stringify(data));
      log("saveOnboardingData: saved");
    } catch (error) {
      logError("saveOnboardingData: error", error);
    }
  },

  // Update onboarding step
  async updateOnboardingStep(step: number, userData?: any): Promise<void> {
    try {
      log("updateOnboardingStep: start", {
        step,
        userDataKeys: Object.keys(userData || {}),
      });
      const existingData = await this.getOnboardingData();
      const updatedData: OnboardingData = {
        isCompleted: false,
        currentStep: step,
        userData: { ...existingData?.userData, ...userData },
      };
      await this.saveOnboardingData(updatedData);
      log("updateOnboardingStep: success", {
        newStep: updatedData.currentStep,
      });
    } catch (error) {
      logError("updateOnboardingStep: error", error);
    }
  },

  // Mark onboarding as completed
  async completeOnboarding(finalUserData?: any): Promise<void> {
    try {
      log("completeOnboarding: start");
      const existingData = await this.getOnboardingData();
      const completedData: OnboardingData = {
        isCompleted: true,
        currentStep: 0,
        userData: { ...existingData?.userData, ...finalUserData },
      };
      await this.saveOnboardingData(completedData);
      log("completeOnboarding: success");
    } catch (error) {
      logError("completeOnboarding: error", error);
    }
  },

  // Reset onboarding (for testing)
  async resetOnboarding(): Promise<void> {
    try {
      log("resetOnboarding: start");
      await AsyncStorage.removeItem(ONBOARDING_KEY);
      log("resetOnboarding: success");
    } catch (error) {
      logError("resetOnboarding: error", error);
    }
  },

  // Authentication Storage Methods

  // Save authentication data
  async saveAuthData(authData: AuthData): Promise<void> {
    try {
      log("saveAuthData: start", {
        userId: authData.userId,
        expiresIn: authData.expiresIn,
        hasAccess: !!authData.accessToken,
        hasRefresh: !!authData.refreshToken,
      });
      // Calculate expiration timestamp if expiresIn is provided
      const authDataWithExpiration = {
        ...authData,
        expiresAt: authData.expiresIn
          ? Date.now() + authData.expiresIn * 1000
          : undefined,
      };
      await AsyncStorage.setItem(
        AUTH_KEY,
        JSON.stringify(authDataWithExpiration),
      );
      log("saveAuthData: saved", {
        userId: authData.userId,
        expiresAt: authDataWithExpiration.expiresAt,
      });
    } catch (error) {
      logError("saveAuthData: error", error);
    }
  },

  // Get authentication data
  async getAuthData(): Promise<AuthData | null> {
    try {
      log("getAuthData: start");
      const data = await AsyncStorage.getItem(AUTH_KEY);
      const parsed: AuthData | null = data ? JSON.parse(data) : null;
      if (parsed) {
        log("getAuthData: success", {
          userId: parsed.userId,
          hasAccess: !!parsed.accessToken,
          accessPreview: mask(parsed.accessToken),
          expiresAt: parsed.expiresAt,
        });
      } else {
        log("getAuthData: empty");
      }
      return parsed;
    } catch (error) {
      logError("getAuthData: error", error);
      return null;
    }
  },

  // Clear authentication data (logout)
  async clearAuthData(): Promise<void> {
    try {
      log("clearAuthData: start");
      await AsyncStorage.removeItem(AUTH_KEY);
      log("clearAuthData: success");
    } catch (error) {
      logError("clearAuthData: error", error);
    }
  },

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      log("isAuthenticated: start");
      const authData = await this.getAuthData();
      if (!authData?.accessToken) {
        log("isAuthenticated: no access token");
        return false;
      }

      // Check if token is expired
      if (authData.expiresAt && Date.now() >= authData.expiresAt) {
        log("isAuthenticated: token expired", {
          expiresAt: authData.expiresAt,
          now: Date.now(),
        });
        return false;
      }
      log("isAuthenticated: true");
      return true;
    } catch (error) {
      logError("isAuthenticated: error", error);
      return false;
    }
  },

  // Check if access token is expired or will expire soon (within 1 minute)
  async isTokenExpired(): Promise<boolean> {
    try {
      log("isTokenExpired: start");
      const authData = await this.getAuthData();
      if (!authData?.expiresAt) {
        log("isTokenExpired: no expiresAt -> false");
        return false;
      }

      // Consider token expired if it expires within 1 minute
      const bufferTime = 60 * 1000; // 1 minute in milliseconds
      const result = Date.now() >= authData.expiresAt - bufferTime;
      log("isTokenExpired: evaluated", {
        expiresAt: authData.expiresAt,
        bufferTime,
        now: Date.now(),
        result,
      });
      return result;
    } catch (error) {
      logError("isTokenExpired: error", error);
      return true; // Assume expired on error
    }
  },

  // Get current user ID
  async getCurrentUserId(): Promise<string | null> {
    try {
      log("getCurrentUserId: start");
      const authData = await this.getAuthData();
      const id = authData?.userId || null;
      log("getCurrentUserId: result", { userId: id });
      return id;
    } catch (error) {
      logError("getCurrentUserId: error", error);
      return null;
    }
  },
};
