/**
 * Service de gestion de l'AsyncStorage
 * Gère le stockage du token, de l'utilisateur et autres données
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../config/index';

const TOKEN_KEY = STORAGE_KEYS.TOKEN;
const USER_KEY = STORAGE_KEYS.USER;
const TOKEN_EXPIRES_KEY = STORAGE_KEYS.TOKEN_EXPIRES;

/**
 * Sauvegarder le token d'authentification
 */
export const saveToken = async (token: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(TOKEN_KEY, token);
    console.log('✅ Token sauvegardé');
  } catch (error) {
    console.error('❌ Erreur sauvegarde token:', error);
    throw error;
  }
};

/**
 * Récupérer le token
 */
export const getToken = async (): Promise<string | null> => {
  try {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    return token;
  } catch (error) {
    console.error('❌ Erreur lecture token:', error);
    return null;
  }
};

/**
 * Supprimer le token
 */
export const removeToken = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
    console.log('✅ Token supprimé');
  } catch (error) {
    console.error('❌ Erreur suppression token:', error);
  }
};

/**
 * Sauvegarder les données utilisateur
 */
export const saveUser = async (user: any): Promise<void> => {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    console.log('✅ Utilisateur sauvegardé');
  } catch (error) {
    console.error('❌ Erreur sauvegarde utilisateur:', error);
    throw error;
  }
};

/**
 * Récupérer les données utilisateur
 */
export const getUser = async (): Promise<any | null> => {
  try {
    const userJson = await AsyncStorage.getItem(USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error('❌ Erreur lecture utilisateur:', error);
    return null;
  }
};

/**
 * Supprimer les données utilisateur
 */
export const removeUser = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(USER_KEY);
    console.log('✅ Utilisateur supprimé');
  } catch (error) {
    console.error('❌ Erreur suppression utilisateur:', error);
  }
};

/**
 * Sauvegarder la date d'expiration du token
 */
export const saveTokenExpires = async (expiresAt: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(TOKEN_EXPIRES_KEY, expiresAt);
  } catch (error) {
    console.error('❌ Erreur sauvegarde expiration:', error);
  }
};

/**
 * Récupérer la date d'expiration du token
 */
export const getTokenExpires = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(TOKEN_EXPIRES_KEY);
  } catch (error) {
    console.error('❌ Erreur lecture expiration:', error);
    return null;
  }
};

/**
 * Vérifier si l'utilisateur est authentifié
 */
export const isAuthenticated = async (): Promise<boolean> => {
  const token = await getToken();
  return !!token;
};

/**
 * Nettoyer toutes les données d'authentification
 */
export const clearAuth = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(USER_KEY);
    await AsyncStorage.removeItem(TOKEN_EXPIRES_KEY);
    console.log('✅ Authentification nettoyée');
  } catch (error) {
    console.error('❌ Erreur nettoyage auth:', error);
  }
};
