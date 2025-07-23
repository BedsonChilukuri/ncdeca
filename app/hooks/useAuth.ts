import { useState, useEffect } from 'react';
import { StorageService } from '@/utils/storage';
import { refreshAccessToken } from '@/api/user';

export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  userId: string | null;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    userId: null,
  });

  const checkAuthStatus = async () => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      const authData = await StorageService.getAuthData();
      if (!authData?.accessToken) {
        setAuthState({
          isAuthenticated: false,
          isLoading: false,
          userId: null,
        });
        return;
      }

      // Check if token is expired
      const isExpired = await StorageService.isTokenExpired();
      if (isExpired) {
        // Try to refresh the token
        const refreshSuccess = await refreshAccessToken();
        if (!refreshSuccess) {
          setAuthState({
            isAuthenticated: false,
            isLoading: false,
            userId: null,
          });
          return;
        }
        
        // Get updated auth data after refresh
        const updatedAuthData = await StorageService.getAuthData();
        setAuthState({
          isAuthenticated: true,
          isLoading: false,
          userId: updatedAuthData?.userId || null,
        });
      } else {
        setAuthState({
          isAuthenticated: true,
          isLoading: false,
          userId: authData.userId,
        });
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      setAuthState({
        isAuthenticated: false,
        isLoading: false,
        userId: null,
      });
    }
  };

  const logout = async () => {
    await StorageService.clearAuthData();
    setAuthState({
      isAuthenticated: false,
      isLoading: false,
      userId: null,
    });
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  return {
    ...authState,
    checkAuthStatus,
    logout,
  };
}
