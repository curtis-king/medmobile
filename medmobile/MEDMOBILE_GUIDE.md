# 🚀 MedMobile - Configuration et Démarrage

Projet React Native mobile pour se connecter à l'API Laravel `zer`.

## 📋 Structure du Projet

```
medmobile/
├── app/                          # Routes (Expo Router file-based)
│   ├── (app)/                    # Groupe d'routes protégées
│   │   ├── _layout.tsx
│   │   └── home.tsx
│   ├── index.tsx                 # Login (route racine)
│   └── _layout.tsx
├── src/
│   ├── config/                   # Configuration API
│   │   └── index.ts
│   ├── screens/                  # Écrans
│   │   ├── LoginScreen.tsx
│   │   └── HomeScreen.tsx
│   ├── services/                 # Services
│   │   ├── authService.ts        # ✨ Gère API + tokens
│   │   └── storageService.ts     # Gère AsyncStorage
│   └── navigation/               # Navigation
│       └── RootNavigator.tsx
├── components/                   # Composants réutilisables
├── hooks/                        # Hooks custom
└── package.json
```

## ⚙️ Configuration API

### Fichier: `src/config/index.ts`

```typescript
export const API_BASE_URL = 'http://10.0.2.2:8000'; // Android Emulator
export const API_V1 = `${API_BASE_URL}/api/v1`;
```

**Important:** Adapter l'URL selon votre environnement:
- **Android Emulator**: `http://10.0.2.2:8000`
- **iOS Simulator**: `http://localhost:8000`
- **Appareil physique**: `http://192.168.x.x:8000` (remplacer x.x par l'IP de votre machine)

## 🔧 Installation et Démarrage

### 1. Installer les dépendances
```bash
cd medmobile
npm install
```

### 2. Lancer le serveur Expo
```bash
# Option 1: Démarrer avec menu interactif
npm start

# Option 2: Directement Android
npm run android

# Option 3: Directement iOS
npm run ios

# Option 4: Web
npm run web
```

### 3. Ouvrir sur votre appareil
- **Android**: Scanner le QR code avec Expo Go
- **iOS**: Scanner le QR code avec Camera app → Ouvrir avec Expo Go
- **Web**: Appuyer sur `w` dans le terminal

## 🔐 Authentification

### Services Clés

#### `authService.ts` - Gestion API
```typescript
// Login
const { user, token, expiresAt } = await login(email, password);

// Logout
await logout();

// Récupérer utilisateur connecté
const me = await getMe();

// Vérifier token valide
const isValid = await verify();

// Refresh token
const newToken = await refreshToken();
```

#### `storageService.ts` - Gestion AsyncStorage
```typescript
// Sauvegarder token
await saveToken(token);

// Récupérer token
const token = await getToken();

// Vérifier authentification
const isAuth = await isAuthenticated();

// Nettoyer au logout
await clearAuth();
```

### Flux d'Authentification

```
1. Utilisateur saisit email + password
2. LoginScreen.tsx appelle login()
3. authService.ts envoie POST /api/v1/login
4. API retourne token + user
5. Tokens sauvegardés dans AsyncStorage
6. Redirection vers HomeScreen
7. HomeScreen affiche les infos utilisateur
```

## 🌐 Endpoints API Utilisés

```
POST   /api/v1/login                  - Connexion
POST   /api/v1/logout                 - Déconnexion  
GET    /api/v1/me                     - Infos utilisateur
GET    /api/v1/verify                 - Vérifier token
POST   /api/v1/refresh                - Nouveau token
GET    /api/v1/profile                - Profil utilisateur
PATCH  /api/v1/profile                - Modifier profil
```

## 🧪 Tester la Connexion

### Données de test (depuis votre Laravel)
```
Email: test@example.com
Password: password
```

### Depuis le simulateur
1. Lancer `npm start`
2. Appuyer sur `a` pour Android Emulator
3. Entrer les identifiants
4. Vérifier les logs console

### Debugging Logs
```javascript
// Dans le code pour voir les infos
console.log('🔐 Tentative de connexion...');
console.log('✅ Connexion réussie!');
console.log('❌ Erreur connexion:', error);
```

## 📦 Dépendances Principales

```json
{
  "axios": "^1.x",                              // Requêtes HTTP
  "@react-native-async-storage/async-storage": "^1.x",  // Stockage local
  "react-native": "0.81.5",
  "expo-router": "~6.0.23",                     // Navigation file-based
  "@react-navigation/native": "^7.1.8"
}
```

## 🚨 Troubleshooting

### Le token n'est pas sauvegardé
1. ✅ Vérifier que `saveToken()` est appelé après login
2. ✅ Vérifier que AsyncStorage est installé: `npm list @react-native-async-storage/async-storage`
3. ✅ Vérifier dans Expo: DevTools → Console pour voir les logs

### Connexion TimeOut
1. ✅ Vérifier que Laravel tourne: `php artisan serve`
2. ✅ Vérifier l'URL API: `console.log(API_BASE_URL)`
3. ✅ Sur Android: utiliser `10.0.2.2` au lieu de `localhost`

### Erreur 401/Unauthorized
1. ✅ Vérifier que le Bearer token est ajouté aux headers
2. ✅ Voir `authService.ts` intercepteur de requête
3. ✅ Vérifier que le token n'a pas expiré

### Les logs ne s'affichent pas
1. ✅ Ouvrir Expo DevTools
2. ✅ Aller dans "Console"
3. ✅ Chercher les logs avec 🔐, ✅, ❌ émojis

## 📊 Architecture du Flux d'Auth

```
App Start (_layout.tsx)
    ↓
Vérifier isAuthenticated()
    ↓
              ├─ Authentifié? → Afficher HomeScreen (app group)
              ├─ Non authentifié? → Afficher LoginScreen (index.tsx)
    ↓
LoginScreen
    ├─ Saisir email/password
    ├─ Appeler login()
    ├─ authService.ts → axios.post(/login) → API Laravel
    ├─ Sauvegarder token + user dans AsyncStorage
    └─ Redirection vers HomeScreen
    ↓
HomeScreen
    ├─ Charger user depuis AsyncStorage
    ├─ Afficher infos utilisateur
    └─ Options: Se déconnecter → logout() → retour LoginScreen
```

## 💡 Tips

- Les **intercepteurs axios** (dans authService.ts) ajoutent automatiquement le Bearer token ✨
- Le **401 automatique** déconnecte l'utilisateur et nettoie les tokens
- Les **logs console** ont des émojis pour faciliter le debugging
- Le **projet utilise Expo Router** (file-based routing comme Next.js)

## 🔗 Ressources

- [Expo Router Documentation](https://expo.dev/documentation/routing)
- [React Native Docs](https://reactnative.dev/)
- [AsyncStorage Async Storage](https://github.com/react-native-async-storage/async-storage)
- [Axios Documentation](https://axios-http.com/)

---

**Status**: ✅ Prêt à démarrer!

Lancer: `npm start` puis scanner le QR code avec Expo Go
