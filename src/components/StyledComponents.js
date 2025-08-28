import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, SHADOWS } from '../theme/colors';

// Bouton principal avec le style de l'application
export const PrimaryButton = ({ 
  title, 
  onPress, 
  disabled = false, 
  loading = false,
  style = {},
  textStyle = {},
  useGradient = false 
}) => {
  const ButtonComponent = useGradient ? LinearGradient : TouchableOpacity;
  const buttonProps = useGradient 
    ? { colors: GRADIENTS.BUTTON }
    : { activeOpacity: 0.8 };

  return (
    <ButtonComponent
      {...buttonProps}
      style={[
        styles.primaryButton,
        disabled && styles.primaryButtonDisabled,
        useGradient ? {} : { backgroundColor: COLORS.PRIMARY },
        style
      ]}
      onPress={disabled || loading ? null : onPress}
    >
      {useGradient ? (
        <View style={styles.gradientButtonContent}>
          <Text style={[styles.primaryButtonText, textStyle]}>
            {loading ? 'Chargement...' : title}
          </Text>
        </View>
      ) : (
        <Text style={[styles.primaryButtonText, textStyle]}>
          {loading ? 'Chargement...' : title}
        </Text>
      )}
    </ButtonComponent>
  );
};

// Bouton secondaire avec bordure
export const SecondaryButton = ({ 
  title, 
  onPress, 
  disabled = false,
  style = {},
  textStyle = {} 
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.secondaryButton,
        disabled && styles.secondaryButtonDisabled,
        style
      ]}
      onPress={disabled ? null : onPress}
      activeOpacity={0.8}
    >
      <Text style={[styles.secondaryButtonText, textStyle]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

// Carte avec style uniforme
export const Card = ({ children, style = {} }) => {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
};

// Header avec gradient
export const GradientHeader = ({ children, style = {} }) => {
  return (
    <LinearGradient
      colors={GRADIENTS.HEADER}
      style={[styles.gradientHeader, style]}
    >
      {children}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.MEDIUM,
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: COLORS.TEXT_ON_PRIMARY,
    fontSize: 16,
    fontWeight: '600',
  },
  gradientButtonContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButton: {
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.PRIMARY,
    backgroundColor: COLORS.WHITE,
  },
  secondaryButtonDisabled: {
    opacity: 0.6,
    borderColor: COLORS.TEXT_DISABLED,
  },
  secondaryButtonText: {
    color: COLORS.PRIMARY,
    fontSize: 16,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...SHADOWS.SMALL,
  },
  gradientHeader: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
});
