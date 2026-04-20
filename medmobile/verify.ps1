# Script de vérification MedMobile (PowerShell)
# À exécuter depuis c:\laragon\www\zer\medmobile

Write-Host "🔍 Vérification de la structure MedMobile..." -ForegroundColor Cyan
Write-Host ""

# Fichiers à vérifier
$files = @(
    "src\config\index.ts",
    "src\services\authService.ts",
    "src\services\storageService.ts",
    "src\screens\LoginScreen.tsx",
    "src\screens\HomeScreen.tsx",
    "app\index.tsx",
    "app\_layout.tsx",
    "app\(app)\_layout.tsx",
    "app\(app)\home.tsx",
    "package.json"
)

Write-Host "📋 Fichiers requis:" -ForegroundColor Yellow
foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "✅ $file" -ForegroundColor Green
    } else {
        Write-Host "❌ $file (MANQUANT!)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "📦 Dépendances:" -ForegroundColor Yellow

if (Test-Path "node_modules") {
    Write-Host "✅ node_modules existe" -ForegroundColor Green
    
    if (Test-Path "node_modules\axios") {
        Write-Host "✅ axios installé" -ForegroundColor Green
    } else {
        Write-Host "⚠️  axios pas encore installé" -ForegroundColor Yellow
    }
    
    if (Test-Path "node_modules\@react-native-async-storage") {
        Write-Host "✅ @react-native-async-storage installé" -ForegroundColor Green
    } else {
        Write-Host "⚠️  @react-native-async-storage pas encore installé" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️  node_modules n'existe pas - exécuter npm install" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🚀 Prêt à démarrer!" -ForegroundColor Cyan
Write-Host "Tapez: npm start" -ForegroundColor White
