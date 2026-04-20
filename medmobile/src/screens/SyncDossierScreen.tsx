/**
 * Écran Dossier Médical
 * Affiche les informations complètes du dossier médical avec possibilité de modifier
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { syncDossier, getDossier, updateDossier, uploadPhoto, getRelations, declarePersonneACharge, declareEmployeur, declareStandalone, getDependents, addDependent, removeDependent, Dependent, Dossier } from '../services/authService';
import { API_BASE_URL } from '../config/index';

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

export default function SyncDossierScreen() {
  const [numeroDossier, setNumeroDossier] = useState('');
  const [loading, setLoading] = useState(false);
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [loadingDossier, setLoadingDossier] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [showRelations, setShowRelations] = useState(false);
  const [relationsLoading, setRelationsLoading] = useState(false);
  const [relations, setRelations] = useState<{
    est_personne_a_charge: boolean;
    lien_avec_responsable?: string;
    lien_avec_responsable_label?: string;
    employeur_nom?: string;
    employeur_adresse?: string;
    employeur_telephone?: string;
    employeur_email?: string;
  } | null>(null);

  const [formData, setFormData] = useState({
    telephone: '',
    adresse: '',
    groupe_sanguin: '',
    allergies: '',
    maladies_chroniques: '',
    traitements_en_cours: '',
    antecedents_familiaux: '',
    antecedents_personnels: '',
    contact_urgence_nom: '',
    contact_urgence_telephone: '',
    contact_urgence_relation: '',
  });

  const [relationForm, setRelationForm] = useState({
    lien_avec_responsable: 'enfant' as 'enfant' | 'conjoint' | 'parent' | 'frere_soeur' | 'autre',
    employeur_nom: '',
    employeur_adresse: '',
    employeur_telephone: '',
    employeur_email: '',
  });

  const [dependents, setDependents] = useState<Dependent[]>([]);
  const [showAddDependent, setShowAddDependent] = useState(false);
  const [addDependentLoading, setAddDependentLoading] = useState(false);
  const [addDependentForm, setAddDependentForm] = useState({
    numero_dossier: '',
    lien_avec_responsable: 'enfant' as 'enfant' | 'conjoint' | 'parent' | 'frere_soeur' | 'autre',
  });

  useEffect(() => {
    loadDossier();
    loadRelations();
    loadDependents();
  }, []);

  const loadDossier = async () => {
    setLoadingDossier(true);
    try {
      const d = await getDossier();
      setDossier(d);
    } catch {
      setDossier(null);
    } finally {
      setLoadingDossier(false);
    }
  };

  const handleUploadPhoto = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission requise', 'Veuillez autoriser l\'accès à la galerie photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setLoading(true);
      try {
        const photoUri = result.assets[0].uri;
        const result2 = await uploadPhoto(photoUri);
        setDossier((prev) => prev ? { ...prev, photo_profil_path: result2.photo_url, photo_url: result2.photo_url } : null);
        Alert.alert('Succès', 'Photo de profil mise à jour!');
      } catch (error: any) {
        Alert.alert('Erreur', error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSync = async () => {
    const numero = numeroDossier.trim();
    if (!numero) {
      Alert.alert('Erreur', 'Veuillez entrer votre numéro de dossier');
      return;
    }

    setLoading(true);
    try {
      const d = await syncDossier(numero);
      setDossier(d);
      Alert.alert('Succès', 'Dossier médical lié avec succès!');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setLoading(false);
    }
  };

  const openEdit = () => {
    if (dossier) {
      setFormData({
        telephone: dossier.telephone || '',
        adresse: dossier.adresse || '',
        groupe_sanguin: dossier.groupe_sanguin || '',
        allergies: dossier.allergies || '',
        maladies_chroniques: dossier.maladies_chroniques || '',
        traitements_en_cours: dossier.traitements_en_cours || '',
        antecedents_familiaux: dossier.antecedents_familiaux || '',
        antecedents_personnels: dossier.antecedents_personnels || '',
        contact_urgence_nom: dossier.contact_urgence_nom || '',
        contact_urgence_telephone: dossier.contact_urgence_telephone || '',
        contact_urgence_relation: dossier.contact_urgence_relation || '',
      });
      setShowEdit(true);
    }
  };

  const handleSaveEdit = async () => {
    setEditLoading(true);
    try {
      const updated = await updateDossier(formData);
      const newDossier = { ...dossier, ...updated } as Dossier;
      setDossier(newDossier);
      setShowEdit(false);
      Alert.alert('Succès', 'Informations sauvegardées!');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setEditLoading(false);
    }
  };

  const loadRelations = async () => {
    try {
      const r = await getRelations();
      setRelations(r);
    } catch {
      setRelations(null);
    }
  };

  const openRelations = () => {
    setRelationForm({
      lien_avec_responsable: (relations?.lien_avec_responsable as any) || 'enfant',
      employeur_nom: relations?.employeur_nom || '',
      employeur_adresse: relations?.employeur_adresse || '',
      employeur_telephone: relations?.employeur_telephone || '',
      employeur_email: relations?.employeur_email || '',
    });
    setShowRelations(true);
  };

  const handleDeclarePersonneACharge = async () => {
    setRelationsLoading(true);
    try {
      await declarePersonneACharge({
        lien_avec_responsable: relationForm.lien_avec_responsable,
      });
      await loadRelations();
      setShowRelations(false);
      Alert.alert('Succès', 'Déclaration enregistrée!');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setRelationsLoading(false);
    }
  };

  const handleDeclareEmployeur = async () => {
    if (!relationForm.employeur_nom.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer le nom de l\'employeur');
      return;
    }
    setRelationsLoading(true);
    try {
      await declareEmployeur({
        employeur_nom: relationForm.employeur_nom,
        employeur_adresse: relationForm.employeur_adresse,
        employeur_telephone: relationForm.employeur_telephone,
        employeur_email: relationForm.employeur_email,
      });
      await loadRelations();
      setShowRelations(false);
      Alert.alert('Succès', 'Employeur enregistré!');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setRelationsLoading(false);
    }
  };

  const handleDeclareStandalone = async () => {
    setRelationsLoading(true);
    try {
      await declareStandalone();
      await loadRelations();
      setShowRelations(false);
      Alert.alert('Succès', 'Statut indépendant enregistré!');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setRelationsLoading(false);
    }
  };

  const loadDependents = async () => {
    try {
      const deps = await getDependents();
      setDependents(deps);
    } catch {
      setDependents([]);
    }
  };

  const handleAddDependent = async () => {
    if (!addDependentForm.numero_dossier.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer le numéro de dossier');
      return;
    }
    setAddDependentLoading(true);
    try {
      await addDependent({
        numero_dossier: addDependentForm.numero_dossier,
        lien_avec_responsable: addDependentForm.lien_avec_responsable,
      });
      await loadDependents();
      setShowAddDependent(false);
      setAddDependentForm({ numero_dossier: '', lien_avec_responsable: 'enfant' });
      Alert.alert('Succès', 'Personne à charge ajoutée!');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setAddDependentLoading(false);
    }
  };

  const handleRemoveDependent = async (dependentId: number) => {
    Alert.alert(
      'Confirmer',
      'Voulez-vous supprimer cette personne à charge?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeDependent(dependentId);
              await loadDependents();
              Alert.alert('Succès', 'Personne à charge supprimée');
            } catch (error: any) {
              Alert.alert('Erreur', error.message);
            }
          },
        },
      ]
    );
  };

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (loadingDossier) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loaderText}>Chargement...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.photoButton} onPress={handleUploadPhoto}>
            {(dossier?.photo_url || dossier?.photo_profil_url) ? (
              <Image source={{ uri: dossier.photo_url || dossier.photo_profil_url }} style={styles.photoImage} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Ionicons name="camera" size={24} color={COLORS.white} />
              </View>
            )}
            <View style={styles.photoEditBadge}>
              <Ionicons name="pencil" size={10} color={COLORS.white} />
            </View>
          </TouchableOpacity>
          <Text style={styles.title}>Mon Dossier Médical</Text>
        </View>

        <View style={styles.content}>
          {dossier ? (
            <View>
              <View style={styles.statusCard}>
                <View style={styles.statusIcon}>
                  <Ionicons
                    name={dossier.actif ? 'checkmark-circle' : 'close-circle'}
                    size={28}
                    color={dossier.actif ? COLORS.success : COLORS.error}
                  />
                </View>
                <View style={styles.statusInfo}>
                  <Text style={styles.statusTitle}>
                    {dossier.actif ? 'Dossier Actif' : 'Dossier Inactif'}
                  </Text>
                  <Text style={styles.statusSubtitle}>N° {dossier.numero_unique}</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.editButton} onPress={openEdit}>
                <Ionicons name="create" size={18} color={COLORS.white} />
                <Text style={styles.editButtonText}> Modifier</Text>
              </TouchableOpacity>

              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Informations Personnelles</Text>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Nom</Text>
                  <Text style={styles.infoValue}>{dossier.nom}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Prénom</Text>
                  <Text style={styles.infoValue}>{dossier.prenom}</Text>
                </View>

                {dossier.date_naissance && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Date de naissance</Text>
                    <Text style={styles.infoValue}>{dossier.date_naissance}</Text>
                  </View>
                )}

                {dossier.sexe && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Sexe</Text>
                    <Text style={styles.infoValue}>
                      {dossier.sexe === 'M' ? 'Masculin' : 'Féminin'}
                    </Text>
                  </View>
                )}

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Téléphone</Text>
                  <Text style={styles.infoValue}>{dossier.telephone || '-'}</Text>
                </View>

                {dossier.adresse && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Adresse</Text>
                    <Text style={styles.infoValue}>{dossier.adresse}</Text>
                  </View>
                )}
              </View>

              {(dossier.groupe_sanguin || dossier.allergies || dossier.maladies_chroniques || dossier.traitements_en_cours) && (
                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>Informations Médicales</Text>

                  {dossier.groupe_sanguin && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Groupe sanguin</Text>
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{dossier.groupe_sanguin}</Text>
                      </View>
                    </View>
                  )}

                  {dossier.allergies && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Allergies</Text>
                      <Text style={[styles.infoValue, styles.multilineValue]}>{dossier.allergies}</Text>
                    </View>
                  )}

                  {dossier.maladies_chroniques && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Maladies chroniques</Text>
                      <Text style={[styles.infoValue, styles.multilineValue]}>{dossier.maladies_chroniques}</Text>
                    </View>
                  )}

                  {dossier.traitements_en_cours && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Traitements</Text>
                      <Text style={[styles.infoValue, styles.multilineValue]}>{dossier.traitements_en_cours}</Text>
                    </View>
                  )}
                </View>
              )}

              {(dossier.contact_urgence_nom || dossier.contact_urgence_telephone) && (
                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>Contact d'Urgence</Text>

                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Nom</Text>
                    <Text style={styles.infoValue}>{dossier.contact_urgence_nom || '-'}</Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Téléphone</Text>
                    <Text style={styles.infoValue}>{dossier.contact_urgence_telephone || '-'}</Text>
                  </View>

                  <View style={[styles.infoRow, styles.noBorder]}>
                    <Text style={styles.infoLabel}>Relation</Text>
                    <Text style={styles.infoValue}>{dossier.contact_urgence_relation || '-'}</Text>
                  </View>
                </View>
              )}

              <View style={[styles.card, styles.statusCard]}>
                <View style={styles.statusCardHeader}>
                  <View style={styles.statusCardIcon}>
                    <Ionicons name="card-outline" size={22} color={COLORS.primary} />
                  </View>
                  <Text style={styles.statusCardTitle}>Mon Statut</Text>
                  <TouchableOpacity onPress={openRelations}>
                    <Ionicons name="chevron-forward" size={22} color={COLORS.textLight} />
                  </TouchableOpacity>
                </View>

                <View style={styles.statusCardContent}>
                  {relations?.employeur_nom ? (
                    <View style={styles.statusItem}>
                      <Ionicons name="business" size={18} color={COLORS.primary} />
                      <View style={styles.statusItemText}>
                        <Text style={styles.statusItemLabel}>Employeur</Text>
                        <Text style={styles.statusItemValue}>{relations.employeur_nom}</Text>
                      </View>
                    </View>
                  ) : relations?.est_personne_a_charge ? (
                    <View style={styles.statusItem}>
                      <Ionicons name="people" size={18} color={COLORS.primary} />
                      <View style={styles.statusItemText}>
                        <Text style={styles.statusItemLabel}>Personne à charge</Text>
                        <Text style={styles.statusItemValue}>{relations.lien_avec_responsable_label || relations.lien_avec_responsable}</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.statusItem}>
                      <Ionicons name="person" size={18} color={COLORS.primary} />
                      <View style={styles.statusItemText}>
                        <Text style={styles.statusItemLabel}>Indépendant</Text>
                        <Text style={styles.statusItemValue}>Compte personnel</Text>
                      </View>
                    </View>
                  )}
                </View>
              </View>
              {(!relations?.est_personne_a_charge && dependents.length > 0) && (
                <View style={styles.statusDependents}>
                  <Text style={styles.statusDependentsTitle}>Mes personnes à charge ({dependents.length})</Text>
                  {dependents.map((dep) => (
                    <TouchableOpacity
                      key={dep.id}
                      style={styles.statusDependentItem}
                      onPress={() => handleRemoveDependent(dep.id)}
                    >
                      <View style={styles.statusDependentAvatar}>
                        <Ionicons name="person" size={14} color={COLORS.primary} />
                      </View>
                      <Text style={styles.statusDependentName}>{dep.prenom} {dep.nom}</Text>
                      <Text style={styles.statusDependentRelation}>{dep.lien_avec_responsable_label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          ) : (
            <View style={styles.card}>
              <View style={styles.emptyIcon}>
                <Ionicons name="document-text-outline" size={48} color={COLORS.textLight} />
              </View>
              <Text style={styles.emptyTitle}>Aucun dossier lié</Text>
              <Text style={styles.emptySubtitle}>
                Entrez votre numéro de dossier médical pour synchroniser votre compte avec votre dossier existant.
              </Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Numéro de dossier</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: DM-2024-00001"
                  value={numeroDossier}
                  onChangeText={setNumeroDossier}
                  placeholderTextColor={COLORS.textLight}
                  autoCapitalize="characters"
                />
              </View>

              <TouchableOpacity
                style={[styles.syncButton, loading && styles.syncButtonDisabled]}
                onPress={handleSync}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={COLORS.white} />
                ) : (
                  <>
                    <Ionicons name="sync" size={18} color={COLORS.white} />
                    <Text style={styles.syncButtonText}> Synchroniser</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      <Modal visible={showEdit} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowEdit(false)}>
              <Ionicons name="close" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Compléter le Dossier</Text>
            <TouchableOpacity onPress={handleSaveEdit} disabled={editLoading}>
              {editLoading ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <Ionicons name="checkmark" size={24} color={COLORS.white} />
              )}
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Coordonnées</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Téléphone</Text>
                <TextInput
                  style={styles.input}
                  value={formData.telephone}
                  onChangeText={(v) => updateField('telephone', v)}
                  placeholder="+33 6 XX XX XX XX"
                  keyboardType="phone-pad"
                  placeholderTextColor={COLORS.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Adresse</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.adresse}
                  onChangeText={(v) => updateField('adresse', v)}
                  placeholder="Votre adresse complète"
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={COLORS.textLight}
                />
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Groupe Sanguin</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Groupe sanguin</Text>
                <TextInput
                  style={styles.input}
                  value={formData.groupe_sanguin}
                  onChangeText={(v) => updateField('groupe_sanguin', v)}
                  placeholder="Ex: A+, O-, B+"
                  autoCapitalize="characters"
                  placeholderTextColor={COLORS.textLight}
                />
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Informations Médicales</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Allergies</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.allergies}
                  onChangeText={(v) => updateField('allergies', v)}
                  placeholder="Liste des allergies..."
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={COLORS.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Maladies chroniques</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.maladies_chroniques}
                  onChangeText={(v) => updateField('maladies_chroniques', v)}
                  placeholder="Diabète, hypertension..."
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={COLORS.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Traitements en cours</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.traitements_en_cours}
                  onChangeText={(v) => updateField('traitements_en_cours', v)}
                  placeholder="Médicaments..."
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={COLORS.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Antécédents familiaux</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.antecedents_familiaux}
                  onChangeText={(v) => updateField('antecedents_familiaux', v)}
                  placeholder="Maladies héréditaires..."
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={COLORS.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Antécédents personnels</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.antecedents_personnels}
                  onChangeText={(v) => updateField('antecedents_personnels', v)}
                  placeholder="Vos maladies précédentes..."
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={COLORS.textLight}
                />
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Contact d'Urgence</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nom du contact</Text>
                <TextInput
                  style={styles.input}
                  value={formData.contact_urgence_nom}
                  onChangeText={(v) => updateField('contact_urgence_nom', v)}
                  placeholder="Nom de la personne"
                  placeholderTextColor={COLORS.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Téléphone</Text>
                <TextInput
                  style={styles.input}
                  value={formData.contact_urgence_telephone}
                  onChangeText={(v) => updateField('contact_urgence_telephone', v)}
                  placeholder="+33 6 XX XX XX XX"
                  keyboardType="phone-pad"
                  placeholderTextColor={COLORS.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Relation</Text>
                <TextInput
                  style={styles.input}
                  value={formData.contact_urgence_relation}
                  onChangeText={(v) => updateField('contact_urgence_relation', v)}
                  placeholder="Conjoint, père, mère..."
                  placeholderTextColor={COLORS.textLight}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.saveButton, editLoading && styles.saveButtonDisabled]}
              onPress={handleSaveEdit}
              disabled={editLoading}
            >
              {editLoading ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <>
                  <Ionicons name="save" size={18} color={COLORS.white} />
                  <Text style={styles.saveButtonText}> Sauvegarder</Text>
                </>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={showRelations} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowRelations(false)}>
              <Ionicons name="close" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Déclarer mon statut</Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.relationSectionTitle}>Choisir votre situation</Text>

            <TouchableOpacity
              style={[styles.relationOption, !relations?.employeur_nom && relations?.est_personne_a_charge === false && styles.relationOptionActive]}
              onPress={handleDeclareStandalone}
              disabled={relationsLoading}
            >
              <View style={styles.relationOptionContent}>
                <Ionicons name="person" size={24} color={COLORS.primary} />
                <View style={styles.relationOptionText}>
                  <Text style={styles.relationOptionTitle}>Indépendant</Text>
                  <Text style={styles.relationOptionDesc}>Je paie moi-même mon abonnement</Text>
                </View>
              </View>
              {!relations?.employeur_nom && relations?.est_personne_a_charge === false && (
                <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.relationOption, relations?.employeur_nom && styles.relationOptionActive]}
              onPress={() => {}}
              disabled={true}
            >
              <View style={styles.relationOptionContent}>
                <Ionicons name="business" size={24} color={COLORS.primary} />
                <View style={styles.relationOptionText}>
                  <Text style={styles.relationOptionTitle}>Employeur</Text>
                  <Text style={styles.relationOptionDesc}>Mon employeur prend en charge</Text>
                </View>
              </View>
              {relations?.employeur_nom && (
                <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
              )}
            </TouchableOpacity>

            {relations?.employeur_nom && (
              <View style={styles.employeurForm}>
                <Text style={styles.employeurFormTitle}>Informations employeur</Text>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Nom de l'entreprise</Text>
                  <TextInput
                    style={styles.input}
                    value={relationForm.employeur_nom}
                    onChangeText={(v) => setRelationForm((prev) => ({ ...prev, employeur_nom: v }))}
                    placeholder="Nom de l'entreprise"
                    placeholderTextColor={COLORS.textLight}
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Adresse</Text>
                  <TextInput
                    style={styles.input}
                    value={relationForm.employeur_adresse}
                    onChangeText={(v) => setRelationForm((prev) => ({ ...prev, employeur_adresse: v }))}
                    placeholder="Adresse de l'entreprise"
                    placeholderTextColor={COLORS.textLight}
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Téléphone</Text>
                  <TextInput
                    style={styles.input}
                    value={relationForm.employeur_telephone}
                    onChangeText={(v) => setRelationForm((prev) => ({ ...prev, employeur_telephone: v }))}
                    placeholder="Téléphone"
                    keyboardType="phone-pad"
                    placeholderTextColor={COLORS.textLight}
                  />
                </View>
                <TouchableOpacity
                  style={[styles.saveButton, relationsLoading && styles.saveButtonDisabled]}
                  onPress={handleDeclareEmployeur}
                  disabled={relationsLoading}
                >
                  {relationsLoading ? (
                    <ActivityIndicator size="small" color={COLORS.white} />
                  ) : (
                    <>
                      <Ionicons name="save" size={18} color={COLORS.white} />
                      <Text style={styles.saveButtonText}> Sauvegarder</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity
              style={[styles.relationOption, relations?.est_personne_a_charge && !relations?.employeur_nom && styles.relationOptionActive]}
              onPress={() => {}}
              disabled={true}
            >
              <View style={styles.relationOptionContent}>
                <Ionicons name="people" size={24} color={COLORS.primary} />
                <View style={styles.relationOptionText}>
                  <Text style={styles.relationOptionTitle}>Personne à charge</Text>
                  <Text style={styles.relationOptionDesc}>Je suis dépendant d'un responsable</Text>
                </View>
              </View>
              {relations?.est_personne_a_charge && !relations?.employeur_nom && (
                <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
              )}
            </TouchableOpacity>

            {!relations?.est_personne_a_charge && (
              <TouchableOpacity
                style={styles.employeurForm}
                onPress={() => setShowAddDependent(true)}
              >
                <View style={styles.employeurFormInline}>
                  <Ionicons name="person-add-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.employeurFormInlineText}>Ajouter une personne à charge</Text>
                </View>
              </TouchableOpacity>
            )}

            {relations?.est_personne_a_charge && !relations?.employeur_nom && (
              <View style={styles.employeurForm}>
                <Text style={styles.employeurFormTitle}>Lien avec le responsable</Text>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Relation</Text>
                  <View style={styles.pickerContainer}>
                    {[
                      { value: 'enfant', label: 'Enfant' },
                      { value: 'conjoint', label: 'Conjoint(e)' },
                      { value: 'parent', label: 'Parent' },
                      { value: 'frere_soeur', label: 'Frère/Sœur' },
                      { value: 'autre', label: 'Autre' },
                    ].map((item) => (
                      <TouchableOpacity
                        key={item.value}
                        style={[
                          styles.pickerOption,
                          relationForm.lien_avec_responsable === item.value && styles.pickerOptionActive,
                        ]}
                        onPress={() => setRelationForm((prev) => ({ ...prev, lien_avec_responsable: item.value as any }))}
                      >
                        <Text
                          style={[
                            styles.pickerOptionText,
                            relationForm.lien_avec_responsable === item.value && styles.pickerOptionTextActive,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.saveButton, relationsLoading && styles.saveButtonDisabled]}
                  onPress={handleDeclarePersonneACharge}
                  disabled={relationsLoading}
                >
                  {relationsLoading ? (
                    <ActivityIndicator size="small" color={COLORS.white} />
                  ) : (
                    <>
                      <Ionicons name="save" size={18} color={COLORS.white} />
                      <Text style={styles.saveButtonText}> Sauvegarder</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {!relations?.employeur_nom && relations?.est_personne_a_charge === false && (
              <TouchableOpacity
                style={styles.employeurForm}
                onPress={() => setRelationForm((prev) => ({ ...prev, employeur_nom: 'temp' }))}
              >
                <View style={styles.employeurFormInline}>
                  <Ionicons name="add-circle-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.employeurFormInlineText}>Ajouter un employeur</Text>
                </View>
              </TouchableOpacity>
            )}

            {(relations === null || (relations && !relations.est_personne_a_charge && !relations.employeur_nom)) && (
              <TouchableOpacity
                style={styles.employeurForm}
                onPress={handleDeclarePersonneACharge}
              >
                <View style={styles.employeurFormInline}>
                  <Ionicons name="add-circle-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.employeurFormInlineText}>Déclarer comme personne à charge</Text>
                </View>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={showAddDependent} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddDependent(false)}>
              <Ionicons name="close" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Ajouter une personne à charge</Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Numéro de dossier</Text>
              <Text style={styles.emptySubtitle}>Entrez le numéro de dossier médical de la personne à ajouter</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>N° Dossier</Text>
                <TextInput
                  style={styles.input}
                  value={addDependentForm.numero_dossier}
                  onChangeText={(v) => setAddDependentForm((prev) => ({ ...prev, numero_dossier: v }))}
                  placeholder="Ex: DM-2024-00001"
                  placeholderTextColor={COLORS.textLight}
                  autoCapitalize="characters"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Relation</Text>
                <View style={styles.pickerContainer}>
                  {[
                    { value: 'enfant', label: 'Enfant' },
                    { value: 'conjoint', label: 'Conjoint(e)' },
                    { value: 'parent', label: 'Parent' },
                    { value: 'frere_soeur', label: 'Frère/Sœur' },
                    { value: 'autre', label: 'Autre' },
                  ].map((item) => (
                    <TouchableOpacity
                      key={item.value}
                      style={[
                        styles.pickerOption,
                        addDependentForm.lien_avec_responsable === item.value && styles.pickerOptionActive,
                      ]}
                      onPress={() => setAddDependentForm((prev) => ({ ...prev, lien_avec_responsable: item.value as any }))}
                    >
                      <Text
                        style={[
                          styles.pickerOptionText,
                          addDependentForm.lien_avec_responsable === item.value && styles.pickerOptionTextActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                style={[styles.syncButton, addDependentLoading && styles.syncButtonDisabled]}
                onPress={handleAddDependent}
                disabled={addDependentLoading}
              >
                {addDependentLoading ? (
                  <ActivityIndicator size="small" color={COLORS.white} />
                ) : (
                  <>
                    <Ionicons name="person-add" size={18} color={COLORS.white} />
                    <Text style={styles.syncButtonText}> Ajouter</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            {dependents.length > 0 && (
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Mes personnes à charge ({dependents.length})</Text>

                {dependents.map((dep) => (
                  <View key={dep.id} style={styles.dependentItem}>
                    <View style={styles.dependentAvatar}>
                      <Ionicons name="person" size={20} color={COLORS.primary} />
                    </View>
                    <View style={styles.dependentInfo}>
                      <Text style={styles.dependentName}>{dep.prenom} {dep.nom}</Text>
                      <Text style={styles.dependentRelation}>{dep.lien_avec_responsable_label || dep.lien_avec_responsable}</Text>
                      <Text style={styles.dependentNumero}>{dep.numero_unique}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.dependentRemove}
                      onPress={() => handleRemoveDependent(dep.id)}
                    >
                      <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.inputBg },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loaderText: { marginTop: 12, fontSize: 16, color: COLORS.textLight },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 30 },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: COLORS.primaryDark,
    alignItems: 'center',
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
    marginBottom: 12,
  },
  photoButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
    position: 'relative',
  },
  photoImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  photoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    borderStyle: 'dashed',
  },
  photoEditBadge: {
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
  title: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  content: { paddingHorizontal: 20, paddingTop: 20 },
  statusCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusIcon: { marginRight: 12 },
  statusInfo: { flex: 1 },
  statusTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textDark },
  statusSubtitle: { fontSize: 13, color: COLORS.textLight, marginTop: 2 },
  editButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  editButtonText: { color: COLORS.white, fontSize: 14, fontWeight: '600', marginLeft: 8 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputBg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputBg,
  },
  noBorder: { borderBottomWidth: 0 },
  infoLabel: { fontSize: 14, color: COLORS.textLight, flex: 1 },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
    flex: 2,
    textAlign: 'right',
  },
  multilineValue: { textAlign: 'right', lineHeight: 20 },
  badge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { fontSize: 13, fontWeight: '700', color: COLORS.error },
  emptyIcon: { alignItems: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textDark, textAlign: 'center' },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 20,
  },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.textDark, marginBottom: 8 },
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
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  syncButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncButtonDisabled: { opacity: 0.6 },
  syncButtonText: { color: COLORS.white, fontSize: 16, fontWeight: '600', marginLeft: 8 },
  modalContainer: { flex: 1, backgroundColor: COLORS.inputBg },
  modalHeader: {
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: COLORS.primaryDark,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  modalContent: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: COLORS.white, fontSize: 16, fontWeight: '600', marginLeft: 8 },
  statusCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(13, 148, 136, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statusCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
    flex: 1,
  },
  statusCardContent: {},
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  statusItemText: {
    marginLeft: 12,
    flex: 1,
  },
  statusItemLabel: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  statusItemValue: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textDark,
  },
  relationSectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 12,
    marginTop: 8,
  },
  relationOption: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  relationOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(13, 148, 136, 0.05)',
  },
  relationOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  relationOptionText: {
    marginLeft: 14,
    flex: 1,
  },
  relationOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  relationOptionDesc: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
  },
  employeurForm: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  employeurFormTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 12,
  },
  employeurFormInline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  employeurFormInlineText: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.primary,
    marginLeft: 8,
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  pickerOption: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: COLORS.inputBg,
    marginRight: 8,
    marginBottom: 8,
  },
  pickerOptionActive: {
    backgroundColor: COLORS.primary,
  },
  pickerOptionText: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  pickerOptionTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  dependentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.inputBg,
  },
  dependentAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(13, 148, 136, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dependentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  dependentName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  dependentRelation: {
    fontSize: 13,
    color: COLORS.primary,
    marginTop: 2,
  },
  dependentNumero: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  dependentRemove: {
    padding: 8,
  },
  statusDependents: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.inputBg,
  },
  statusDependentsTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 10,
  },
  statusDependentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: COLORS.inputBg,
    borderRadius: 10,
    marginBottom: 6,
  },
  statusDependentAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(13, 148,136,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  statusDependentName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textDark,
  },
  statusDependentRelation: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '500',
  },
});