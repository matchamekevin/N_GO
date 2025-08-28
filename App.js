import 'react-native-url-polyfill/auto';
import React, { useState, useEffect } from 'react';
import { SafeAreaView, Text, Alert, StatusBar } from 'react-native';
import AuthScreen from './src/screens/AuthScreen';
import AppNavigator from './src/navigation/AppNavigator';
import { authService } from './src/services/authService';
import { COLORS } from './src/theme/colors';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Vérifier si l'utilisateur est déjà connecté
    checkUser();
  }, []);

  const checkUser = async () => {
    const { user, error } = await authService.getCurrentUser();
    if (user) {
      setUser(user);
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Déconnecter', 
          style: 'destructive',
          onPress: async () => {
            const { error } = await authService.signOut();
            if (error) {
              Alert.alert('Erreur', error);
            } else {
              setUser(null);
              Alert.alert('Succès', 'Déconnexion réussie');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center',
        backgroundColor: COLORS.BACKGROUND 
      }}>
        <StatusBar 
          barStyle="dark-content" 
          backgroundColor={COLORS.BACKGROUND} 
        />
        <Text style={{ color: COLORS.TEXT_PRIMARY }}>Chargement...</Text>
      </SafeAreaView>
    );
  }

  if (user) {
    // Navigation principale SOTRAL pour utilisateur connecté
    return (
      <>
        <StatusBar 
          barStyle="light-content" 
          backgroundColor={COLORS.PRIMARY} 
        />
        <AppNavigator user={user} onLogout={handleLogout} />
      </>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.BACKGROUND }}>
      <StatusBar 
        barStyle="light-content" 
        backgroundColor={COLORS.PRIMARY} 
      />
      <AuthScreen onAuthSuccess={setUser} />
    </SafeAreaView>
  );
}
