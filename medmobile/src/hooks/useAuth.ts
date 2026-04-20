/**
 * Hook personnalisé pour la gestion de l'authentification
 */

import { useEffect, useState } from 'react';
import { getUser, getToken, isAuthenticated as checkAuth } from '../services/storageService';
import type { User } from '../services/authService';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const loadAuth = async () => {
      try {
        const authToken = await getToken();
        const userData = await getUser();
        const isAuth = await checkAuth();

        setToken(authToken);
        setUser(userData);
        setIsAuthenticated(isAuth);
      } catch (error) {
        console.error('❌ Erreur chargement auth:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAuth();
  }, []);

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    setUser,
    setToken,
  };
};
