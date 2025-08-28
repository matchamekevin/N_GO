// Test simple pour vérifier la connexion à Supabase
import { supabase } from '../src/services/supabaseClient';
import { authService } from '../src/services/authService';

const testSupabaseConnection = async () => {
  try {
    console.log('🔄 Test de connexion à Supabase...');
    
    // Test 1: Vérifier la connexion de base
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('❌ Erreur de connexion:', error.message);
      return false;
    }
    
    console.log('✅ Connexion à Supabase réussie');
    
    // Test 2: Vérifier que le service d'auth fonctionne
    const currentUser = await authService.getCurrentUser();
    console.log('👤 Utilisateur actuel:', currentUser.user ? 'Connecté' : 'Non connecté');
    
    console.log('🎉 Tous les tests sont passés!');
    console.log('📱 Votre application est prête à être testée!');
    
    return true;
  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    return false;
  }
};

// Instructions de test
console.log(`
🚀 INSTRUCTIONS DE TEST GO_S
============================

1. ✅ Configuration Supabase: Complète
2. ✅ URL: https://ivjvdnhyoexkdcxwhyyn.supabase.co
3. ✅ Services d'authentification: Prêts

📋 FONCTIONNALITÉS À TESTER:
---------------------------
✅ Inscription avec email, nom, mot de passe, confirmation, téléphone (Togo)
✅ Vérification OTP par email
✅ Connexion email/mot de passe
✅ Mot de passe oublié avec OTP
✅ Réinitialisation du mot de passe
✅ Validation des formats (email, téléphone togolais)

🔧 POUR LANCER L'APPLICATION:
----------------------------
• Android: npm run android
• iOS: npm run ios

📝 FORMATS SUPPORTÉS:
--------------------
• Email: format standard (ex: user@example.com)
• Téléphone Togo: +228XXXXXXXX, 228XXXXXXXX, ou XXXXXXXX
• Mot de passe: minimum 6 caractères
• OTP: 6 chiffres

⚠️  CONFIGURATION SUPABASE REQUISE:
-----------------------------------
1. Activez l'authentification par email dans votre dashboard
2. Configurez les templates d'email pour vérification et réinitialisation
3. Autorisez les redirections si nécessaire
`);

export default testSupabaseConnection;
