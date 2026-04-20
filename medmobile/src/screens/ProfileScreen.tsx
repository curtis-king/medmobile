/**
 * Écran Profil - Gestion du profil utilisateur  
 * Permet à l'utilisateur de voir et modifier ses informations
 */

import React, { useState, useEffect } from 'react';
import {
  View,                  // Conteneur principal
  Text,                  // Affichage de texte
  TouchableOpacity,      // Bouton tactile
  StyleSheet,            // Styles
  ScrollView,            // Zone scrollable
  TextInput,             // Champ de saisie
  ActivityIndicator,     // Spinner de chargement
  Alert,                 // Alertes
  Platform,
} from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';           // Icônes
import { useRouter } from 'expo-router';                // Navigation
import { getUser } from '../services/storageService';  // Récupère l'utilisateur
import { logout, updateProfile } from '../services/authService'; // Auth
import type { User } from '../services/authService';   // Type User

// Palette de couleurs utilisée dans cet écran
const COLORS = {
  primary: '#0D9488',      // Teal
  primaryDark: '#0F766E',  
  secondary: '#0891B2',    
  white: '#FFFFFF',
  textDark: '#1F2937',
  textLight: '#6B7280',
  success: '#10B981',
  error: '#EF4444',
  inputBg: '#F3F4F6',
};

export default function ProfileScreen() {
  // États du composant
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [quartier, setQuartier] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const router = useRouter();

  // Charge le profil utilisateur au montage du composant
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const userData = await getUser();
        if (userData) {
          setUser(userData);
          setName(userData.name || '');
          setEmail(userData.email || '');
          setPhone(userData.phone || '');
          setCity(userData.city || '');
          setQuartier(userData.quartier || '');
          setAddress(userData.address || '');
          setLatitude(userData.latitude || null);
          setLongitude(userData.longitude || null);
        }
      } catch {
        console.error('Erreur chargement profil');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  // Sauvegarde les modifications du profil
  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Erreur', 'Le nom est requis');
      return;
    }
    setSaving(true);
    try {
      const updatedUser = await updateProfile({
        name, phone, city, quartier, address, latitude, longitude,
      });
      setUser(updatedUser);
      setIsEditing(false);
      Alert.alert('Succès', 'Profil mis à jour');
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Impossible de sauvegarder');
    } finally {
      setSaving(false);
    }
  };

  // Obtenir la position actuelle
  const getCurrentLocation = async () => {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission refusée', 'Veuillez autoriser l\'accès à votre position');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setLatitude(location.coords.latitude);
      setLongitude(location.coords.longitude);
      Alert.alert('Succès', 'Position récupérée ! Sauvegardez pour enregistrer.');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de récupérer la position');
    } finally {
      setLoadingLocation(false);
    }
  };

  // Gère la déconnexion
  const handleLogout = () => {
    Alert.alert('Déconnexion', 'Êtes-vous sûr?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Déconnecter',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
            router.push('/');
          } catch {
            Alert.alert('Erreur', 'Impossible de se déconnecter');
          }
        },
      },
    ]);
  };

  // Écran de chargement
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loaderText}>Chargement...</Text>
      </View>
    );
  }

  // Interface principale
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.avatarButton}
          onPress={() => !isEditing && setIsEditing(true)}
        >
          <View style={styles.avatar}>
            <Ionicons name="person" size={32} color={COLORS.primary} />
          </View>
          <View style={styles.editBadge}>
            <Ionicons name="pencil" size={12} color={COLORS.white} />
          </View>
        </TouchableOpacity>
        <Text style={styles.title}>{user?.name || 'Mon Profil'}</Text>
        <Text style={styles.role}>{user?.email}</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Formulaire */}
        <View style={styles.form}>
          {/* Champ Nom */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Ionicons name="person-outline" size={16} color={COLORS.textLight} />
              <Text style={styles.label}>Nom</Text>
            </View>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              editable={isEditing}
              placeholder="Votre nom"
              placeholderTextColor={COLORS.textLight}
            />
          </View>

          {/* Champ Email */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Ionicons name="mail-outline" size={16} color={COLORS.textLight} />
              <Text style={styles.label}>Email</Text>
            </View>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              editable={isEditing}
              placeholder="votre@email.com"
              keyboardType="email-address"
              placeholderTextColor={COLORS.textLight}
            />
          </View>

          {/* Champ Téléphone */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Ionicons name="call-outline" size={16} color={COLORS.textLight} />
              <Text style={styles.label}>Téléphone</Text>
            </View>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              editable={isEditing}
              placeholder="+242 6 XX XX XX XX"
              keyboardType="phone-pad"
              placeholderTextColor={COLORS.textLight}
            />
          </View>

          {/* Champ Ville */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Ionicons name="location-outline" size={16} color={COLORS.textLight} />
              <Text style={styles.label}>Ville</Text>
            </View>
            <TextInput
              style={styles.input}
              value={city}
              onChangeText={setCity}
              editable={isEditing}
              placeholder="Votre ville"
              placeholderTextColor={COLORS.textLight}
            />
          </View>

          {/* Champ Quartier */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Ionicons name="home-outline" size={16} color={COLORS.textLight} />
              <Text style={styles.label}>Quartier</Text>
            </View>
            <TextInput
              style={styles.input}
              value={quartier}
              onChangeText={setQuartier}
              editable={isEditing}
              placeholder="Votre quartier"
              placeholderTextColor={COLORS.textLight}
            />
          </View>

          {/* Champ Adresse */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Ionicons name="navigate-outline" size={16} color={COLORS.textLight} />
              <Text style={styles.label}>Adresse</Text>
            </View>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={address}
              onChangeText={setAddress}
              editable={isEditing}
              placeholder="Votre adresse"
              multiline
              numberOfLines={3}
              placeholderTextColor={COLORS.textLight}
            />
          </View>

          {/* Coordonnées GPS */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Ionicons name="location-outline" size={16} color={COLORS.textLight} />
              <Text style={styles.label}>Position GPS</Text>
            </View>
            {latitude && longitude ? (
              <View style={styles.locationBox}>
                <Text style={styles.locationText}>Lat: {latitude.toFixed(6)}</Text>
                <Text style={styles.locationText}>Lon: {longitude.toFixed(6)}</Text>
              </View>
            ) : (
              <Text style={styles.noLocationText}>Position non définie</Text>
            )}
            <TouchableOpacity
              style={[styles.locationButton, loadingLocation && styles.buttonDisabled]}
              onPress={getCurrentLocation}
              disabled={loadingLocation}
            >
              {loadingLocation ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <>
                  <Ionicons name="locate" size={18} color={COLORS.white} />
                  <Text style={styles.buttonText}>
                    {latitude ? 'Actualiser position' : 'Obtenir position'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Boutons d'action */}
        <View style={styles.buttonGroup}>
          {!isEditing ? (
            <TouchableOpacity
              style={[styles.button, styles.buttonPrimary]}
              onPress={() => setIsEditing(true)}
            >
              <Ionicons name="create-outline" size={18} color={COLORS.white} />
              <Text style={styles.buttonText}> Modifier</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                style={[styles.button, styles.buttonSuccess, saving && styles.buttonDisabled]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={COLORS.white} />
                ) : (
                  <>
                    <Ionicons name="save-outline" size={18} color={COLORS.white} />
                    <Text style={styles.buttonText}> Sauvegarder</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.buttonSecondary]}
                onPress={() => setIsEditing(false)}
              >
                <Ionicons name="close-outline" size={18} color={COLORS.white} />
                <Text style={styles.buttonText}> Annuler</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity style={[styles.button, styles.buttonDanger]} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color={COLORS.white} />
            <Text style={styles.buttonText}> Déconnecter</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

// Définition des styles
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
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: COLORS.primaryDark,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatarButton: {
    position: 'relative',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
    marginTop: 12,
  },
  role: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  form: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textLight,
    marginLeft: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.inputBg,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.textDark,
    backgroundColor: COLORS.inputBg,
  },
  textArea: {
    paddingVertical: 12,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  locationBox: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  locationText: {
    fontSize: 14,
    color: COLORS.textDark,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  noLocationText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 12,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: COLORS.secondary,
  },
  buttonGroup: {
    marginTop: 20,
    gap: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 10,
  },
  buttonPrimary: {
    backgroundColor: COLORS.primary,
  },
  buttonSuccess: {
    backgroundColor: COLORS.success,
  },
  buttonSecondary: {
    backgroundColor: COLORS.textLight,
  },
  buttonDanger: {
    backgroundColor: COLORS.error,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 15,
    marginLeft: 6,
  },
});