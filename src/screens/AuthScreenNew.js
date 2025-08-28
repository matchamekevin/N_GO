import React, { useState } from 'react';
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

const { width, height } = Dimensions.get('window');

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

    if (!validateTogoPhone(phone)) {
      Alert.alert('Erreur', 'Numéro de téléphone togolais invalide\nFormat: 90123456 ou 70123456');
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
      const { data, error } = await authService.signUp({
        email: email.trim().toLowerCase(),
        password,
        nom: nom.trim(),
        phone: phone.trim()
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
      const { data, error } = await authService.signUp({
        email: verifyData.email,
        password: 'temp', // Mot de passe temporaire pour renvoyer l'OTP
        nom: 'temp',
        phone: 'temp'
      });

      Alert.alert('Code renvoyé', 'Un nouveau code a été envoyé à votre email');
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

  // Composant d'input avec icône
  const InputField = ({ 
    icon, 
    placeholder, 
    value, 
    onChangeText, 
    secureTextEntry = false,
    keyboardType = 'default',
    showPasswordToggle = false,
    onTogglePassword,
    showPassword = false,
    maxLength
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
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={maxLength}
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
  );

  // Rendu de l'inscription
  const renderSignUp = () => (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={['#007AFF', '#0051D5']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Ionicons name="bus" size={50} color="#FFF" />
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
            onChangeText={setNom}
          />

          <InputField
            icon="mail-outline"
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <InputField
            icon="call-outline"
            placeholder="Téléphone (ex: 90123456)"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={8}
          />

          <InputField
            icon="lock-closed-outline"
            placeholder="Mot de passe"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
            showPasswordToggle={true}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword(!showPassword)}
          />

          <InputField
            icon="lock-closed-outline"
            placeholder="Confirmer le mot de passe"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={true}
            showPasswordToggle={true}
            showPassword={showConfirmPassword}
            onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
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
          colors={['#007AFF', '#0051D5']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Ionicons name="bus" size={50} color="#FFF" />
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
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <InputField
            icon="lock-closed-outline"
            placeholder="Mot de passe"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
            showPasswordToggle={true}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword(!showPassword)}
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
    <View style={styles.container}>
      <LinearGradient
        colors={['#007AFF', '#0051D5']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Ionicons name="mail-open" size={50} color="#FFF" />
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
            onChangeText={setOtpCode}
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
    </View>
  );

  // Rendu mot de passe oublié
  const renderForgotPassword = () => (
    <View style={styles.container}>
      <LinearGradient
        colors={['#007AFF', '#0051D5']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Ionicons name="key" size={50} color="#FFF" />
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
          onChangeText={setEmail}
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
    </View>
  );

  // Rendu réinitialisation mot de passe
  const renderResetPassword = () => (
    <View style={styles.container}>
      <LinearGradient
        colors={['#007AFF', '#0051D5']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Ionicons name="refresh" size={50} color="#FFF" />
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
          onChangeText={setOtpCode}
          keyboardType="number-pad"
          maxLength={6}
        />

        <InputField
          icon="lock-closed-outline"
          placeholder="Nouveau mot de passe"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry={true}
          showPasswordToggle={true}
          showPassword={showNewPassword}
          onTogglePassword={() => setShowNewPassword(!showNewPassword)}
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
    </View>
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
    backgroundColor: '#F8F9FA',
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
    color: '#FFF',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
    marginTop: 5,
  },
  description: {
    fontSize: 14,
    color: '#FFF',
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
    color: '#1D1D1F',
    marginBottom: 30,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E1E5E9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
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
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: 20,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFF',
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
    color: '#666',
  },
  linkText: {
    fontSize: 14,
    color: '#007AFF',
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
    color: '#007AFF',
    marginLeft: 8,
  },
  otpContainer: {
    marginBottom: 20,
  },
  otpDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 20,
  },
  resendButton: {
    alignItems: 'center',
    marginTop: 20,
  },
});

export default AuthScreen;
