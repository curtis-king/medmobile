## 🚀 MEDMOBILE - DÉMARRAGE RAPIDE

### ✅ Ce qui a été créé:

1. **Configuration API** (`src/config/index.ts`)
   - URL API: `http://10.0.2.2:8000/api/v1`
   - Clés de stockage définies

2. **Services d'Authentification** (`src/services/authService.ts`)
   - ✨ Axios avec intercepteurs Bearer token
   - 🔄 Auto-refresh sur 401
   - 📤 Login, Logout, Me, Verify, Refresh

3. **Service de Stockage** (`src/services/storageService.ts`)
   - Gère AsyncStorage local
   - Sauvegarde token + user
   - Nettoyage au logout

4. **Écrans**
   - `LoginScreen.tsx` - Connexion
   - `HomeScreen.tsx` - Accueil après login

5. **Navigation** (Expo Router file-based)
   - `app/index.tsx` - Login (public)
   - `app/(app)/home.tsx` - Accueil (protégé)
   - `app/_layout.tsx` - Route dynamique auth

---

### 🏃 Démarrer le projet:

```bash
cd c:\laragon\www\zer\medmobile

# Option 1: Menu interactif
npm start

# Option 2: Android Emulator
npm run android

# Option 3: iOS Simulator  
npm run ios

# Option 4: Web
npm run web
```

**Une fois lancé:**
- Scanner le QR code avec **Expo Go** ou **Camera app**
- Les logs s'affichent dans la console

---

### 🧪 Tester:

1. **Vérifier que Laravel tourne:**
   ```bash
   php artisan serve
   ```

2. **Créer un utilisateur de test (si besoin):**
   ```bash
   php artisan tinker
   > User::create(['email' => 'test@test.com', 'password' => bcrypt('password'), 'name' => 'Test', 'role' => 'patient'])
   ```

3. **Tester depuis le mobile:**
   - Email: `test@test.com`
   - Password: `password`

---

### 📋 Fichiers Clés:

| Fichier | Rôle |
|---------|------|
| `src/config/index.ts` | Configuration API |
| `src/services/authService.ts` | Appels API + tokens |
| `src/services/storageService.ts` | AsyncStorage |
| `src/screens/LoginScreen.tsx` | Page connexion |
| `src/screens/HomeScreen.tsx` | Page accueil |
| `app/_layout.tsx` | Logique routing auth |
| `app/index.tsx` | Login (racine) |
| `app/(app)/home.tsx` | Accueil protégé |

---

### 🐛 Debug:

**Voir les logs:**
```
npm start
→ Appuyer sur 'Shift + M' pour DevTools
→ Aller à "Console"
```

**Vérifier AsyncStorage:**
```javascript
// Dans n'importe quel écran:
import { getToken, getUser } from '@/src/services/storageService';

// Pour déboguer:
const token = await getToken();
const user = await getUser();
console.log('Token:', token);
console.log('User:', user);
```

**Vérifier la connexion API:**
```javascript
// Le token Bearer est ajouté automatiquement!
// C'est l'intercepteur axios qui le fait
```

---

### ✨ Points Clés:

- 🔐 **Bearer Token** ajouté automatiquement par l'intercepteur
- 🔄 **Auto-refresh** sur erreur 401
- 💾 **Stockage local** avec AsyncStorage
- 📱 **Navigation dynamique** selon auth status
- 🎯 **Expo Router** file-based (comme Next.js)

---

### Prochaines étapes:

- [ ] Tester la connexion
- [ ] Ajouter écran Profil (`/profile`)
- [ ] Ajouter écran Frais
- [ ] Ajouter écran Liste Professionnels
- [ ] Ajouter Bottom Tab Navigator

---

**Status:** ✅ Prêt à tester! 🚀
