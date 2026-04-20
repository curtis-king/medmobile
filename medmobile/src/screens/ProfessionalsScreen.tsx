/**
 * Écran Professionnels (Professionals Screen)
 * Liste des professionnels de santé
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  primary: '#0D9488',
  primaryDark: '#0F766E',
  secondary: '#0891B2',
  white: '#FFFFFF',
  textDark: '#1F2937',
  textLight: '#6B7280',
  success: '#10B981',
  warning: '#F59E0B',
  inputBg: '#F3F4F6',
};

interface Professional {
  id: number;
  name: string;
  specialty: string;
  experience: string;
  rating: number;
  phone?: string;
  address?: string;
  avatar?: string;
}

export default function ProfessionalsScreen() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [filteredProfessionals, setFilteredProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const loadProfessionals = async () => {
      try {
        const mockProfessionals: Professional[] = [
          {
            id: 1,
            name: 'Dr. Jean Dupont',
            specialty: 'Médecin Généraliste',
            experience: '15 ans',
            rating: 4.8,
            phone: '+33 6 XX XX XX XX',
            address: '123 Rue de la Santé, 75000 Paris',
          },
          {
            id: 2,
            name: 'Dr. Marie Martin',
            specialty: 'Dentiste',
            experience: '10 ans',
            rating: 4.9,
            phone: '+33 6 XX XX XX XX',
            address: '456 Avenue des Dents, 75001 Paris',
          },
          {
            id: 3,
            name: 'Dr. Pierre Bernard',
            specialty: 'Cardiologue',
            experience: '20 ans',
            rating: 4.7,
            phone: '+33 6 XX XX XX XX',
            address: '789 Boulevard du Coeur, 75002 Paris',
          },
          {
            id: 4,
            name: 'Dr. Sophie Laurent',
            specialty: 'Dermatologue',
            experience: '12 ans',
            rating: 4.6,
            phone: '+33 6 XX XX XX XX',
            address: '321 Rue de la Peau, 75003 Paris',
          },
          {
            id: 5,
            name: 'Dr. Luc Moreau',
            specialty: 'Orthopédiste',
            experience: '18 ans',
            rating: 4.8,
            phone: '+33 6 XX XX XX XX',
            address: '654 Chemin des Os, 75004 Paris',
          },
        ];

        setProfessionals(mockProfessionals);
        setFilteredProfessionals(mockProfessionals);
      } catch {
        console.error('Erreur chargement professionnels');
      } finally {
        setLoading(false);
      }
    };

    loadProfessionals();
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredProfessionals(professionals);
      return;
    }

    const filtered = professionals.filter(
      (prof) =>
        prof.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prof.specialty.toLowerCase().includes(searchTerm.toLowerCase())
    );

    setFilteredProfessionals(filtered);
  }, [searchTerm, professionals]);

  const renderProfessional = ({ item }: { item: Professional }) => (
    <TouchableOpacity style={styles.professionalCard}>
      <View style={styles.cardContent}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.specialty}>{item.specialty}</Text>
          <View style={styles.experienceRow}>
            <Ionicons name="time-outline" size={12} color={COLORS.textLight} />
            <Text style={styles.experience}> {item.experience}</Text>
          </View>

          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={12} color={COLORS.warning} />
            <Text style={styles.stars}> {item.rating}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.callButton}>
          <Ionicons name="call" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {item.phone && (
        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Ionicons name="call-outline" size={14} color={COLORS.textLight} />
            <Text style={styles.detailText}> {item.phone}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={14} color={COLORS.textLight} />
            <Text style={styles.detailText}> {item.address}</Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loaderText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Ionicons name="people" size={28} color={COLORS.white} />
        </View>
        <Text style={styles.title}>Professionnels</Text>
        <Text style={styles.subtitle}>Trouvez un professionnel de santé</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color={COLORS.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder="Chercher par nom ou spécialité..."
          value={searchTerm}
          onChangeText={setSearchTerm}
          placeholderTextColor={COLORS.textLight}
        />
      </View>

      <View style={styles.resultsInfo}>
        <Text style={styles.resultsText}>
          {filteredProfessionals.length} professionnel
          {filteredProfessionals.length !== 1 ? 's' : ''} trouvé
          {filteredProfessionals.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <FlatList
        data={filteredProfessionals}
        renderItem={renderProfessional}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search" size={40} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>Aucun résultat</Text>
            <Text style={styles.emptySubtitle}>
              Aucun professionnel ne correspond à votre recherche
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
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: COLORS.primaryDark,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: -15,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    fontSize: 15,
    color: COLORS.textDark,
  },
  resultsInfo: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  resultsText: {
    fontSize: 13,
    color: COLORS.textLight,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  professionalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '700',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 2,
  },
  specialty: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  experienceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  experience: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stars: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.warning,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  details: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.inputBg,
    gap: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 12,
    color: COLORS.textLight,
    marginLeft: 6,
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
