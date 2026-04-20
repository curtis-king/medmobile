/**
 * Écran d'Accueil (Home Screen)
 * Page d'accueil MEDCONNECT après connexion
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { logout, getMe, getSubscriptionStats, getDossier, getQuotaUsage, getNotifications, SubscriptionStats, Dossier, QuotaUsage } from '../services/authService';
import { getUser as getStoredUser, saveUser as saveStoredUser } from '../services/storageService';
import type { User } from '../services/authService';
import { API_BASE_URL } from '../config/index';

const COLORS = {
  primary: '#0D9488',
  primaryDark: '#0F766E',
  white: '#FFFFFF',
  textDark: '#1F2937',
  textLight: '#6B7280',
  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  cardBg: '#FFFFFF',
  inputBg: '#F3F4F6',
};

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscriptionStats, setSubscriptionStats] = useState<SubscriptionStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [quotaUsage, setQuotaUsage] = useState<QuotaUsage | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const loadUser = async () => {
      try {
        console.log('Chargement utilisateur depuis API...');
        const userData = await getMe();
        console.log('User API:', userData.name, userData.email);
        setUser(userData);
      } catch (e) {
        console.error('Erreur getMe:', e);
        console.log('Tentative user local...');
        const localUser = await getStoredUser();
        if (localUser) {
          console.log('User local:', localUser.name);
          setUser(localUser);
        } else {
          console.log('Pas de user trouvé');
        }
      } finally {
        setLoading(false);
      }
    };

    loadUser();

    const loadStats = async () => {
      try {
        const stats = await getSubscriptionStats();
        setSubscriptionStats(stats);
      } catch (e) {
        console.error('Erreur stats:', e);
      } finally {
        setStatsLoading(false);
      }
    };

    loadStats();

    const loadDossier = async () => {
      try {
        const d = await getDossier();
        setDossier(d);
      } catch (e) {
        console.error('Erreur dossier:', e);
      }
    };

    loadDossier();

    const loadQuota = async () => {
      try {
        const quota = await getQuotaUsage();
        setQuotaUsage(quota);
      } catch (e) {
        console.error('Erreur quota:', e);
      }
    };

    loadQuota();

    const loadNotifications = async () => {
      try {
        const notifs = await getNotifications();
        setUnreadNotifications(notifs.unread_count);
      } catch (e) {
        console.error('Erreur notifications:', e);
      }
    };

    loadNotifications();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Voulez-vous vraiment vous déconnecter?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnecter',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await logout();
              router.push('/');
            } catch {
              Alert.alert('Erreur', 'Impossible de se déconnecter');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loaderText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerSection}>
        <View style={styles.avatarContainer}>
          {(dossier?.photo_url || dossier?.photo_profil_url) ? (
            <Image
              source={{ uri: dossier.photo_url || dossier.photo_profil_url }}
              style={styles.avatarImage}
            />
          ) : (
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={36} color={COLORS.primaryDark} />
            </View>
          )}
        </View>
        <Text style={styles.userName}>{user?.name || 'Utilisateur'}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
          <TouchableOpacity
            style={styles.notificationBell}
            onPress={() => router.push('/(main)/notifications' as any)}
          >
            <Ionicons name="notifications" size={22} color={COLORS.white} />
            {unreadNotifications > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </Text>
              </View>
            )}
          </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {user && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="person" size={20} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Informations</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{user.email}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Rôle</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>{user.role}</Text>
              </View>
            </View>

            {user.phone && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Téléphone</Text>
                <Text style={styles.infoValue}>{user.phone}</Text>
              </View>
            )}
          </View>
        )}

        {subscriptionStats && (
          <View style={styles.statsCard}>
            <View style={styles.statsCardHeader}>
              <Ionicons name="card" size={20} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Abonnement</Text>
              <View style={[
                styles.statusBadge,
                subscriptionStats.subscription_status === 'active' ? styles.statusBadgeActive : styles.statusBadgeInactive
              ]}>
                <Text style={styles.statusBadgeText}>
                  {subscriptionStats.subscription_status === 'active' ? 'Actif' : 'Inactif'}
                </Text>
              </View>
            </View>

            {subscriptionStats.libelle && (
              <Text style={styles.subscriptionLibelle}>{subscriptionStats.libelle}</Text>
            )}

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Personnes</Text>
                <Text style={styles.statValue}>{subscriptionStats.total_persons}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>À charge</Text>
                <Text style={styles.statValue}>{subscriptionStats.dependents_count}</Text>
              </View>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total mensuel</Text>
              <Text style={styles.totalValue}>
                {subscriptionStats.monthly_total.toFixed(0)} {subscriptionStats.currency}
              </Text>
            </View>

            {subscriptionStats.subscription_end && (
              <Text style={styles.expiryText}>
                Expire le {new Date(subscriptionStats.subscription_end).toLocaleDateString('fr-FR')}
              </Text>
)}
        </View>
        )}

        {quotaUsage && quotaUsage.total_count > 0 && (
          <View style={styles.quotaCard}>
            <View style={styles.quotaCardHeader}>
              <Ionicons name="pulse" size={20} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Consommation du mois</Text>
              <Text style={styles.quotaMonth}>{quotaUsage.month}</Text>
            </View>

            <View style={styles.quotaStats}>
              <View style={styles.quotaStat}>
                <Text style={styles.quotaStatNumber}>{quotaUsage.total_count}</Text>
                <Text style={styles.quotaStatLabel}>Services</Text>
              </View>
              <View style={styles.quotaDivider} />
              <View style={styles.quotaStat}>
                <Text style={styles.quotaStatNumber}>{quotaUsage.total_amount.toFixed(0)}</Text>
                <Text style={styles.quotaStatLabel}>Fcfa</Text>
              </View>
            </View>

            <View style={styles.quotaDetails}>
              {quotaUsage.my_requests_count > 0 && (
                <Text style={styles.quotaDetailText}>
                  Mes demandes: {quotaUsage.my_requests_count} ({quotaUsage.my_requests_total.toFixed(0)} Fcfa)
                </Text>
              )}
              {quotaUsage.dependents_requests_count > 0 && (
                <Text style={styles.quotaDetailText}>
                  Personnes à charge: {quotaUsage.dependents_requests_count} ({quotaUsage.dependents_requests_total.toFixed(0)} Fcfa)
                </Text>
              )}
            </View>
          </View>
        )}

        <TouchableOpacity
          style={styles.servicesButton}
          onPress={() => router.push('/(main)/appointments' as any)}
        >
          <View style={[styles.servicesButtonIcon, { backgroundColor: '#3B82F6' }]}>
            <Ionicons name="calendar" size={24} color={COLORS.white} />
          </View>
          <View style={styles.servicesButtonContent}>
            <Text style={styles.servicesButtonTitle}>Mes Rendez-vous</Text>
            <Text style={styles.servicesButtonSubtitle}>Voir le calendrier</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textLight} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.servicesButton}
          onPress={() => router.push('/(main)/services' as any)}
        >
          <View style={styles.servicesButtonIcon}>
            <Ionicons name="medical" size={24} color={COLORS.white} />
          </View>
          <View style={styles.servicesButtonContent}>
            <Text style={styles.servicesButtonTitle}>Mes Services</Text>
            <Text style={styles.servicesButtonSubtitle}>Demander un service à domicile</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textLight} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.servicesButton}
          onPress={() => router.push('/(main)/services-history' as any)}
        >
          <View style={[styles.servicesButtonIcon, { backgroundColor: COLORS.warning }]}>
            <Ionicons name="time" size={24} color={COLORS.white} />
          </View>
          <View style={styles.servicesButtonContent}>
            <Text style={styles.servicesButtonTitle}>Historique</Text>
            <Text style={styles.servicesButtonSubtitle}>Voir mes demandes de services</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textLight} />
        </TouchableOpacity>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="cloud-done" size={20} color={COLORS.success} />
            <Text style={styles.cardTitle}>Connexion</Text>
          </View>
          <View style={styles.statusRow}>
            <View style={styles.statusIndicator} />
            <Text style={styles.statusText}>Connecté</Text>
          </View>
          <Text style={styles.apiUrl}>{API_BASE_URL}</Text>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} size="small" />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={20} color={COLORS.white} />
              <Text style={styles.logoutButtonText}>Se déconnecter</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.inputBg,
  },
  headerSection: {
    backgroundColor: COLORS.primaryDark,
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    position: 'relative',
  },
  notificationBell: {
    position: 'absolute',
    top: 50,
    right: 20,
    padding: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: COLORS.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  avatarContainer: {
    marginBottom: 12,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
  },
  userEmail: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 30,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
  },
  loaderText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.textLight,
  },
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputBg,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textDark,
    marginLeft: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputBg,
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.textDark,
    fontWeight: '500',
  },
  roleBadge: {
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleBadgeText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 12,
    textTransform: 'capitalize',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.success,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.success,
  },
  apiUrl: {
    fontSize: 12,
    color: COLORS.textLight,
    fontFamily: 'monospace',
  },
  logoutButton: {
    backgroundColor: COLORS.error,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: COLORS.error,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  logoutButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  statsCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  statsCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    marginLeft: 'auto',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusBadgeActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  statusBadgeInactive: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  subscriptionLibelle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.inputBg,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
  },
  expiryText: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 12,
    textAlign: 'center',
  },
  quotaCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  quotaCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  quotaMonth: {
    marginLeft: 'auto',
    fontSize: 12,
    color: COLORS.textLight,
    backgroundColor: COLORS.inputBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  quotaStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  quotaStat: {
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  quotaStatNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.primary,
  },
  quotaStatLabel: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
  },
  quotaDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.inputBg,
  },
  quotaDetails: {
    borderTopWidth: 1,
    borderTopColor: COLORS.inputBg,
    paddingTop: 12,
  },
  quotaDetailText: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  servicesButton: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  servicesButtonIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  servicesButtonContent: {
    flex: 1,
    marginLeft: 14,
  },
  servicesButtonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  servicesButtonSubtitle: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
  },
});