import { useState, useEffect, useRef } from 'react';
import { StorageService } from '@/utils/storage';
import { refreshAccessToken } from '@/api/user';

export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  userId: string | null;
}

export function useAuth() {
  const DEBUG_AUTH = false; // Flip to false to silence all auth debug logs
  const mountRef = useRef(false);
  const ns = '[useAuth]';
  const debug = (...args: any[]) => {
    if (DEBUG_AUTH) {
      // eslint-disable-next-line no-console
      console.log(ns, ...args);
    }
  };

  debug('hook init');
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    userId: null,
  });

  const checkAuthStatus = async () => {
    debug('checkAuthStatus: start');
    try {
      setAuthState(prev => {
        debug('setState -> isLoading true (existing state)', prev);
        return { ...prev, isLoading: true };
      });
      
      debug('retrieving auth data from storage...');
      const authData = await StorageService.getAuthData();
      debug('auth data result', {
        hasAuthData: !!authData,
        hasAccessToken: !!authData?.accessToken,
        userId: authData?.userId,
        // Do NOT log token values directly for security
      });
      if (!authData?.accessToken) {
        debug('no accessToken present -> unauthenticated path');
        setAuthState({
          isAuthenticated: false,
          isLoading: false,
          userId: null,
        });
        debug('state set (no token)', {
          isAuthenticated: false,
          isLoading: false,
          userId: null,
        });
        return;
      }

      // Check if token is expired
      debug('checking token expiry...');
      const isExpired = await StorageService.isTokenExpired();
      debug('token expiry result', { isExpired });
      if (isExpired) {
        debug('token expired -> attempting refresh');
        // Try to refresh the token
        const refreshSuccess = await refreshAccessToken();
        debug('refresh attempt complete', { refreshSuccess });
        if (!refreshSuccess) {
          debug('refresh failed -> clearing auth state');
          setAuthState({
            isAuthenticated: false,
            isLoading: false,
            userId: null,
          });
          debug('state set (refresh failed)', {
            isAuthenticated: false,
            isLoading: false,
            userId: null,
          });
          return;
        }
        
        // Get updated auth data after refresh
        debug('fetching updated auth data post-refresh');
        const updatedAuthData = await StorageService.getAuthData();
        debug('updated auth data', {
          hasAccessToken: !!updatedAuthData?.accessToken,
          userId: updatedAuthData?.userId,
        });
        setAuthState({
          isAuthenticated: true,
          isLoading: false,
          userId: updatedAuthData?.userId || null,
        });
        debug('state set (post-refresh success)', {
          isAuthenticated: true,
          isLoading: false,
          userId: updatedAuthData?.userId || null,
        });
      } else {
        debug('token still valid -> authenticated path');
        setAuthState({
          isAuthenticated: true,
          isLoading: false,
          userId: authData.userId,
        });
        debug('state set (valid token)', {
          isAuthenticated: true,
          isLoading: false,
          userId: authData.userId,
        });
      }
    } catch (error) {
      debug('error in checkAuthStatus', error);
      setAuthState({
        isAuthenticated: false,
        isLoading: false,
        userId: null,
      });
      debug('state set (error path)', {
        isAuthenticated: false,
        isLoading: false,
        userId: null,
      });
    }
    debug('checkAuthStatus: end');
  };

  const logout = async () => {
    debug('logout: start');
    try {
      await StorageService.clearAuthData();
      debug('logout: storage cleared');
    } catch (e) {
      debug('logout: error clearing storage', e);
    }
    setAuthState({
      isAuthenticated: false,
      isLoading: false,
      userId: null,
    });
    debug('logout: state set to unauthenticated');
  };

  useEffect(() => {
    debug('useEffect[] mount');
    mountRef.current = true;
    checkAuthStatus();
    return () => {
      debug('unmount');
      mountRef.current = false;
    };
  }, []);

  return {
    ...authState,
    checkAuthStatus,
    logout,
  };
}
