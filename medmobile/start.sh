#!/bin/bash
# Script de démarrage MedMobile

echo "🚀 Démarrage MedMobile"
echo ""
echo "Vérification des dépendances..."
echo ""

# Vérifier node_modules
if [ ! -d "node_modules" ]; then
    echo "❌ node_modules manquant!"
    echo "Installation en cours..."
    npm install
    echo ""
fi

# Vérifier axios
if [ ! -d "node_modules/axios" ]; then
    echo "⚠️  axios manquant, installation..."
    npm install axios
    echo ""
fi

# Vérifier async-storage
if [ ! -d "node_modules/@react-native-async-storage" ]; then
    echo "⚠️  @react-native-async-storage manquant, installation..."
    npm install @react-native-async-storage/async-storage
    echo ""
fi

echo "✅ Tous les packages sont installés!"
echo ""
echo "Choisissez votre plateforme:"
echo "1) Web (le plus rapide)"
echo "2) Android"
echo "3) iOS"
echo "4) Expo Interactive (scan QR code)"
echo ""
echo "Par défaut (appuyer sur Entrée): web"
echo ""
read -p "Votre choix (1-4): " choice

case $choice in
    2)
        echo "🤖 Lancement Android Emulator..."
        npm run android
        ;;
    3)
        echo "🍎 Lancement iOS Simulator..."
        npm run ios
        ;;
    4)
        echo "📱 Lancement Expo Interactive..."
        npm start
        ;;
    *)
        echo "🌐 Lancement Web..."
        npm run web
        ;;
esac
