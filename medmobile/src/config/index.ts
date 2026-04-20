/**
 * Configuration globale de l'application MedMobile
 */

// ✅ IMPORTANT: Adapter l'URL selon ton environnement
// -localhost:8000 (backend Laravel)
// - Pour Android Emulator: http://10.0.2.2:8000

export const API_BASE_URL = 'http://localhost:8000';

export const API_V1 = `${API_BASE_URL}/api/v1`;

export const API_ENDPOINTS = {
  LOGIN: '/login',
  REGISTER: '/register',
  LOGOUT: '/logout',
  ME: '/me',
  VERIFY: '/verify',
  REFRESH: '/refresh',
  PROFILE_UPDATE: '/profile',
  DOSSIER_SYNC: '/dossier/sync',
  DOSSIER_GET: '/dossier',
  DOSSIER_UPDATE: '/dossier',
  DOSSIER_PHOTO: '/dossier/photo',
  DOSSIER_RELATIONS: '/dossier/relations',
  DOSSIER_PERSONNE_A_CHARGE: '/dossier/personne-a-charge',
  DOSSIER_EMPLOYEUR: '/dossier/employeur',
 DOSSIER_STANDALONE: '/dossier/standalone',
  DOSSIER_DEPENDENTS: '/dossier/dependents',
  DOSSIER_SUBSCRIPTION_STATS: '/dossier/subscription-stats',
  SERVICES_LIST: '/services',
  SERVICES_REQUEST: '/services/request',
  SERVICES_MY_REQUESTS: '/services/my-requests',
  SERVICES_DEPENDENTS: '/services/dependents',
  SERVICES_QUOTA: '/services/quota',
  RENDEZVOUS: '/rendezvous',
  NOTIFICATIONS_REGISTER: '/notifications/register',
  NOTIFICATIONS_LIST: '/notifications',
} as const;

// Storage keys
export const STORAGE_KEYS = {
  TOKEN: '@medconnect_token',
  USER: '@medconnect_user',
  TOKEN_EXPIRES: '@medconnect_token_expires',
} as const;
