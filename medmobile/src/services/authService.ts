/**
 * Service d'authentification avec axios
 * Gère les appels API et les tokens Bearer
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_V1, API_ENDPOINTS } from '../config/index';
import {
  getToken,
  saveToken,
  saveUser,
  saveTokenExpires,
  clearAuth,
} from './storageService';

// Créer une instance axios avec la configuration de base
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_V1,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ============================================
// INTERCEPTEUR DE REQUÊTE
// ============================================
// Ajoute le Bearer token à chaque requête
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('Token ajouté:', token.substring(0, 10) + '...');
      } else {
        console.log('Pas de token trouvé');
      }
    } catch (error) {
      console.error('Erreur ajout token:', error);
    }
    return config;
  },
  (error) => {
    console.error('Erreur request:', error);
    return Promise.reject(error);
  }
);

// ============================================
// INTERCEPTEUR DE RÉPONSE
// ============================================
// Gère les erreurs 401 et refresh automatique
apiClient.interceptors.response.use(
  (response) => {
    console.log('Reponse OK:', response.config.url, response.status);
    return response;
  },
  async (error: AxiosError<any>) => {
    console.error('Erreur API:', error.response?.status, error.response?.data?.message);

    if (error.response?.status === 401) {
      console.warn('Token expire - 401');
      await clearAuth();
    }

    return Promise.reject(error);
  }
);

// ============================================
// TYPES
// ============================================

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    token_type: 'Bearer';
    expires_in: number;
    expires_at: string;
    user: {
      id: number;
      name: string;
      email: string;
      phone?: string;
      role: string;
      avatar_url?: string;
    };
  };
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: string;
  avatar_url?: string;
  status?: string;
  city?: string;
  quartier?: string;
  address?: string;
  latitude?: number | null;
  longitude?: number | null;
  email_verified_at?: string;
  created_at?: string;
  updated_at?: string;
}

// ============================================
// FONCTIONS D'AUTHENTIFICATION
// ============================================

/**
 * Connexion (Login)
 * POST /login
 */
export const login = async (
  email: string,
  password: string
): Promise<{ user: User; token: string; expiresAt: string }> => {
  try {
    console.log('🔍 Tentative de connexion:', email);

    const response = await apiClient.post<LoginResponse>(API_ENDPOINTS.LOGIN, {
      email,
      password,
    });

    const { token, expires_at, user } = response.data.data;

    // Sauvegarder le token et l'utilisateur
    await saveToken(token);
    await saveUser(user);
    await saveTokenExpires(expires_at);

    console.log('✅ Connexion réussie pour:', user.email);

    return {
      user,
      token,
      expiresAt: expires_at,
    };
  } catch (error: any) {
    const message =
      error.response?.data?.message || 'Erreur de connexion';
    console.error('❌ Erreur login:', message);
    throw new Error(message);
  }
};

/**
 * Déconnexion (Logout)
 * POST /logout
 */
export const logout = async (): Promise<void> => {
  try {
    console.log('📤 Tentative de déconnexion');

    // Essayer d'appeler le endpoint logout (peut échouer si token expiré)
    try {
      await apiClient.post(API_ENDPOINTS.LOGOUT);
    } catch {
      console.warn('⚠️  Impossible d\'appeler /logout (token peut avoir expiré)');
    }

    // Nettoyer les données locales
    await clearAuth();
    console.log('✅ Déconnexion réussie');
  } catch (error) {
    console.error('❌ Erreur logout:', error);
    // Nettoyer malgré l'erreur
    await clearAuth();
  }
};

/**
 * Obtenir les infos de l'utilisateur actuel
 * GET /me
 */
export const getMe = async (): Promise<User> => {
  try {
    const response = await apiClient.get<{ success: boolean; user: User }>(API_ENDPOINTS.ME);
    if (response.data.success && response.data.user) {
      await saveUser(response.data.user);
      return response.data.user;
    }
    throw new Error('Reponse invalide');
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur recuperation utilisateur';
    console.error('Erreur getMe:', message);
    throw new Error(message);
  }
};

/**
 * Vérifier l'authentification
 * GET /verify
 */
export const verify = async (): Promise<boolean> => {
  try {
    const response = await apiClient.get<{ success: boolean }>(API_ENDPOINTS.VERIFY);
    return response.data.success;
  } catch (error) {
    console.error('❌ Erreur verify:', error);
    return false;
  }
};

/**
 * Rafraîchir le token
 * POST /refresh
 */
export const refreshToken = async (): Promise<string> => {
  try {
    const response = await apiClient.post<LoginResponse>(API_ENDPOINTS.REFRESH);
    const { token, expires_at } = response.data.data;

    await saveToken(token);
    await saveTokenExpires(expires_at);

    console.log('Token rafraîchi');
    return token;
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur rafraîchissement token';
    console.error('Erreur refresh:', message);
    throw new Error(message);
  }
};

/**
 * Mettre à jour le profil utilisateur
 * PUT /profile
 */
export const updateProfile = async (data: {
  name?: string;
  phone?: string;
  city?: string;
  quartier?: string;
  address?: string;
  latitude?: number | null;
  longitude?: number | null;
}): Promise<User> => {
  try {
    const response = await apiClient.put<{ success: boolean; user: User }>(
      API_ENDPOINTS.PROFILE_UPDATE,
      data
    );

    if (response.data.success) {
      await saveUser(response.data.user);
      console.log('Profil mis à jour');
      return response.data.user;
    }

    throw new Error('Erreur lors de la mise à jour');
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur mise à jour profil';
    console.error('Erreur updateProfile:', message);
    throw new Error(message);
  }
};

export interface Dossier {
  id: number;
  numero_unique: string;
  nom: string;
  prenom: string;
  date_naissance?: string;
  sexe?: string;
  telephone?: string;
  adresse?: string;
  groupe_sanguin?: string;
  allergies?: string;
  maladies_chroniques?: string;
  traitements_en_cours?: string;
  antecedents_familiaux?: string;
  antecedents_personnels?: string;
  contact_urgence_nom?: string;
  contact_urgence_telephone?: string;
  contact_urgence_relation?: string;
  type_piece_identite?: string;
  numero_piece_identite?: string;
  photo_profil_path?: string;
  photo_profil_url?: string;
  photo_url?: string;
  statut_paiement_inscription?: string;
  mode_paiement_inscription?: string;
  reference_paiement_inscription?: string;
  source_creation?: string;
  est_personne_a_charge: boolean;
  lien_avec_responsable?: string;
  partage_actif: boolean;
  partage_active_le?: string;
  code_partage?: string;
  actif: boolean;
  employeur_nom?: string;
  employeur_adresse?: string;
  employeur_telephone?: string;
  employeur_email?: string;
}

export const syncDossier = async (numeroDossier: string): Promise<Dossier> => {
  try {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      dossier: Dossier;
    }>(API_ENDPOINTS.DOSSIER_SYNC, {
      numero_dossier: numeroDossier,
    });

    if (response.data.success) {
      console.log('Dossier synchronisé');
      return response.data.dossier;
    }

    throw new Error(response.data.message);
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur synchronisation dossier';
    console.error('Erreur syncDossier:', message);
    throw new Error(message);
  }
};

export const getDossier = async (): Promise<Dossier | null> => {
  try {
    const response = await apiClient.get<{
      success: boolean;
      dossier: Dossier;
    }>(API_ENDPOINTS.DOSSIER_GET);

    if (response.data.success) {
      return response.data.dossier;
    }
    return null;
  } catch {
    return null;
  }
};

export const updateDossier = async (data: {
  telephone?: string;
  adresse?: string;
  groupe_sanguin?: string;
  allergies?: string;
  maladies_chroniques?: string;
  traitements_en_cours?: string;
  antecedents_familiaux?: string;
  antecedents_personnels?: string;
  contact_urgence_nom?: string;
  contact_urgence_telephone?: string;
  contact_urgence_relation?: string;
  photo_url?: string;
}): Promise<Dossier> => {
  try {
    const response = await apiClient.put<{
      success: boolean;
      message: string;
      dossier: Dossier;
    }>(API_ENDPOINTS.DOSSIER_UPDATE, data);

    if (response.data.success) {
      console.log('Dossier mis à jour');
      return response.data.dossier;
    }

    throw new Error(response.data.message);
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur mise à jour dossier';
    console.error('Erreur updateDossier:', message);
    throw new Error(message);
  }
};

export const uploadPhoto = async (photoUri: string): Promise<{ photo_url: string }> => {
  try {
    const formData = new FormData();
    formData.append('photo', {
      uri: photoUri,
      type: 'image/jpeg',
      name: 'photo.jpg',
    } as any);

    const response = await apiClient.post<{
      success: boolean;
      message: string;
      photo_url: string;
    }>(API_ENDPOINTS.DOSSIER_PHOTO, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (response.data.success) {
      console.log('Photo uploadée:', response.data.photo_url);
      return { photo_url: response.data.photo_url };
    }

    throw new Error(response.data.message);
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur upload photo';
    console.error('Erreur uploadPhoto:', message);
    throw new Error(message);
  }
};

export const declarePersonneACharge = async (data: {
  lien_avec_responsable: 'enfant' | 'conjoint' | 'parent' | 'frere_soeur' | 'autre';
  responsable_nom?: string;
  responsable_prenom?: string;
  responsable_telephone?: string;
}): Promise<{ est_personne_a_charge: boolean; lien_avec_responsable: string }> => {
  try {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      dossier: { est_personne_a_charge: boolean; lien_avec_responsable: string };
    }>(API_ENDPOINTS.DOSSIER_PERSONNE_A_CHARGE, data);

    if (response.data.success) {
      return response.data.dossier;
    }
    throw new Error(response.data.message);
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur déclaration personne à charge';
    console.error('Erreur declarePersonneACharge:', message);
    throw new Error(message);
  }
};

export const declareEmployeur = async (data: {
  employeur_nom: string;
  employeur_adresse?: string;
  employeur_telephone?: string;
  employeur_email?: string;
}): Promise<{ employeur_nom: string }> => {
  try {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      dossier: { employeur_nom: string };
    }>(API_ENDPOINTS.DOSSIER_EMPLOYEUR, data);

    if (response.data.success) {
      return response.data.dossier;
    }
    throw new Error(response.data.message);
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur déclaration employeur';
    console.error('Erreur declareEmployeur:', message);
    throw new Error(message);
  }
};

export const declareStandalone = async (): Promise<{ est_personne_a_charge: boolean }> => {
  try {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      dossier: { est_personne_a_charge: boolean };
    }>(API_ENDPOINTS.DOSSIER_STANDALONE);

    if (response.data.success) {
      return response.data.dossier;
    }
    throw new Error(response.data.message);
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur déclaration standalone';
    console.error('Erreur declareStandalone:', message);
    throw new Error(message);
  }
};

export const getRelations = async (): Promise<{
  est_personne_a_charge: boolean;
  lien_avec_responsable?: string;
  lien_avec_responsable_label?: string;
  employeur_nom?: string;
  employeur_adresse?: string;
  employeur_telephone?: string;
  employeur_email?: string;
}> => {
  try {
    const response = await apiClient.get<{
      success: boolean;
      relations: {
        est_personne_a_charge: boolean;
        lien_avec_responsable?: string;
        lien_avec_responsable_label?: string;
        employeur_nom?: string;
        employeur_adresse?: string;
        employeur_telephone?: string;
        employeur_email?: string;
      };
    }>(API_ENDPOINTS.DOSSIER_RELATIONS);

    if (response.data.success) {
      return response.data.relations;
    }
    throw new Error('Erreur récupération relations');
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur récupération relations';
    console.error('Erreur getRelations:', message);
    throw new Error(message);
  }
};

export interface Dependent {
  id: number;
  numero_unique: string;
  nom: string;
  prenom: string;
  lien_avec_responsable?: string;
  lien_avec_responsable_label?: string;
  photo_profil_url?: string;
}

export const getDependents = async (): Promise<Dependent[]> => {
  try {
    const response = await apiClient.get<{
      success: boolean;
      dependents: Dependent[];
    }>(API_ENDPOINTS.DOSSIER_DEPENDENTS);

    if (response.data.success) {
      return response.data.dependents;
    }
    throw new Error('Erreur récupération dependents');
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur récupération personnes à charge';
    console.error('Erreur getDependents:', message);
    throw new Error(message);
  }
};

export const addDependent = async (data: {
  numero_dossier: string;
  lien_avec_responsable: 'enfant' | 'conjoint' | 'parent' | 'frere_soeur' | 'autre';
}): Promise<Dependent> => {
  try {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      dependent: Dependent;
    }>(API_ENDPOINTS.DOSSIER_DEPENDENTS, data);

    if (response.data.success) {
      return response.data.dependent;
    }
    throw new Error(response.data.message);
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur ajout personne à charge';
    console.error('Erreur addDependent:', message);
    throw new Error(message);
  }
};

export const removeDependent = async (dependentId: number): Promise<void> => {
  try {
    const response = await apiClient.delete<{
      success: boolean;
      message: string;
    }>(API_ENDPOINTS.DOSSIER_DEPENDENTS, {
      data: { dependent_id: dependentId },
    });

    if (!response.data.success) {
      throw new Error(response.data.message);
    }
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur suppression personne à charge';
    console.error('Erreur removeDependent:', message);
    throw new Error(message);
  }
};

export interface SubscriptionStats {
  dependents_count: number;
  total_persons: number;
  monthly_price: number;
  monthly_total: number;
  currency: string;
  subscription_status: 'active' | 'inactive';
  subscription_end: string | null;
  libelle: string | null;
}

export const getSubscriptionStats = async (): Promise<SubscriptionStats> => {
  try {
    const response = await apiClient.get<{
      success: boolean;
      stats: SubscriptionStats;
    }>(API_ENDPOINTS.DOSSIER_SUBSCRIPTION_STATS);

    if (response.data.success) {
      return response.data.stats;
    }
    throw new Error('Erreur récupération stats');
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur récupération stats';
    console.error('Erreur getSubscriptionStats:', message);
    throw new Error(message);
  }
};

export interface ServiceMedical {
  id: number;
  nom: string;
  description: string | null;
  prix: number;
  type: string;
}

export interface ServiceRequest {
  id: number;
  service: string;
  service_type: string;
  prix: number;
  statut: string;
  notes: string | null;
  reponse: string | null;
  created_at: string;
  traite_le: string | null;
}

export interface ServiceRequestDetail {
  id: number;
  statut: string;
  notes: string | null;
  reponse: string | null;
  created_at: string;
  traite_le: string | null;
  service: {
    id: number;
    nom: string;
    type: string;
    prix: number;
  };
  client: {
    nom: string;
    email: string;
    phone: string | null;
  };
  dossier?: {
    id: number;
    numero: string;
    prenom: string;
    nom: string;
  };
  rendez_vous?: {
    date: string;
    lieu: string | null;
    adresse: string | null;
    status: string;
  };
  factures?: Array<{
    numero: string;
    montant: number;
    statut: string;
    date_echeance: string | null;
  }>;
  decisions?: Array<{
    type: string;
    motif: string | null;
    date: string;
  }>;
  pieces_jointes?: Array<{
    type: string;
    nom: string;
    url: string;
  }>;
}

export interface Dependent {
  id: number;
  nom: string;
  prenom: string;
  numero_unique: string;
}

export interface QuotaUsage {
  month: string;
  my_requests_count: number;
  my_requests_total: number;
  dependents_requests_count: number;
  dependents_requests_total: number;
  total_count: number;
  total_amount: number;
  currency: string;
  by_type: Record<string, { count: number; total: number }>;
}

export const getServices = async (): Promise<ServiceMedical[]> => {
  try {
    const response = await apiClient.get<{
      success: boolean;
      services: ServiceMedical[];
    }>(API_ENDPOINTS.SERVICES_LIST);

    if (response.data.success) {
      return response.data.services;
    }
    throw new Error('Erreur récupération services');
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur récupération services';
    console.error('Erreur getServices:', message);
    throw new Error(message);
  }
};

export const getServiceDependents = async (): Promise<Dependent[]> => {
  try {
    const response = await apiClient.get<{
      success: boolean;
      dependents: Dependent[];
    }>(API_ENDPOINTS.SERVICES_DEPENDENTS);

    if (response.data.success) {
      return response.data.dependents;
    }
    throw new Error('Erreur récupération dependents');
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur récupération dependents';
    console.error('Erreur getServiceDependents:', message);
    throw new Error(message);
  }
};

export const createServiceRequest = async (data: {
  service_id: number;
  dossier_medical_id?: number;
  notes?: string;
}): Promise<{ id: number; service: string; prix: number; statut: string }> => {
  try {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      demande: { id: number; service: string; prix: number; statut: string };
    }>(API_ENDPOINTS.SERVICES_REQUEST, data);

    if (response.data.success) {
      return response.data.demande;
    }
    throw new Error(response.data.message);
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur création demande';
    console.error('Erreur createServiceRequest:', message);
    throw new Error(message);
  }
};

export const getMyServiceRequests = async (): Promise<ServiceRequest[]> => {
  try {
    const response = await apiClient.get<{
      success: boolean;
      demandes: ServiceRequest[];
    }>(API_ENDPOINTS.SERVICES_MY_REQUESTS);

    if (response.data.success) {
      return response.data.demandes;
    }
    throw new Error('Erreur récupération demandes');
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur récupération demandes';
    console.error('Erreur getMyServiceRequests:', message);
    throw new Error(message);
  }
};

export const getQuotaUsage = async (): Promise<QuotaUsage> => {
  try {
    const response = await apiClient.get<{
      success: boolean;
      quota: QuotaUsage;
    }>(API_ENDPOINTS.SERVICES_QUOTA);

    if (response.data.success) {
      return response.data.quota;
    }
    throw new Error('Erreur récupération quota');
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur récupération quota';
    console.error('Erreur getQuotaUsage:', message);
    throw new Error(message);
  }
};

export const getServiceRequestDetail = async (id: number): Promise<ServiceRequestDetail> => {
  try {
    const response = await apiClient.get<{
      success: boolean;
      demande: ServiceRequestDetail;
    }>(`/services/request/${id}`);

    if (response.data.success) {
      return response.data.demande;
    }
    throw new Error('Erreur récupération détail');
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur récupération détail';
    console.error('Erreur getServiceRequestDetail:', message);
    throw new Error(message);
  }
};

export interface RendezVous {
  id: number;
  date: string;
  date_formatted: string;
  service: string;
  professionnel: string;
  statut: string;
  mode: string;
  motif: string | null;
}

export const getMyRendezVous = async (): Promise<RendezVous[]> => {
  try {
    const response = await apiClient.get<{
      success: boolean;
      rendezvous: RendezVous[];
    }>(API_ENDPOINTS.RENDEZVOUS);

    if (response.data.success) {
      return response.data.rendezvous;
    }
    throw new Error('Erreur récupération rendez-vous');
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur récupération rendez-vous';
    console.error('Erreur getMyRendezVous:', message);
    throw new Error(message);
  }
};

export interface AppNotification {
  id: number;
  type: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  read: boolean;
  created_at: string;
}

export const registerDeviceToken = async (token: string, platform: string): Promise<void> => {
  try {
    await apiClient.post(API_ENDPOINTS.NOTIFICATIONS_REGISTER, { token, platform });
  } catch (error: any) {
    console.error('Erreur registerDeviceToken:', error.response?.data?.message);
  }
};

export const getNotifications = async (): Promise<{ notifications: AppNotification[]; unread_count: number }> => {
  try {
    const response = await apiClient.get<{
      success: boolean;
      notifications: AppNotification[];
      unread_count: number;
    }>(API_ENDPOINTS.NOTIFICATIONS_LIST);

    if (response.data.success) {
      return {
        notifications: response.data.notifications,
        unread_count: response.data.unread_count,
      };
    }
    throw new Error('Erreur récupération notifications');
  } catch (error: any) {
    const message = error.response?.data?.message || 'Erreur récupération notifications';
    console.error('Erreur getNotifications:', message);
    throw new Error(message);
  }
};

export const markNotificationRead = async (id: number): Promise<void> => {
  try {
    await apiClient.patch(`/notifications/${id}/read`);
  } catch (error: any) {
    console.error('Erreur markNotificationRead:', error.response?.data?.message);
  }
};

export default apiClient;
