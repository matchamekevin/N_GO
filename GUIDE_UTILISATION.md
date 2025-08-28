# 🚌 SOTRAL - Guide d'utilisation

## 📱 **Nouvelle Interface Utilisateur**

### ✅ **Améliorations apportées :**

1. **🎨 Design moderne avec dégradés**
   - Header avec dégradé bleu SOTRAL
   - Interface épurée et professionnelle
   - Icônes Ionicons pour une meilleure UX

2. **📝 Formulaires optimisés**
   - Champs de saisie avec icônes
   - Validation en temps réel
   - Boutons d'affichage/masquage du mot de passe
   - ScrollView corrigée (plus de problème d'accessibilité)

3. **🔐 Système OTP amélioré**
   - Code à 6 chiffres envoyé par email
   - Interface dédiée pour la saisie OTP
   - Fonction "Renvoyer le code"
   - Messages d'erreur clairs

4. **📱 Validation Togo**
   - Numéros de téléphone togolais (9X ou 7X)
   - Format automatique avec +228
   - Validation en temps réel

## 🔓 **Codes OTP de test**

Pour tester l'application en développement, utilisez ces codes :

- **123456** - Code principal de test
- **000000** - Code de secours
- **111111** - Code alternatif

## 📋 **Processus d'inscription**

1. **Saisir les informations :**
   - Nom complet
   - Email valide
   - Téléphone togolais (ex: 90123456)
   - Mot de passe (6+ caractères)
   - Confirmation du mot de passe

2. **Vérification OTP :**
   - Code envoyé à l'email
   - Saisir le code à 6 chiffres
   - Option "Renvoyer le code" si nécessaire

3. **Accès à l'application :**
   - Navigation vers l'écran principal
   - Achat de tickets SOTRAL
   - Gestion du portefeuille

## 🔧 **Corrections techniques**

### **Problème ScrollView résolu :**
- Utilisation de `KeyboardAvoidingView`
- `contentContainerStyle` au lieu de `style`
- `keyboardShouldPersistTaps="handled"`
- `flexGrow: 1` pour le contenu

### **OTP au lieu de liens email :**
- Service `verifySignUpOTP()` de Supabase
- Interface dédiée pour la saisie
- Gestion des erreurs améliorée
- Fonction de renvoi de code

### **Validation des données :**
- Email : format standard
- Téléphone : format togolais (9X/7X XXXXXXX)
- Mot de passe : minimum 6 caractères
- Feedback utilisateur en temps réel

## 🎯 **Fonctionnalités principales**

1. **Authentification complète**
2. **Achat de tickets SOTRAL**
3. **Paiement Flooz/T-Money**
4. **QR Code pour validation**
5. **Historique des trajets**

L'application est maintenant prête avec un design professionnel et une UX optimisée ! 🚀
