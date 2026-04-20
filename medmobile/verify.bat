@echo off
REM Verification MedMobile

echo Checking MedMobile structure...
echo.

echo Checking files:
if exist "src\config\index.ts" echo OK: src\config\index.ts
if exist "src\services\authService.ts" echo OK: src\services\authService.ts
if exist "src\services\storageService.ts" echo OK: src\services\storageService.ts
if exist "src\screens\LoginScreen.tsx" echo OK: src\screens\LoginScreen.tsx
if exist "src\screens\HomeScreen.tsx" echo OK: src\screens\HomeScreen.tsx
if exist "app\index.tsx" echo OK: app\index.tsx
if exist "app\_layout.tsx" echo OK: app\_layout.tsx

echo.
echo Ready to start: npm start
