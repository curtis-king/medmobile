import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getMyServiceRequests, getServiceRequestDetail, ServiceRequest, ServiceRequestDetail } from '../services/authService';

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

const SERVICE_TYPE_LABELS: Record<string, string> = {
  prise_rendez_vous: 'Rendez-vous',
  teleconsultation: 'Téléconsultation',
  demande_examen: 'Examen',
  prelevement_domicile: 'Prélèvement',
  livraison_medicament: 'Livraison',
  hospitalisation_domicile: 'HAD',
  consultation: 'Consultation',
  prescription: 'Prescription',
};

export default function ServicesHistoryScreen() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'en_attente' | 'valide' | 'rejete' | 'termine'>('all');
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<ServiceRequestDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const data = await getMyServiceRequests();
      setRequests(data);
    } catch (error) {
      console.error('Error loading requests:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadRequests();
  };

  const openDetail = async (requestId: number) => {
    setDetailLoading(true);
    setDetailModalVisible(true);
    try {
      const detail = await getServiceRequestDetail(requestId);
      setSelectedDetail(detail);
    } catch (error) {
      console.error('Error loading detail:', error);
    } finally {
      setDetailLoading(false);
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (filter === 'all') return true;
    return r.statut === filter;
  });

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      en_attente: COLORS.warning,
      en_cours: '#3B82F6',
      valide: COLORS.success,
      rejete: COLORS.error,
      termine: COLORS.primary,
    };
    return colors[status] || COLORS.textLight;
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      en_attente: 'En attente',
      en_cours: 'En cours',
      valide: 'Validé',
      rejete: 'Rejeté',
      termine: 'Terminé',
    };
    return labels[status] || status;
  };

  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.statut === 'en_attente').length,
    validated: requests.filter((r) => r.statut === 'valide').length,
    completed: requests.filter((r) => r.statut === 'termine').length,
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loaderText}>Chargement...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Historique</Text>
        <Text style={styles.subtitle}>Vos demandes de services</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: COLORS.primaryDark + '20' }]}>
          <Ionicons name="list" size={24} color={COLORS.primaryDark} />
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: COLORS.warning + '20' }]}>
          <Ionicons name="time" size={24} color={COLORS.warning} />
          <Text style={styles.statNumber}>{stats.pending}</Text>
          <Text style={styles.statLabel}>En attente</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: COLORS.success + '20' }]}>
          <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
          <Text style={styles.statNumber}>{stats.validated}</Text>
          <Text style={styles.statLabel}>Validés</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {[
          { key: 'all', label: 'Tous' },
          { key: 'en_attente', label: 'En attente' },
          { key: 'valide', label: 'Validés' },
          { key: 'termine', label: 'Terminés' },
          { key: 'rejete', label: 'Rejetés' },
        ].map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[
              styles.filterButton,
              filter === item.key && styles.filterButtonActive,
            ]}
            onPress={() => setFilter(item.key as any)}
          >
            <Text
              style={[
                styles.filterText,
                filter === item.key && styles.filterTextActive,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
      >
        {filteredRequests.length > 0 ? (
          filteredRequests.map((request) => (
            <View key={request.id} style={styles.requestCard}>
              <View style={styles.requestHeader}>
                <View style={styles.requestIcon}>
                  <Ionicons name="medical" size={20} color={COLORS.primary} />
                </View>
                <View style={styles.requestInfo}>
                  <Text style={styles.requestService}>{request.service}</Text>
                  <Text style={styles.requestType}>
                    {SERVICE_TYPE_LABELS[request.service_type] || request.service_type}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(request.statut) + '20' },
                  ]}
                >
                  <Text style={[styles.statusText, { color: getStatusColor(request.statut) }]}>
                    {getStatusLabel(request.statut)}
                  </Text>
                </View>
              </View>

              <View style={styles.requestDetails}>
                <View style={styles.requestDetail}>
                  <Ionicons name="calendar-outline" size={14} color={COLORS.textLight} />
                  <Text style={styles.requestDetailText}>
                    {new Date(request.created_at).toLocaleDateString('fr-FR')}
                  </Text>
                </View>
                <View style={styles.requestDetail}>
                  <Ionicons name="cash-outline" size={14} color={COLORS.textLight} />
                  <Text style={styles.requestDetailText}>{request.prix.toFixed(0)} Fcfa</Text>
                </View>
              </View>

              {request.notes && (
                <View style={styles.notesContainer}>
                  <Text style={styles.notesLabel}>Notes:</Text>
                  <Text style={styles.notesText}>{request.notes}</Text>
                </View>
              )}

              {request.reponse && (
                <View style={[styles.notesContainer, { backgroundColor: COLORS.success + '10' }]}>
                  <Text style={[styles.notesLabel, { color: COLORS.success }]}>Réponse:</Text>
                  <Text style={styles.notesText}>{request.reponse}</Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.detailButton}
                onPress={() => openDetail(request.id)}
              >
                <Ionicons name="eye-outline" size={16} color={COLORS.primary} />
                <Text style={styles.detailButtonText}>Voir les détails</Text>
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={48} color={COLORS.textLight} />
            <Text style={styles.emptyText}>Aucune demande</Text>
          </View>
        )}
      </ScrollView>

      <Modal visible={detailModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Détails de la demande</Text>
              <TouchableOpacity onPress={() => setDetailModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            {detailLoading ? (
              <View style={styles.modalLoader}>
                <ActivityIndicator size="large" color={COLORS.primary} />
              </View>
            ) : selectedDetail ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Service</Text>
                  <Text style={styles.detailText}>{selectedDetail.service.nom}</Text>
                  <Text style={styles.detailPrice}>{selectedDetail.service.prix.toFixed(0)} Fcfa</Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Statut</Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedDetail.statut) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(selectedDetail.statut) }]}>
                      {getStatusLabel(selectedDetail.statut)}
                    </Text>
                  </View>
                </View>

                {selectedDetail.client && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Client</Text>
                    <Text style={styles.detailText}>{selectedDetail.client.nom}</Text>
                    <Text style={styles.detailText}>{selectedDetail.client.email}</Text>
                  </View>
                )}

                {selectedDetail.rendez_vous && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Rendez-vous</Text>
                    <Text style={styles.detailText}>
                      {new Date(selectedDetail.rendez_vous.date).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                    {selectedDetail.rendez_vous.lieu && (
                      <Text style={styles.detailText}>{selectedDetail.rendez_vous.lieu}</Text>
                    )}
                    <View style={[styles.statusBadge, { backgroundColor: selectedDetail.rendez_vous.status === 'confirme' ? COLORS.success + '20' : COLORS.primary + '20', marginTop: 8 }]}>
                      <Text style={[styles.statusText, { color: selectedDetail.rendez_vous.status === 'confirme' ? COLORS.success : COLORS.primary }]}>
                        {selectedDetail.rendez_vous.status === 'confirme' ? 'Confirmé' : 'Planifié'}
                      </Text>
                    </View>
                  </View>
                )}

                {selectedDetail.factures && selectedDetail.factures.length > 0 && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Factures</Text>
                    {selectedDetail.factures.map((facture, index) => (
                      <View key={index} style={styles.factureCard}>
                        <View style={styles.factureHeader}>
                          <Text style={styles.factureNumber}>{facture.numero}</Text>
                          <View style={[styles.statusBadge, { backgroundColor: facture.statut === 'paye' ? COLORS.success + '20' : COLORS.warning + '20' }]}>
                            <Text style={[styles.statusText, { color: facture.statut === 'paye' ? COLORS.success : COLORS.warning }]}>
                              {facture.statut === 'paye' ? 'Payé' : 'En attente'}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.factureAmount}>{facture.montant.toFixed(0)} Fcfa</Text>
                      </View>
                    ))}
                  </View>
                )}

                {selectedDetail.decisions && selectedDetail.decisions.length > 0 && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Historique</Text>
                    {selectedDetail.decisions.map((decision, index) => (
                      <View key={index} style={styles.decisionItem}>
                        <Text style={styles.decisionDate}>
                          {new Date(decision.date).toLocaleDateString('fr-FR')}
                        </Text>
                        <Text style={styles.decisionType}>{decision.type}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {selectedDetail.pieces_jointes && selectedDetail.pieces_jointes.length > 0 && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Pièces jointes</Text>
                    {selectedDetail.pieces_jointes.map((piece, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.pieceJointeItem}
                        onPress={() => Linking.openURL(piece.url)}
                      >
                        <Ionicons name="document-attach" size={20} color={COLORS.primary} />
                        <View style={styles.pieceJointeInfo}>
                          <Text style={styles.pieceJointeName}>{piece.nom}</Text>
                          <Text style={styles.pieceJointeType}>{piece.type}</Text>
                        </View>
                        <Ionicons name="download-outline" size={18} color={COLORS.primary} />
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                <TouchableOpacity
                  style={styles.closeModalButton}
                  onPress={() => setDetailModalVisible(false)}
                >
                  <Text style={styles.closeModalText}>Fermer</Text>
                </TouchableOpacity>
              </ScrollView>
            ) : (
              <View style={styles.modalLoader}>
                <Text style={styles.emptyText}>Impossible de charger les détails</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.inputBg,
  },
  header: {
    backgroundColor: COLORS.primaryDark,
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.white,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: -20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textDark,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  filterScroll: {
    maxHeight: 50,
    marginTop: 16,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: 14,
    color: COLORS.textLight,
    fontWeight: '500',
  },
  filterTextActive: {
    color: COLORS.white,
  },
  scrollView: {
    flex: 1,
    marginTop: 16,
    paddingHorizontal: 16,
  },
  requestCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  requestIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  requestInfo: {
    flex: 1,
    marginLeft: 12,
  },
  requestService: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  requestType: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  requestDetails: {
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.inputBg,
    gap: 20,
  },
  requestDetail: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  requestDetailText: {
    fontSize: 13,
    color: COLORS.textLight,
    marginLeft: 6,
  },
  notesContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: COLORS.inputBg,
    borderRadius: 8,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textLight,
    marginBottom: 4,
  },
  notesText: {
    fontSize: 13,
    color: COLORS.textDark,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.textLight,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.textLight,
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: COLORS.primary + '10',
    borderRadius: 8,
    gap: 6,
  },
  detailButtonText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  modalLoader: {
    padding: 40,
    alignItems: 'center',
  },
  detailSection: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputBg,
  },
  detailSectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textLight,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  detailText: {
    fontSize: 15,
    color: COLORS.textDark,
    marginBottom: 4,
  },
  detailPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 4,
  },
  factureCard: {
    backgroundColor: COLORS.inputBg,
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  factureHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  factureNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  factureAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  decisionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputBg,
  },
  decisionDate: {
    fontSize: 13,
    color: COLORS.textLight,
  },
  decisionType: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textDark,
    textTransform: 'capitalize',
  },
  pieceJointeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: COLORS.inputBg,
    borderRadius: 10,
    marginBottom: 8,
    gap: 12,
  },
  pieceJointeInfo: {
    flex: 1,
  },
  pieceJointeName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  pieceJointeType: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  closeModalButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 20,
  },
  closeModalText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
