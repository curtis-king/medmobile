/**
 * Écran Frais (Fees Screen)
 * Liste des frais médicaux
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { User } from '../services/authService';
import { getUser } from '../services/storageService';

const COLORS = {
  primary: '#0D9488',
  primaryDark: '#0F766E',
  white: '#FFFFFF',
  textDark: '#1F2937',
  textLight: '#6B7280',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  inputBg: '#F3F4F6',
};

interface Frais {
  id: number;
  name: string;
  amount: number;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  type: string;
}

export default function FraisScreen() {
  const [frais, setFrais] = useState<Frais[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFrais = async () => {
      try {
        const userData = await getUser();
        setUser(userData);

        const mockFrais: Frais[] = [
          {
            id: 1,
            name: 'Consultation',
            amount: 50,
            date: '2026-04-15',
            status: 'approved',
            type: 'consultation',
          },
          {
            id: 2,
            name: 'Visite',
            amount: 75,
            date: '2026-04-10',
            status: 'pending',
            type: 'visite',
          },
          {
            id: 3,
            name: 'Traitement',
            amount: 120,
            date: '2026-04-05',
            status: 'approved',
            type: 'traitement',
          },
        ];

        setFrais(mockFrais);
      } catch {
        console.error('Erreur chargement frais');
      } finally {
        setLoading(false);
      }
    };

    loadFrais();
  }, []);

  const renderFrais = ({ item }: { item: Frais }) => (
    <View style={styles.fraisCard}>
      <View style={styles.fraisHeader}>
        <View style={styles.fraisTitleRow}>
          <Ionicons name="document-text" size={20} color={COLORS.primary} />
          <Text style={styles.fraisName}>{item.name}</Text>
        </View>
        <Text style={styles.fraisAmount}>{item.amount} Fcfa</Text>
      </View>

      <View style={styles.fraisDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.textLight} />
          <Text style={styles.fraisDate}>
            {' '}
            {new Date(item.date).toLocaleDateString('fr-FR')}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="pricetag-outline" size={14} color={COLORS.textLight} />
          <Text style={styles.fraisType}> {item.type}</Text>
        </View>
      </View>

      <View style={styles.fraisFooter}>
        <View
          style={[
            styles.statusBadge,
            item.status === 'approved' && styles.statusApproved,
            item.status === 'pending' && styles.statusPending,
            item.status === 'rejected' && styles.statusRejected,
          ]}
        >
          {item.status === 'approved' && (
            <>
              <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
              <Text style={[styles.statusText, { color: COLORS.success }]}>
                {' '}
                Approuvé
              </Text>
            </>
          )}
          {item.status === 'pending' && (
            <>
              <Ionicons name="time-outline" size={14} color={COLORS.warning} />
              <Text style={[styles.statusText, { color: COLORS.warning }]}>
                {' '}
                En attente
              </Text>
            </>
          )}
          {item.status === 'rejected' && (
            <>
              <Ionicons name="close-circle" size={14} color={COLORS.error} />
              <Text style={[styles.statusText, { color: COLORS.error }]}> Rejeté</Text>
            </>
          )}
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loaderText}>Chargement...</Text>
      </View>
    );
  }

  const totalAmount = frais.reduce((sum, f) => sum + f.amount, 0);
  const approvedAmount = frais
    .filter((f) => f.status === 'approved')
    .reduce((sum, f) => sum + f.amount, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Ionicons name="wallet" size={28} color={COLORS.white} />
        </View>
        <Text style={styles.title}>Mes Frais</Text>
        <Text style={styles.subtitle}>{user?.name || 'Utilisateur'}</Text>
      </View>

      <View style={styles.statsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.stats}
        >
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{frais.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: COLORS.primary }]}>
              {totalAmount} Fcfa
            </Text>
            <Text style={styles.statLabel}>Montant</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: COLORS.success }]}>
              {approvedAmount} Fcfa
            </Text>
            <Text style={styles.statLabel}>Approuvés</Text>
          </View>
        </ScrollView>
      </View>

      <FlatList
        data={frais}
        renderItem={renderFrais}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt" size={40} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>Aucun frais</Text>
            <Text style={styles.emptySubtitle}>
              Vous n&apos;avez aucun frais enregistré
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.inputBg,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.textLight,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 30,
    backgroundColor: COLORS.primaryDark,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.white,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 4,
  },
  statsContainer: {
    backgroundColor: COLORS.white,
    marginTop: -15,
    marginHorizontal: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  stats: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  statCard: {
    backgroundColor: COLORS.inputBg,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    minWidth: 100,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    gap: 12,
  },
  fraisCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  fraisHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  fraisTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fraisName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
    marginLeft: 8,
  },
  fraisAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  fraisDetails: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 16,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputBg,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fraisDate: {
    fontSize: 12,
    color: COLORS.textLight,
    marginLeft: 4,
  },
  fraisType: {
    fontSize: 12,
    color: COLORS.textLight,
    marginLeft: 4,
  },
  fraisFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.inputBg,
  },
  statusApproved: {
    backgroundColor: '#D1FAE5',
  },
  statusPending: {
    backgroundColor: '#FEF3C7',
  },
  statusRejected: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textLight,
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 4,
  },
});
