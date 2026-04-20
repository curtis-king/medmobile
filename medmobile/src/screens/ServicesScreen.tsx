import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  getServices,
  getServiceDependents,
  createServiceRequest,
  ServiceMedical,
  Dependent,
} from '../services/authService';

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

const SERVICE_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  prise_rendez_vous: 'calendar-outline',
  teleconsultation: 'videocam-outline',
  demande_examen: 'flask-outline',
  prelevement_domicile: 'water-outline',
  livraison_medicament: 'medical-outline',
  hospitalisation_domicile: 'bed-outline',
  consultation: 'person-outline',
  prescription: 'document-text-outline',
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

export default function ServicesScreen() {
  const [services, setServices] = useState<ServiceMedical[]>([]);
  const [filteredServices, setFilteredServices] = useState<ServiceMedical[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceMedical | null>(null);
  const [dependents, setDependents] = useState<Dependent[]>([]);
  const [selectedDependent, setSelectedDependent] = useState<Dependent | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    loadServices();
    loadDependents();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredServices(services);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredServices(
        services.filter(
          (s) =>
            s.nom.toLowerCase().includes(query) ||
            s.type.toLowerCase().includes(query) ||
            s.description?.toLowerCase().includes(query)
        )
      );
    }
  }, [searchQuery, services]);

  const loadServices = async () => {
    try {
      const data = await getServices();
      setServices(data);
      setFilteredServices(data);
    } catch (error) {
      console.error('Error loading services:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDependents = async () => {
    try {
      const data = await getServiceDependents();
      setDependents(data);
    } catch (error) {
      console.error('Error loading dependents:', error);
    }
  };

  const handleRequest = async () => {
    if (!selectedService) return;

    setSubmitting(true);
    try {
      await createServiceRequest({
        service_id: selectedService.id,
        dossier_medical_id: selectedDependent?.id,
        notes: notes.trim() || undefined,
      });
      Alert.alert('Succès', 'Votre demande a été soumise avec succès!');
      setShowModal(false);
      setSelectedService(null);
      setSelectedDependent(null);
      setNotes('');
      router.push('/(main)/services-history' as any);
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const openRequestModal = (service: ServiceMedical) => {
    setSelectedService(service);
    setSelectedDependent(null);
    setNotes('');
    setShowModal(true);
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      prise_rendez_vous: '#3B82F6',
      teleconsultation: '#8B5CF6',
      demande_examen: '#F59E0B',
      prelevement_domicile: '#06B6D4',
      livraison_medicament: '#10B981',
      hospitalisation_domicile: '#EF4444',
      consultation: '#0D9488',
      prescription: '#6366F1',
    };
    return colors[type] || COLORS.primary;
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
        <Text style={styles.title}>Mes Services</Text>
        <Text style={styles.subtitle}>Choisissez un service et faites votre demande</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={COLORS.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un service..."
          placeholderTextColor={COLORS.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={COLORS.textLight} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.servicesGrid}>
          {filteredServices.map((service) => (
            <TouchableOpacity
              key={service.id}
              style={styles.serviceCard}
              onPress={() => openRequestModal(service)}
            >
              <View style={[styles.serviceIcon, { backgroundColor: getTypeColor(service.type) + '20' }]}>
                <Ionicons
                  name={SERVICE_ICONS[service.type] || 'medical'}
                  size={28}
                  color={getTypeColor(service.type)}
                />
              </View>
              <Text style={styles.serviceName} numberOfLines={2}>
                {service.nom}
              </Text>
              <View style={styles.serviceTypeBadge}>
                <Text style={[styles.serviceTypeText, { color: getTypeColor(service.type) }]}>
                  {SERVICE_TYPE_LABELS[service.type] || service.type}
                </Text>
              </View>
              <Text style={styles.servicePrice}>{service.prix.toFixed(0)} Fcfa</Text>
            </TouchableOpacity>
          ))}
        </View>

        {filteredServices.length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons name="search" size={48} color={COLORS.textLight} />
            <Text style={styles.emptyText}>Aucun service trouvé</Text>
          </View>
        )}
      </ScrollView>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Demande de service</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            {selectedService && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.selectedServiceCard}>
                  <View style={[styles.serviceIcon, { backgroundColor: getTypeColor(selectedService.type) + '20' }]}>
                    <Ionicons
                      name={SERVICE_ICONS[selectedService.type] || 'medical'}
                      size={24}
                      color={getTypeColor(selectedService.type)}
                    />
                  </View>
                  <View style={styles.selectedServiceInfo}>
                    <Text style={styles.selectedServiceName}>{selectedService.nom}</Text>
                    <Text style={styles.selectedServicePrice}>{selectedService.prix.toFixed(0)} Fcfa</Text>
                  </View>
                </View>

                <Text style={styles.modalLabel}>Pour qui?</Text>
                <View style={styles.optionsContainer}>
                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      !selectedDependent && styles.optionButtonActive,
                    ]}
                    onPress={() => setSelectedDependent(null)}
                  >
                    <Ionicons
                      name="person"
                      size={20}
                      color={!selectedDependent ? COLORS.white : COLORS.textLight}
                    />
                    <Text
                      style={[
                        styles.optionText,
                        !selectedDependent && styles.optionTextActive,
                      ]}
                    >
                      Pour moi
                    </Text>
                  </TouchableOpacity>

                  {dependents.map((dep) => (
                    <TouchableOpacity
                      key={dep.id}
                      style={[
                        styles.optionButton,
                        selectedDependent?.id === dep.id && styles.optionButtonActive,
                      ]}
                      onPress={() => setSelectedDependent(dep)}
                    >
                      <Ionicons
                        name="people"
                        size={20}
                        color={selectedDependent?.id === dep.id ? COLORS.white : COLORS.textLight}
                      />
                      <Text
                        style={[
                          styles.optionText,
                          selectedDependent?.id === dep.id && styles.optionTextActive,
                        ]}
                      >
                        {dep.prenom} {dep.nom}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.modalLabel}>Notes (optionnel)</Text>
                <TextInput
                  style={styles.notesInput}
                  placeholder="Ajouter des informations..."
                  placeholderTextColor={COLORS.textLight}
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={3}
                />

                <TouchableOpacity
                  style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                  onPress={handleRequest}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator size="small" color={COLORS.white} />
                  ) : (
                    <>
                      <Ionicons name="send" size={18} color={COLORS.white} />
                      <Text style={styles.submitButtonText}> Soumettre la demande</Text>
                    </>
                  )}
                </TouchableOpacity>
              </ScrollView>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginTop: -20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: COLORS.textDark,
  },
  scrollView: {
    flex: 1,
    marginTop: 16,
    paddingHorizontal: 16,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  serviceIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  serviceTypeBadge: {
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  serviceTypeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  servicePrice: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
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
  selectedServiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  selectedServiceInfo: {
    marginLeft: 12,
    flex: 1,
  },
  selectedServiceName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  selectedServicePrice: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 10,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: COLORS.inputBg,
    marginBottom: 8,
  },
  optionButtonActive: {
    backgroundColor: COLORS.primary,
  },
  optionText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginLeft: 8,
  },
  optionTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  notesInput: {
    backgroundColor: COLORS.inputBg,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: COLORS.textDark,
    textAlignVertical: 'top',
    marginBottom: 20,
    minHeight: 80,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
