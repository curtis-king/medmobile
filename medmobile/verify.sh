#!/bin/bash

# Script de vérification du projet MedMobile

echo "🔍 Vérification de la structure du projet MedMobile..."
echo ""

# Vérifier les fichiers essentiels
files_to_check=(
    "src/config/index.ts"
    "src/services/authService.ts"
    "src/services/storageService.ts"
    "src/screens/LoginScreen.tsx"
    "src/screens/HomeScreen.tsx"
    "app/index.tsx"
    "app/_layout.tsx"
    "app/(app)/_layout.tsx"
    "app/(app)/home.tsx"
    "package.json"
)

echo "📋 Fichiers requis:"
for file in "${files_to_check[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file"
    else
        echo "❌ $file (MANQUANT!)"
    fi
done

echo ""
echo "📦 Dépendances:"

# Vérifier node_modules
if [ -d "node_modules" ]; then
    echo "✅ node_modules existe"
    
    if [ -d "node_modules/axios" ]; then
        echo "✅ axios installé"
    else
        echo "⚠️  axios NOT installed yet"
    fi
    
    if [ -d "node_modules/@react-native-async-storage" ]; then
        echo "✅ @react-native-async-storage installé"
    else
        echo "⚠️  @react-native-async-storage NOT installed yet"
    fi
else
    echo "⚠️  node_modules n'existe pas"
fi

echo ""
echo "🚀 Prêt à démarrer avec: npm start"
