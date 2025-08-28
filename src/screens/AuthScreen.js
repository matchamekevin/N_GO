import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { authService } from '../services/authService';
import { COLORS, GRADIENTS, SHADOWS } from '../theme/colors';

const { width, height } = Dimensions.get('window');

// Composant InputField stable hors du composant principal
const InputField = React.memo(({ 
  icon, 
  placeholder, 
  value, 
  onChangeText, 
  secureTextEntry = false,
  keyboardType = 'default',
  showPasswordToggle = false,
  onTogglePassword,
  showPassword = false,
  maxLength,
  autoCapitalize = 'none'
}) => (
  <View style={styles.inputContainer}>
    <Ionicons name={icon} size={20} color="#666" style={styles.inputIcon} />
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor="#999"
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry && !showPassword}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      autoCorrect={false}
      autoComplete="off"
      maxLength={maxLength}
      returnKeyType="next"
      blurOnSubmit={false}
      enablesReturnKeyAutomatically={false}
    />
    {showPasswordToggle && (
      <TouchableOpacity onPress={onTogglePassword} style={styles.passwordToggle}>
        <Ionicons 
          name={showPassword ? 'eye-off' : 'eye'} 
          size={20} 
          color="#666" 
        />
      </TouchableOpacity>
    )}
  </View>
));

const AuthScreen = ({ onAuthSuccess }) => {
  const [currentView, setCurrentView] = useState('signup'); // signup, signin, verify, forgot, reset
  const [loading, setLoading] = useState(false);
  
  // Champs du formulaire
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nom, setNom] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  // Données de vérification
  const [verifyData, setVerifyData] = useState({ email: '', type: '' });
  
  // État de la saisie
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Validation du téléphone togolais
  const validateTogoPhone = (phoneNumber) => {
    // Formats acceptés: 90123456, 70123456, +22890123456, +22870123456
    const cleaned = phoneNumber.replace(/\D/g, '');
    
    if (cleaned.length === 8) {
      return cleaned.startsWith('9') || cleaned.startsWith('7');
    } else if (cleaned.length === 11 && cleaned.startsWith('228')) {
      const localNumber = cleaned.substring(3);
      return localNumber.startsWith('9') || localNumber.startsWith('7');
    }
    
    return false;
  };

  // Formatage automatique du numéro de téléphone togolais
  const formatTogoPhone = (phoneNumber) => {
    // Supprimer tous les caractères non numériques
    const cleaned = phoneNumber.replace(/\D/g, '');
    
    // Limiter à 8 chiffres maximum pour un numéro local
    const limited = cleaned.substring(0, 8);
    
    // Formater avec séparation 2 par 2
    let formatted = '';
    for (let i = 0; i < limited.length; i += 2) {
      if (i > 0) formatted += ' ';
      formatted += limited.substring(i, i + 2);
    }
    
    return formatted;
  };

  // Obtenir le numéro nettoyé (sans espaces) pour validation
  const getCleanedPhone = (formattedPhone) => {
    return formattedPhone.replace(/\s/g, '');
  };

  // Validation de l'email
  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // Validation du mot de passe
  const validatePassword = (password) => {
    return password.length >= 6;
  };

  // Inscription
  const handleSignUp = async () => {
    if (!nom.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir votre nom');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('Erreur', 'Veuillez saisir un email valide');
      return;
    }

    if (!validateTogoPhone(getCleanedPhone(phone))) {
      Alert.alert('Erreur', 'Numéro de téléphone togolais invalide\nFormat: 90 12 34 56 ou 70 12 34 56');
      return;
    }

    if (!validatePassword(password)) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);

    try {
      // En mode développement, simuler l'envoi d'OTP
      const isDevelopment = __DEV__;
      
      if (isDevelopment) {
        // Mode développement : simuler l'inscription et afficher l'OTP
        setVerifyData({ email: email.trim().toLowerCase(), type: 'signup' });
        setCurrentView('verify');
        
        // Générer un OTP de test
        const testOTP = '123456';
        
        Alert.alert(
          '🚀 Mode Développement',
          `Email d'inscription simulé !\n\n📧 Destinataire: ${email}\n🔑 Code OTP de test: ${testOTP}\n\nUtilisez ce code pour vérifier votre compte.`,
          [{ text: 'Compris', style: 'default' }]
        );
      } else {
        // Mode production : vraie inscription Supabase
        const { data, error } = await authService.signUp({
          email: email.trim().toLowerCase(),
          password,
          nom: nom.trim(),
          phone: getCleanedPhone(phone) // Envoyer le numéro nettoyé à Supabase
        });

        if (error) {
          Alert.alert('Erreur d\'inscription', error);
        } else {
          setVerifyData({ email: email.trim().toLowerCase(), type: 'signup' });
          setCurrentView('verify');
          Alert.alert(
            'Code de vérification envoyé',
            `Un code à 6 chiffres a été envoyé à ${email}.\nVeuillez vérifier votre boîte email.`
          );
        }
      }
    } catch (error) {
      Alert.alert('Erreur', 'Une erreur s\'est produite lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  // Connexion
  const handleSignIn = async () => {
    if (!validateEmail(email)) {
      Alert.alert('Erreur', 'Veuillez saisir un email valide');
      return;
    }

    if (!password) {
      Alert.alert('Erreur', 'Veuillez saisir votre mot de passe');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await authService.signIn({
        email: email.trim().toLowerCase(),
        password
      });

      if (error) {
        Alert.alert('Erreur de connexion', error);
      } else {
        onAuthSuccess(data.user);
      }
    } catch (error) {
      Alert.alert('Erreur', 'Une erreur s\'est produite lors de la connexion');
    } finally {
      setLoading(false);
    }
  };

  // Vérification OTP
  const handleVerifyOTP = async () => {
    if (!otpCode || otpCode.length !== 6) {
      Alert.alert('Erreur', 'Veuillez saisir le code à 6 chiffres');
      return;
    }

    setLoading(true);

    try {
      const isDevelopment = __DEV__;
      
      if (isDevelopment) {
        // Mode développement : accepter les codes de test
        const validTestCodes = ['123456', '000000', '111111'];
        
        if (validTestCodes.includes(otpCode)) {
          Alert.alert(
            '✅ Vérification réussie !', 
            'Code OTP accepté en mode développement.\nVotre compte est maintenant activé.'
          );
          
          // Simuler un utilisateur connecté
          const mockUser = {
            id: 'dev-user-123',
            email: verifyData.email,
            user_metadata: {
              nom: nom || 'Utilisateur Test'
            }
          };
          
          onAuthSuccess(mockUser);
        } else {
          Alert.alert(
            'Code incorrect', 
            `Code OTP invalide.\n\nCodes de test valides :\n• 123456\n• 000000\n• 111111`
          );
        }
      } else {
        // Mode production : vraie vérification Supabase
        const { data, error } = await authService.verifySignUpOTP({
          email: verifyData.email,
          token: otpCode
        });

        if (error) {
          Alert.alert('Code incorrect', error);
        } else {
          Alert.alert('Compte vérifié !', 'Votre compte a été activé avec succès');
          onAuthSuccess(data.user);
        }
      }
    } catch (error) {
      Alert.alert('Erreur', 'Une erreur s\'est produite lors de la vérification');
    } finally {
      setLoading(false);
    }
  };

  // Renvoyer le code OTP
  const handleResendOTP = async () => {
    setLoading(true);

    try {
      const isDevelopment = __DEV__;
      
      if (isDevelopment) {
        // Mode développement : simuler le renvoi
        const testOTP = '123456';
        
        Alert.alert(
          '📧 Code renvoyé (Mode Développement)',
          `Nouveau code OTP de test généré !\n\n📧 Destinataire: ${verifyData.email}\n🔑 Code OTP: ${testOTP}\n\nUtilisez l'un de ces codes :\n• 123456\n• 000000\n• 111111`
        );
      } else {
        // Mode production : vraie fonction de renvoi
        const { data, error } = await authService.signUp({
          email: verifyData.email,
          password: 'temp', // Mot de passe temporaire pour renvoyer l'OTP
          nom: 'temp',
          phone: 'temp'
        });

        if (error) {
          Alert.alert('Erreur', 'Impossible de renvoyer le code');
        } else {
          Alert.alert('Code renvoyé', 'Un nouveau code a été envoyé à votre email');
        }
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de renvoyer le code');
    } finally {
      setLoading(false);
    }
  };

  // Mot de passe oublié
  const handleForgotPassword = async () => {
    if (!validateEmail(email)) {
      Alert.alert('Erreur', 'Veuillez saisir un email valide');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await authService.resetPassword(email.trim().toLowerCase());

      if (error) {
        Alert.alert('Erreur', error);
      } else {
        setVerifyData({ email: email.trim().toLowerCase(), type: 'reset' });
        setCurrentView('reset');
        Alert.alert(
          'Email envoyé',
          'Un code de récupération a été envoyé à votre email'
        );
      }
    } catch (error) {
      Alert.alert('Erreur', 'Une erreur s\'est produite');
    } finally {
      setLoading(false);
    }
  };

  // Réinitialisation du mot de passe
  const handleResetPassword = async () => {
    if (!otpCode || otpCode.length !== 6) {
      Alert.alert('Erreur', 'Veuillez saisir le code à 6 chiffres');
      return;
    }

    if (!validatePassword(newPassword)) {
      Alert.alert('Erreur', 'Le nouveau mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await authService.verifyResetPasswordOTP({
        email: verifyData.email,
        token: otpCode,
        newPassword
      });

      if (error) {
        Alert.alert('Erreur', error);
      } else {
        Alert.alert('Succès', 'Votre mot de passe a été modifié avec succès');
        setCurrentView('signin');
        // Réinitialiser les champs
        setOtpCode('');
        setNewPassword('');
      }
    } catch (error) {
      Alert.alert('Erreur', 'Une erreur s\'est produite');
    } finally {
      setLoading(false);
    }
  };

  // Nettoyage des champs
  const clearFields = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setNom('');
    setPhone('');
    setOtpCode('');
    setNewPassword('');
  };

  // Handlers avec useCallback pour éviter les re-rendus
  const handleNomChange = useCallback((text) => setNom(text), []);
  const handleEmailChange = useCallback((text) => setEmail(text), []);
  const handlePhoneChange = useCallback((text) => {
    const formatted = formatTogoPhone(text);
    setPhone(formatted);
  }, []);
  const handlePasswordChange = useCallback((text) => setPassword(text), []);
  const handleConfirmPasswordChange = useCallback((text) => setConfirmPassword(text), []);
  const handleOtpCodeChange = useCallback((text) => setOtpCode(text), []);
  const handleNewPasswordChange = useCallback((text) => setNewPassword(text), []);

  const toggleShowPassword = useCallback(() => setShowPassword(prev => !prev), []);
  const toggleShowConfirmPassword = useCallback(() => setShowConfirmPassword(prev => !prev), []);
  const toggleShowNewPassword = useCallback(() => setShowNewPassword(prev => !prev), []);

  // Rendu de l'inscription
  const renderSignUp = () => (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={GRADIENTS.HEADER}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Ionicons name="bus" size={50} color={COLORS.WHITE} />
            <Text style={styles.title}>SOTRAL</Text>
            <Text style={styles.subtitle}>Transport Togo</Text>
            <Text style={styles.description}>Créez votre compte pour acheter vos tickets</Text>
          </View>
        </LinearGradient>

        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Inscription</Text>

          <InputField
            icon="person-outline"
            placeholder="Nom complet"
            value={nom}
            onChangeText={handleNomChange}
            autoCapitalize="words"
          />

          <InputField
            icon="mail-outline"
            placeholder="Email"
            value={email}
            onChangeText={handleEmailChange}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <InputField
            icon="call-outline"
            placeholder="Téléphone (ex: 90 12 34 56)"
            value={phone}
            onChangeText={handlePhoneChange}
            keyboardType="phone-pad"
            maxLength={15}
            autoCapitalize="none"
          />
          
          {/* Aide pour le format du téléphone */}
          <View style={styles.phoneHelpContainer}>
            <Text style={styles.phoneHelpText}>
              📱 Formats acceptés: 90 XX XX XX (Moov) ou 70 XX XX XX (Togocom)
            </Text>
            {phone && getCleanedPhone(phone).length === 8 && validateTogoPhone(getCleanedPhone(phone)) && (
              <View style={styles.phoneValidContainer}>
                <Ionicons name="checkmark-circle" size={16} color="#00B050" />
                <Text style={styles.phoneValidText}>Numéro valide</Text>
              </View>
            )}
            {phone && getCleanedPhone(phone).length > 0 && !validateTogoPhone(getCleanedPhone(phone)) && getCleanedPhone(phone).length >= 2 && (
              <View style={styles.phoneInvalidContainer}>
                <Ionicons name="close-circle" size={16} color="#FF3B30" />
                <Text style={styles.phoneInvalidText}>Numéro invalide</Text>
              </View>
            )}
          </View>

          <InputField
            icon="lock-closed-outline"
            placeholder="Mot de passe"
            value={password}
            onChangeText={handlePasswordChange}
            secureTextEntry={true}
            showPasswordToggle={true}
            showPassword={showPassword}
            onTogglePassword={toggleShowPassword}
          />

          <InputField
            icon="lock-closed-outline"
            placeholder="Confirmer le mot de passe"
            value={confirmPassword}
            onChangeText={handleConfirmPasswordChange}
            secureTextEntry={true}
            showPasswordToggle={true}
            showPassword={showConfirmPassword}
            onTogglePassword={toggleShowConfirmPassword}
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSignUp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Ionicons name="person-add" size={20} color="#FFF" style={{ marginRight: 8 }} />
                <Text style={styles.buttonText}>S'inscrire</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Déjà un compte ?</Text>
            <TouchableOpacity onPress={() => {
              clearFields();
              setCurrentView('signin');
            }}>
              <Text style={styles.linkText}>Se connecter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  // Rendu de la connexion
  const renderSignIn = () => (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={GRADIENTS.HEADER}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Ionicons name="bus" size={50} color={COLORS.WHITE} />
            <Text style={styles.title}>SOTRAL</Text>
            <Text style={styles.subtitle}>Transport Togo</Text>
            <Text style={styles.description}>Connectez-vous à votre compte</Text>
          </View>
        </LinearGradient>

        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Connexion</Text>

          <InputField
            icon="mail-outline"
            placeholder="Email"
            value={email}
            onChangeText={handleEmailChange}
            keyboardType="email-address"
          />

          <InputField
            icon="lock-closed-outline"
            placeholder="Mot de passe"
            value={password}
            onChangeText={handlePasswordChange}
            secureTextEntry={true}
            showPasswordToggle={true}
            showPassword={showPassword}
            onTogglePassword={toggleShowPassword}
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSignIn}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Ionicons name="log-in" size={20} color="#FFF" style={{ marginRight: 8 }} />
                <Text style={styles.buttonText}>Se connecter</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.forgotButton}
            onPress={() => setCurrentView('forgot')}
          >
            <Text style={styles.linkText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Pas encore de compte ?</Text>
            <TouchableOpacity onPress={() => {
              clearFields();
              setCurrentView('signup');
            }}>
              <Text style={styles.linkText}>S'inscrire</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  // Rendu de la vérification OTP
  const renderVerify = () => (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={GRADIENTS.HEADER}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Ionicons name="mail-open" size={50} color={COLORS.WHITE} />
            <Text style={styles.title}>Vérification</Text>
            <Text style={styles.description}>
              Code envoyé à {verifyData.email}
            </Text>
          </View>
        </LinearGradient>

        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Code de vérification</Text>
          <Text style={styles.otpDescription}>
            Saisissez le code à 6 chiffres envoyé à votre email
          </Text>

          <View style={styles.otpContainer}>
            <InputField
              icon="keypad-outline"
              placeholder="123456"
              value={otpCode}
              onChangeText={handleOtpCodeChange}
              keyboardType="number-pad"
              maxLength={6}
            />
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleVerifyOTP}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="#FFF" style={{ marginRight: 8 }} />
                <Text style={styles.buttonText}>Vérifier</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.resendButton}
            onPress={handleResendOTP}
            disabled={loading}
          >
            <Text style={styles.linkText}>Renvoyer le code</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setCurrentView('signup')}
          >
            <Ionicons name="arrow-back" size={20} color="#007AFF" />
            <Text style={styles.backText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  // Rendu mot de passe oublié
  const renderForgotPassword = () => (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={GRADIENTS.HEADER}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Ionicons name="key" size={50} color={COLORS.WHITE} />
            <Text style={styles.title}>Mot de passe oublié</Text>
            <Text style={styles.description}>
              Saisissez votre email pour recevoir un code
            </Text>
          </View>
        </LinearGradient>

        <View style={styles.formContainer}>
          <InputField
            icon="mail-outline"
            placeholder="Email"
            value={email}
            onChangeText={handleEmailChange}
            keyboardType="email-address"
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleForgotPassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Ionicons name="send" size={20} color="#FFF" style={{ marginRight: 8 }} />
                <Text style={styles.buttonText}>Envoyer le code</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setCurrentView('signin')}
          >
            <Ionicons name="arrow-back" size={20} color="#007AFF" />
            <Text style={styles.backText}>Retour à la connexion</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  // Rendu réinitialisation mot de passe
  const renderResetPassword = () => (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={GRADIENTS.HEADER}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Ionicons name="refresh" size={50} color={COLORS.WHITE} />
            <Text style={styles.title}>Nouveau mot de passe</Text>
            <Text style={styles.description}>
              Code envoyé à {verifyData.email}
            </Text>
          </View>
        </LinearGradient>

        <View style={styles.formContainer}>
          <InputField
            icon="keypad-outline"
            placeholder="Code de vérification"
            value={otpCode}
            onChangeText={handleOtpCodeChange}
            keyboardType="number-pad"
            maxLength={6}
          />

          <InputField
            icon="lock-closed-outline"
            placeholder="Nouveau mot de passe"
            value={newPassword}
            onChangeText={handleNewPasswordChange}
            secureTextEntry={true}
            showPasswordToggle={true}
            showPassword={showNewPassword}
            onTogglePassword={toggleShowNewPassword}
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleResetPassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Ionicons name="save" size={20} color="#FFF" style={{ marginRight: 8 }} />
                <Text style={styles.buttonText}>Modifier le mot de passe</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setCurrentView('signin')}
          >
            <Ionicons name="arrow-back" size={20} color="#007AFF" />
            <Text style={styles.backText}>Retour à la connexion</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  return (
    <>
      {currentView === 'signup' && renderSignUp()}
      {currentView === 'signin' && renderSignIn()}
      {currentView === 'verify' && renderVerify()}
      {currentView === 'forgot' && renderForgotPassword()}
      {currentView === 'reset' && renderResetPassword()}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 50,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.TEXT_ON_PRIMARY,
    marginTop: 10,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.TEXT_ON_PRIMARY,
    opacity: 0.9,
    marginTop: 5,
  },
  description: {
    fontSize: 14,
    color: COLORS.TEXT_ON_PRIMARY,
    opacity: 0.8,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 20,
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 30,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    ...SHADOWS.SMALL,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.TEXT_PRIMARY,
  },
  passwordToggle: {
    padding: 5,
  },
  button: {
    backgroundColor: COLORS.PRIMARY,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: 20,
    ...SHADOWS.MEDIUM,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: COLORS.TEXT_ON_PRIMARY,
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  linkText: {
    fontSize: 14,
    color: COLORS.PRIMARY,
    fontWeight: '600',
    marginLeft: 5,
  },
  forgotButton: {
    alignItems: 'center',
    marginTop: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
  },
  backText: {
    fontSize: 16,
    color: COLORS.PRIMARY,
    marginLeft: 8,
  },
  otpContainer: {
    marginBottom: 20,
  },
  otpDescription: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 20,
  },
  resendButton: {
    alignItems: 'center',
    marginTop: 20,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1D1D1F',
  },
  passwordToggle: {
    padding: 5,
  },
  phoneHelpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 15,
  },
  phoneValidContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 15,
  },
  phoneInvalidContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 15,
  },
  phoneHelpText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginLeft: 8,
  },
  phoneValidText: {
    fontSize: 14,
    color: COLORS.SUCCESS,
    marginLeft: 8,
    fontWeight: '500',
  },
  phoneInvalidText: {
    fontSize: 14,
    color: COLORS.ERROR,
    marginLeft: 8,
    fontWeight: '500',
  },
});

export default AuthScreen;
