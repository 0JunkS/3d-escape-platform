import React, { createContext, useContext, useEffect, useState } from 'react';
import { useGetMe, useLogout, setAuthToken } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import type { UserProfile } from '@workspace/api-client-react';
import { AuthModal } from '@/components/auth/AuthModal';

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [hasToken, setHasToken] = useState(() => {
    return typeof window !== 'undefined' ? !!window.localStorage.getItem('escape_token') : false;
  });
  
  const queryClient = useQueryClient();

  const { data: user, isLoading: isUserLoading } = useGetMe({
    query: {
      enabled: hasToken,
      retry: false,
      queryKey: ['/api/auth/me'],
    }
  });

  const logoutMutation = useLogout();

  const login = (token: string) => {
    setAuthToken(token);
    setHasToken(true);
    queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
  };

  const logout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        setAuthToken(null);
        setHasToken(false);
        queryClient.clear();
      }
    });
  };

  const isLoading = hasToken && isUserLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!hasToken || (!isUserLoading && !user)) {
    return <AuthModal onLogin={login} />;
  }

  return (
    <AuthContext.Provider value={{ user: user || null, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
