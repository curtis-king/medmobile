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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getMyRendezVous, RendezVous } from '../services/authService';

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

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

export default function AppointmentsScreen() {
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedRdv, setSelectedRdv] = useState<RendezVous | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  useEffect(() => {
    loadRendezVous();
  }, []);

  const loadRendezVous = async () => {
    try {
      const data = await getMyRendezVous();
      setRendezVous(data);
    } catch (error) {
      console.error('Error loading rendez-vous:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadRendezVous();
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: (Date | null)[] = [];

    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getRdvForDate = (date: Date) => {
    return rendezVous.filter((rdv) => {
      const rdvDate = new Date(rdv.date);
      return rdvDate.toDateString() === date.toDateString();
    });
  };

  const goToPrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      en_attente: COLORS.warning,
      accepte: COLORS.success,
      confirme: COLORS.success,
      annule: COLORS.error,
      realise: COLORS.primary,
    };
    return colors[status] || COLORS.textLight;
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      en_attente: 'En attente',
      accepte: 'Accepté',
      confirme: 'Confirmé',
      annule: 'Annulé',
      realise: 'Réalisé',
    };
    return labels[status] || status;
  };

  const days = getDaysInMonth(currentDate);

  const upcomingRdv = rendezVous
    .filter((rdv) => new Date(rdv.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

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
        <Text style={styles.title}>Mes rendez-vous</Text>
        <Text style={styles.subtitle}>{rendezVous.length} rendez-vous</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
      >
        <View style={styles.calendar}>
          <View style={styles.monthHeader}>
            <TouchableOpacity onPress={goToPrevMonth} style={styles.monthNav}>
              <Ionicons name="chevron-back" size={24} color={COLORS.textDark} />
            </TouchableOpacity>
            <Text style={styles.monthTitle}>
              {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
            </Text>
            <TouchableOpacity onPress={goToNextMonth} style={styles.monthNav}>
              <Ionicons name="chevron-forward" size={24} color={COLORS.textDark} />
            </TouchableOpacity>
          </View>

          <View style={styles.daysHeader}>
            {DAYS.map((day) => (
              <Text key={day} style={styles.dayLabel}>{day}</Text>
            ))}
          </View>

          <View style={styles.daysGrid}>
            {days.map((day, index) => {
              if (!day) return <View key={`empty-${index}`} style={styles.dayCell} />;

              const rdvs = getRdvForDate(day);
              const isSelected = selectedDate?.toDateString() === day.toDateString();
              const isToday = day.toDateString() === new Date().toDateString();

              return (
                <TouchableOpacity
                  key={day.toISOString()}
                  style={[
                    styles.dayCell,
                    isSelected && styles.dayCellSelected,
                    isToday && !isSelected && styles.dayCellToday,
                  ]}
                  onPress={() => setSelectedDate(day)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isSelected && styles.dayTextSelected,
                      isToday && !isSelected && styles.dayTextToday,
                    ]}
                  >
                    {day.getDate()}
                  </Text>
                  {rdvs.length > 0 && (
                    <View style={styles.rdvIndicator} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>À venir</Text>
          {upcomingRdv.length > 0 ? (
            upcomingRdv.map((rdv) => (
              <TouchableOpacity
                key={rdv.id}
                style={styles.rdvCard}
                onPress={() => {
                  setSelectedRdv(rdv);
                  setDetailModalVisible(true);
                }}
              >
                <View style={styles.rdvIcon}>
                  <Ionicons name="calendar" size={20} color={COLORS.primary} />
                </View>
                <View style={styles.rdvInfo}>
                  <Text style={styles.rdvService}>{rdv.service}</Text>
                  <Text style={styles.rdvPro}>{rdv.professionnel}</Text>
                  <Text style={styles.rdvDate}>{rdv.date_formatted}</Text>
                </View>
                <View style={[styles.rdvStatus, { backgroundColor: getStatusColor(rdv.statut) + '20' }]}>
                  <Text style={[styles.rdvStatusText, { color: getStatusColor(rdv.statut) }]}>
                    {getStatusLabel(rdv.statut)}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar-outline" size={40} color={COLORS.textLight} />
              <Text style={styles.emptyText}>Aucun rendez-vous à venir</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <Modal visible={detailModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Détails</Text>
              <TouchableOpacity onPress={() => setDetailModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            {selectedRdv && (
              <ScrollView>
                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Service</Text>
                  <Text style={styles.detailText}>{selectedRdv.service}</Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Professionnel</Text>
                  <Text style={styles.detailText}>{selectedRdv.professionnel}</Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Date</Text>
                  <Text style={styles.detailText}>{selectedRdv.date_formatted}</Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Mode</Text>
                  <Text style={styles.detailText}>{selectedRdv.mode === 'distant' ? 'À distance' : 'En présentiel'}</Text>
                </View>

                {selectedRdv.motif && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Motif</Text>
                    <Text style={styles.detailText}>{selectedRdv.motif}</Text>
                  </View>
                )}

                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Statut</Text>
                  <View style={[styles.rdvStatus, { backgroundColor: getStatusColor(selectedRdv.statut) + '20' }]}>
                    <Text style={[styles.rdvStatusText, { color: getStatusColor(selectedRdv.statut) }]}>
                      {getStatusLabel(selectedRdv.statut)}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity style={styles.closeModalButton} onPress={() => setDetailModalVisible(false)}>
                  <Text style={styles.closeModalText}>Fermer</Text>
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
  scrollView: {
    flex: 1,
    marginTop: 16,
    paddingHorizontal: 16,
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
  calendar: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthNav: {
    padding: 8,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  daysHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
  },
  dayCellSelected: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
  },
  dayCellToday: {
    backgroundColor: COLORS.primary + '20',
    borderRadius: 20,
  },
  dayText: {
    fontSize: 14,
    color: COLORS.textDark,
  },
  dayTextSelected: {
    color: COLORS.white,
    fontWeight: '600',
  },
  dayTextToday: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  rdvIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
    marginTop: 2,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 12,
  },
  rdvCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rdvIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rdvInfo: {
    flex: 1,
    marginLeft: 12,
  },
  rdvService: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  rdvPro: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
  },
  rdvDate: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 2,
  },
  rdvStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  rdvStatusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 8,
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
  detailSection: {
    marginBottom: 16,
  },
  detailSectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textLight,
    marginBottom: 4,
  },
  detailText: {
    fontSize: 15,
    color: COLORS.textDark,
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