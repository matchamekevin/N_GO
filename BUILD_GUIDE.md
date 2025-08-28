# 📱 Guide de Build SOTRAL - Transport Togo

## 🚀 Options de Build Disponibles

### Option 1: EAS Build (Recommandé - Service Cloud)
```bash
# Build Android (APK)
npm run preview:android
# ou
eas build --platform android --profile preview

# Build iOS 
npm run preview:ios
# ou
eas build --platform ios --profile preview

# Build pour production
npm run build:android  # Android App Bundle
npm run build:ios      # iOS App Store
```

### Option 2: Expo Development Build (Local)
```bash
# Installation des outils
npm install -g @expo/cli

# Démarrage du serveur de développement
npm start

# Scanner le QR code avec Expo Go:
# - Android: Expo Go app
# - iOS: Camera app ou Expo Go
```

### Option 3: Build Local avec Expo (Alternative)
```bash
# Build local Android (nécessite Android Studio)
npx expo run:android

# Build local iOS (nécessite Xcode - macOS uniquement)
npx expo run:ios
```

## 📋 Prérequis par Plateforme

### Android
- **Expo Go App** (pour test rapide)
- **Android Studio** (pour build local)
- **Java JDK 11+**
- **Android SDK**

### iOS
- **Expo Go App** (pour test rapide)
- **Xcode 14+** (macOS uniquement)
- **iOS Simulator** (inclus avec Xcode)
- **Compte Apple Developer** (pour distribution)

## 🔧 Configuration du Projet

### App.json - Configuré ✅
```json
{
  "expo": {
    "name": "SOTRAL - Transport Togo",
    "slug": "sotral-transport-togo",
    "version": "1.0.0",
    "bundleIdentifier": "com.sotral.transport.togo",
    "package": "com.sotral.transport.togo"
  }
}
```

### EAS.json - Configuré ✅
```json
{
  "build": {
    "preview": {
      "android": { "buildType": "apk" },
      "ios": { "simulator": true }
    },
    "production": {
      "android": { "buildType": "app-bundle" },
      "ios": { "simulator": false }
    }
  }
}
```

## 📱 Test sur Appareils

### Option Rapide: Expo Go
1. Installer Expo Go sur votre téléphone
2. Lancer `npm start` dans le projet
3. Scanner le QR code affiché

### APK Android (Après Build)
1. Télécharger l'APK depuis EAS Build
2. Activer "Sources inconnues" sur Android
3. Installer l'APK directement

### iOS TestFlight (Après Build)
1. Build iOS avec profil production
2. Uploader vers App Store Connect
3. Inviter testeurs via TestFlight

## 🏗️ Status des Builds

### Builds en Cours
- ⏳ **Android Preview**: En attente (EAS Build en panne)
- ⏳ **iOS Preview**: En attente (EAS Build en panne)

### Solutions Alternatives
1. **Test Local**: `npm start` + Expo Go
2. **Build Local**: `npx expo run:android` (si Android Studio installé)
3. **Attendre**: EAS Build sera restauré sous peu

## 📊 Surveillance des Services
- **Status Expo**: https://status.expo.dev/
- **EAS Build**: Panne partielle détectée
- **Expo Go**: ✅ Fonctionnel

## 🎯 Prochaines Étapes

1. **Test Immédiat**: Utiliser Expo Go avec `npm start`
2. **Build APK**: Relancer quand EAS sera rétabli
3. **Distribution**: App Store et Google Play Store
4. **Analytics**: Intégrer tracking d'usage
5. **CI/CD**: Automatiser les builds futurs

## 📞 Support
- **Expo Discord**: https://discord.gg/expo
- **Documentation**: https://docs.expo.dev/
- **EAS Build**: https://docs.expo.dev/build/introduction/
