# GO_S

Application mobile React Native avec système d'authentification complet intégrant Supabase.

## Fonctionnalités d'authentification

### Inscription
- Email, nom complet, mot de passe, confirmation du mot de passe
- Numéro de téléphone (format Togo)
- Validation des formats (email, téléphone togolais)
- Vérification par code OTP envoyé par email

### Connexion
- Email et mot de passe
- Validation des champs

### Mot de passe oublié
- Demande de réinitialisation par email
- Vérification par code OTP
- Définition d'un nouveau mot de passe

## Structure du projet

```
src/
├── services/
│   ├── supabaseClient.js    # Configuration Supabase
│   └── authService.js       # Services d'authentification
└── screens/
    └── AuthScreen.js        # Interface utilisateur complète
```

## Configuration

# SOTRAL - Application de Paiement des Tickets (Togo)

Application mobile React Native/Expo pour l'achat et la validation des tickets de transport SOTRAL au Togo.

## 🚌 Fonctionnalités

### ✅ Authentification
- Inscription avec validation du numéro de téléphone togolais
- Connexion sécurisée
- Vérification OTP
- Récupération de mot de passe

### ✅ Système de Tickets
- **5 types de tickets disponibles :**
  - Ticket Simple (200 FCFA) - 1 voyage, validité 2h
  - Ticket Aller-Retour (350 FCFA) - 2 voyages, validité 24h
  - Pass Journalier (1 000 FCFA) - Voyages illimités 24h
  - Pass Hebdomadaire (5 000 FCFA) - Voyages illimités 7 jours
  - Pass Mensuel (15 000 FCFA) - Voyages illimités 30 jours

### ✅ Paiement Mobile Money
- **Flooz** (Moov Africa Togo)
- **T-Money** (Togocom)
- Validation automatique des numéros de téléphone
- Gestion des transactions en temps réel

### ✅ Gestion des Trajets
- **Stations principales :**
  - Gare Routière (Centre-ville)
  - Université de Lomé
  - Marché Grand
  - Aéroport International
  - Bè-Plage
  - Agoe-Centre
  - Port de Lomé
  - CHU Campus

- **Lignes principales :**
  - L01: Gare → Université (200 FCFA, 25min)
  - L02: Gare → Aéroport (300 FCFA, 35min)
  - L03: Marché → Agoe (250 FCFA, 30min)
  - L04: Port → Bè-Plage (150 FCFA, 15min)

### ✅ Interface Utilisateur
- Design moderne et intuitif
- Navigation par onglets (Mes Tickets, Acheter, Historique)
- Validation par QR Code
- Historique des transactions

## 🛠 Technologies

- **Frontend:** React Native avec Expo SDK 53
- **Backend:** Supabase (Base de données PostgreSQL + Auth)
- **Navigation:** React Navigation v6
- **UI:** Expo Vector Icons
- **Paiements:** Intégration Flooz/T-Money APIs

## 📱 Structure du Projet

```
N_GO/
├── App.js                          # Point d'entrée principal
├── src/
│   ├── screens/
│   │   ├── AuthScreen.js          # Authentification
│   │   ├── HomeScreen.js          # Écran principal avec onglets
│   │   └── PurchaseScreen.js      # Processus d'achat de tickets
│   ├── services/
│   │   ├── authService.js         # Service d'authentification
│   │   ├── supabaseClient.js      # Configuration Supabase
│   │   ├── ticketService.js       # Gestion des tickets
│   │   └── paymentService.js      # Paiements mobile money
│   └── navigation/
│       └── AppNavigator.js        # Configuration de navigation
├── database/
│   └── schema.sql                 # Schéma de base de données
└── package.json
```

## 🚀 Installation et Configuration

### 1. Prérequis
```bash
# Node.js 18+ recommandé
node --version  # v18.20.8

# Expo CLI
npm install -g @expo/cli
```

### 2. Installation des dépendances
```bash
cd N_GO
npm install
```

### 3. Configuration Supabase

1. **Créer un projet Supabase** sur [supabase.com](https://supabase.com)

2. **Exécuter le schéma de base de données** :
   - Aller dans l'éditeur SQL de Supabase
   - Copier le contenu de `database/schema.sql`
   - Exécuter le script

3. **Configurer les variables d'environnement** :
   - Mettre à jour `src/services/supabaseClient.js` avec vos credentials

### 4. Lancement de l'application
```bash
npm start
# Ou
expo start
```

## 💳 Configuration des Paiements

### Flooz (Moov Africa)
- Format numéro : 9X-XX-XX-XX (ex: 90123456)
- Codes USSD : *155*1*1#

### T-Money (Togocom) 
- Format numéro : 7X-XX-XX-XX (ex: 70123456)
- Codes USSD : *800#

## 🎯 Utilisation

### 1. Inscription/Connexion
- Saisir nom, prénom, téléphone, email
- Validation automatique du format de téléphone togolais
- Vérification par code OTP

### 2. Achat de Ticket
1. Choisir le trajet (origine → destination)
2. Sélectionner le type de ticket
3. Choisir le mode de paiement (Flooz/T-Money)
4. Saisir le numéro de téléphone
5. Confirmer le paiement
6. Recevoir le ticket avec QR Code

### 3. Validation
- Scanner le QR Code à la montée
- Le ticket est automatiquement validé
- Suivi en temps réel des utilisations

## 📊 Base de Données

### Tables principales :
- `profiles` - Profils utilisateurs
- `stations` - Stations SOTRAL
- `routes` - Lignes de transport
- `ticket_types` - Types de tickets
- `tickets` - Tickets achetés
- `transactions` - Historique des paiements
- `validations` - Validations des tickets

## 🔒 Sécurité

- **Row Level Security (RLS)** activé sur toutes les tables sensibles
- **JWT Tokens** pour l'authentification
- **Validation côté client et serveur** des numéros de téléphone
- **Chiffrement** des données de paiement

## 🚧 Prochaines Fonctionnalités

- [ ] Notifications push pour les validations
- [ ] Suivi GPS en temps réel des bus
- [ ] Rechargement de crédit
- [ ] Statistiques de voyage
- [ ] Mode hors ligne pour les tickets
- [ ] Intégration avec d'autres opérateurs de paiement

## 📞 Support

Pour toute question ou problème :
- Email : support@sotral-togo.com
- Téléphone : +228 XX XX XX XX

## 📄 Licence

© 2024 SOTRAL Togo. Tous droits réservés.

---

**Version:** 1.0.0  
**Dernière mise à jour:** Décembre 2024

## Démarrage

```bash
npm run android  # ou npm run ios
```

## Validation des données

- **Email** : Format email valide requis
- **Téléphone** : Format togolais accepté (+228XXXXXXXX, 228XXXXXXXX, ou XXXXXXXX)
- **Mot de passe** : Minimum 6 caractères
- **OTP** : 6 chiffres pour la vérification

## Notes techniques

- Tous les appels à Supabase incluent une gestion d'erreur
- Interface responsive avec ScrollView pour les écrans longs
- États de chargement pour toutes les opérations
- Validation côté client avant envoi des requêtes
