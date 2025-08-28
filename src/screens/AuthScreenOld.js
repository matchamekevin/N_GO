import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  ScrollView 
} from 'react-native';
import { authService } from '../services/authService';

const AuthScreen = ({ onAuthSuccess }) => {
  const [currentView, setCurrentView] = useState('signup'); // signup, signin, verify, forgot, reset
  const [loading, setLoading] = useState(false);
  
  // États pour l'inscription
  const [signupData, setSignupData] = useState({
    email: '',
    nom: '',
    password: '',
    confirmPassword: '',
    phone: '',
    error: ''
  });

  // États pour la connexion
  const [signinData, setSigninData] = useState({
    email: '',
    password: '',
    error: ''
  });

  // États pour la vérification OTP
  const [verifyData, setVerifyData] = useState({
    email: '',
    otp: '',
    error: ''
  });

  // États pour le mot de passe oublié
  const [forgotData, setForgotData] = useState({
    email: '',
    error: ''
  });

  // États pour la réinitialisation
  const [resetData, setResetData] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmNewPassword: '',
    error: ''
  });

  // Validation de l'email
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Validation du téléphone togolais
  const validateTogoPhone = (phone) => {
    // Format: +228 XX XX XX XX ou 228XXXXXXXX ou XXXXXXXX
    const togoPhoneRegex = /^(\+228|228)?[79]\d{7}$/;
    return togoPhoneRegex.test(phone.replace(/\s/g, ''));
  };

  // Inscription
  const handleSignUp = async () => {
    const { email, nom, password, confirmPassword, phone } = signupData;
    
    // Validations
    if (!email || !nom || !password || !confirmPassword || !phone) {
      setSignupData(prev => ({ ...prev, error: 'Tous les champs sont obligatoires' }));
      return;
    }

    if (!validateEmail(email)) {
      setSignupData(prev => ({ ...prev, error: 'Email invalide' }));
      return;
    }

    if (password !== confirmPassword) {
      setSignupData(prev => ({ ...prev, error: 'Les mots de passe ne correspondent pas' }));
      return;
    }

    if (password.length < 6) {
      setSignupData(prev => ({ ...prev, error: 'Le mot de passe doit contenir au moins 6 caractères' }));
      return;
    }

    if (!validateTogoPhone(phone)) {
      setSignupData(prev => ({ ...prev, error: 'Numéro de téléphone togolais invalide' }));
      return;
    }

    setLoading(true);
    setSignupData(prev => ({ ...prev, error: '' }));

    const { data, error } = await authService.signUp({
      email,
      password,
      nom,
      phone
    });

    setLoading(false);

    if (error) {
      setSignupData(prev => ({ ...prev, error }));
    } else {
      setVerifyData(prev => ({ ...prev, email }));
      setCurrentView('verify');
      Alert.alert('Succès', 'Un code de vérification a été envoyé à votre email');
    }
  };

  // Vérification OTP inscription
  const handleVerifyOTP = async () => {
    const { email, otp } = verifyData;

    if (!otp || otp.length !== 6) {
      setVerifyData(prev => ({ ...prev, error: 'Code OTP invalide (6 chiffres requis)' }));
      return;
    }

    setLoading(true);
    setVerifyData(prev => ({ ...prev, error: '' }));

    const { data, error } = await authService.verifySignUpOTP({
      email,
      token: otp
    });

    setLoading(false);

    if (error) {
      setVerifyData(prev => ({ ...prev, error }));
    } else {
      Alert.alert('Succès', 'Compte vérifié avec succès !');
      setCurrentView('signin');
    }
  };

  // Connexion
  const handleSignIn = async () => {
    const { email, password } = signinData;

    if (!email || !password) {
      setSigninData(prev => ({ ...prev, error: 'Email et mot de passe requis' }));
      return;
    }

    if (!validateEmail(email)) {
      setSigninData(prev => ({ ...prev, error: 'Email invalide' }));
      return;
    }

    setLoading(true);
    setSigninData(prev => ({ ...prev, error: '' }));

    const { data, error } = await authService.signIn({
      email,
      password
    });

    setLoading(false);

    if (error) {
      setSigninData(prev => ({ ...prev, error }));
    } else {
      Alert.alert('Succès', 'Connexion réussie !');
      onAuthSuccess && onAuthSuccess(data.user);
    }
  };

  // Demande de réinitialisation
  const handleForgotPassword = async () => {
    const { email } = forgotData;

    if (!email) {
      setForgotData(prev => ({ ...prev, error: 'Email requis' }));
      return;
    }

    if (!validateEmail(email)) {
      setForgotData(prev => ({ ...prev, error: 'Email invalide' }));
      return;
    }

    setLoading(true);
    setForgotData(prev => ({ ...prev, error: '' }));

    const { data, error } = await authService.resetPasswordRequest({ email });

    setLoading(false);

    if (error) {
      setForgotData(prev => ({ ...prev, error }));
    } else {
      setResetData(prev => ({ ...prev, email }));
      setCurrentView('reset');
      Alert.alert('Succès', 'Code de réinitialisation envoyé à votre email');
    }
  };

  // Réinitialisation du mot de passe
  const handleResetPassword = async () => {
    const { email, otp, newPassword, confirmNewPassword } = resetData;

    if (!otp || !newPassword || !confirmNewPassword) {
      setResetData(prev => ({ ...prev, error: 'Tous les champs sont requis' }));
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setResetData(prev => ({ ...prev, error: 'Les mots de passe ne correspondent pas' }));
      return;
    }

    if (newPassword.length < 6) {
      setResetData(prev => ({ ...prev, error: 'Le mot de passe doit contenir au moins 6 caractères' }));
      return;
    }

    setLoading(true);
    setResetData(prev => ({ ...prev, error: '' }));

    const { data, error } = await authService.verifyResetPasswordOTP({
      email,
      token: otp,
      newPassword
    });

    setLoading(false);

    if (error) {
      setResetData(prev => ({ ...prev, error }));
    } else {
      Alert.alert('Succès', 'Mot de passe réinitialisé avec succès !');
      setCurrentView('signin');
    }
  };

  // Rendu de l'inscription
  const renderSignUp = () => (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Inscription</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={signupData.email}
        onChangeText={(text) => setSignupData(prev => ({ ...prev, email: text }))}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Nom complet"
        value={signupData.nom}
        onChangeText={(text) => setSignupData(prev => ({ ...prev, nom: text }))}
      />

      <TextInput
        style={styles.input}
        placeholder="Numéro de téléphone (Togo)"
        value={signupData.phone}
        onChangeText={(text) => setSignupData(prev => ({ ...prev, phone: text }))}
        keyboardType="phone-pad"
      />

      <TextInput
        style={styles.input}
        placeholder="Mot de passe"
        value={signupData.password}
        onChangeText={(text) => setSignupData(prev => ({ ...prev, password: text }))}
        secureTextEntry
      />

      <TextInput
        style={styles.input}
        placeholder="Confirmer le mot de passe"
        value={signupData.confirmPassword}
        onChangeText={(text) => setSignupData(prev => ({ ...prev, confirmPassword: text }))}
        secureTextEntry
      />

      {signupData.error ? <Text style={styles.error}>{signupData.error}</Text> : null}

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleSignUp}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Inscription...' : 'S\'inscrire'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setCurrentView('signin')}>
        <Text style={styles.link}>Déjà un compte ? Se connecter</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  // Rendu de la vérification OTP
  const renderVerify = () => (
    <View style={styles.container}>
      <Text style={styles.title}>Vérification</Text>
      <Text style={styles.subtitle}>
        Un code de vérification a été envoyé à {verifyData.email}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Code de vérification (6 chiffres)"
        value={verifyData.otp}
        onChangeText={(text) => setVerifyData(prev => ({ ...prev, otp: text }))}
        keyboardType="number-pad"
        maxLength={6}
      />

      {verifyData.error ? <Text style={styles.error}>{verifyData.error}</Text> : null}

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleVerifyOTP}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Vérification...' : 'Vérifier'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setCurrentView('signup')}>
        <Text style={styles.link}>Retour à l'inscription</Text>
      </TouchableOpacity>
    </View>
  );

  // Rendu de la connexion
  const renderSignIn = () => (
    <View style={styles.container}>
      <Text style={styles.title}>Connexion</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={signinData.email}
        onChangeText={(text) => setSigninData(prev => ({ ...prev, email: text }))}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Mot de passe"
        value={signinData.password}
        onChangeText={(text) => setSigninData(prev => ({ ...prev, password: text }))}
        secureTextEntry
      />

      {signinData.error ? <Text style={styles.error}>{signinData.error}</Text> : null}

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleSignIn}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Connexion...' : 'Se connecter'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setCurrentView('forgot')}>
        <Text style={styles.link}>Mot de passe oublié ?</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setCurrentView('signup')}>
        <Text style={styles.link}>Pas de compte ? S'inscrire</Text>
      </TouchableOpacity>
    </View>
  );

  // Rendu mot de passe oublié
  const renderForgotPassword = () => (
    <View style={styles.container}>
      <Text style={styles.title}>Mot de passe oublié</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={forgotData.email}
        onChangeText={(text) => setForgotData(prev => ({ ...prev, email: text }))}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      {forgotData.error ? <Text style={styles.error}>{forgotData.error}</Text> : null}

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleForgotPassword}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Envoi...' : 'Envoyer le code'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setCurrentView('signin')}>
        <Text style={styles.link}>Retour à la connexion</Text>
      </TouchableOpacity>
    </View>
  );

  // Rendu réinitialisation
  const renderResetPassword = () => (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Réinitialiser le mot de passe</Text>
      <Text style={styles.subtitle}>
        Code envoyé à {resetData.email}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Code de vérification"
        value={resetData.otp}
        onChangeText={(text) => setResetData(prev => ({ ...prev, otp: text }))}
        keyboardType="number-pad"
      />

      <TextInput
        style={styles.input}
        placeholder="Nouveau mot de passe"
        value={resetData.newPassword}
        onChangeText={(text) => setResetData(prev => ({ ...prev, newPassword: text }))}
        secureTextEntry
      />

      <TextInput
        style={styles.input}
        placeholder="Confirmer le nouveau mot de passe"
        value={resetData.confirmNewPassword}
        onChangeText={(text) => setResetData(prev => ({ ...prev, confirmNewPassword: text }))}
        secureTextEntry
      />

      {resetData.error ? <Text style={styles.error}>{resetData.error}</Text> : null}

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleResetPassword}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Réinitialisation...' : 'Réinitialiser'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setCurrentView('signin')}>
        <Text style={styles.link}>Retour à la connexion</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  return (
    <>
      {currentView === 'signup' && renderSignUp()}
      {currentView === 'verify' && renderVerify()}
      {currentView === 'signin' && renderSignIn()}
      {currentView === 'forgot' && renderForgotPassword()}
      {currentView === 'reset' && renderResetPassword()}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  link: {
    color: '#007AFF',
    textAlign: 'center',
    marginTop: 10,
    fontSize: 16,
  },
  error: {
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 15,
    fontSize: 14,
  },
});

export default AuthScreen;
