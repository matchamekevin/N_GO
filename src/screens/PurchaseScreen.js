import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ticketService } from '../services/ticketService';
import { paymentService } from '../services/paymentService';
import { COLORS, GRADIENTS, SHADOWS } from '../theme/colors';

const PurchaseScreen = ({ navigation, route }) => {
  const [step, setStep] = useState(1); // 1: Sélection route, 2: Type ticket, 3: Paiement, 4: Confirmation
  const [loading, setLoading] = useState(false);
  const [stations, setStations] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [ticketTypes, setTicketTypes] = useState([]);
  
  // Sélections de l'utilisateur
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedTicketType, setSelectedTicketType] = useState(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  
  // Modal de confirmation
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      // Charger les données initiales
      const stationsData = await ticketService.getStations();
      const routesData = await ticketService.getRoutes();
      const ticketTypesData = await ticketService.getTicketTypes();
      
      setStations(stationsData.data || []);
      setRoutes(routesData.data || []);
      setTicketTypes(ticketTypesData.data || []);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les données');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!selectedRoute || !selectedTicketType || !selectedPaymentMethod) {
      Alert.alert('Erreur', 'Veuillez compléter toutes les sélections');
      return;
    }

    if (selectedPaymentMethod === 'mobile' && !phoneNumber) {
      Alert.alert('Erreur', 'Veuillez saisir votre numéro de téléphone');
      return;
    }

    setLoading(true);
    try {
      // Traitement du paiement
      const paymentData = {
        amount: selectedTicketType.price,
        method: selectedPaymentMethod,
        phoneNumber: selectedPaymentMethod === 'mobile' ? phoneNumber : null
      };

      const paymentResult = await paymentService.processPayment(paymentData);
      
      if (paymentResult.success) {
        // Créer le ticket
        const ticketData = {
          routeId: selectedRoute.id,
          typeId: selectedTicketType.id,
          paymentId: paymentResult.paymentId
        };

        const ticketResult = await ticketService.createTicket(ticketData);
        
        if (ticketResult.success) {
          Alert.alert(
            'Achat réussi !',
            'Votre ticket a été créé avec succès',
            [
              {
                text: 'Voir mon ticket',
                onPress: () => navigation.navigate('Home', { tab: 'tickets' })
              }
            ]
          );
        } else {
          Alert.alert('Erreur', ticketResult.error);
        }
      } else {
        Alert.alert('Erreur de paiement', paymentResult.error);
      }
    } catch (error) {
      Alert.alert('Erreur', 'Une erreur s\'est produite lors de l\'achat');
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => {
    return (
      <View style={styles.stepIndicator}>
        {[1, 2, 3].map((stepNumber, index) => (
          <View key={stepNumber} style={styles.stepContainer}>
            <View style={[
              styles.stepCircle,
              step >= stepNumber && styles.stepCircleActive
            ]}>
              <Text style={[
                styles.stepText,
                step >= stepNumber && styles.stepTextActive
              ]}>
                {stepNumber}
              </Text>
            </View>
            {index < 2 && (
              <View style={[
                styles.stepLine,
                step > stepNumber && styles.stepLineActive
              ]} />
            )}
          </View>
        ))}
      </View>
    );
  };

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Sélectionner votre trajet</Text>
      <ScrollView style={styles.optionsList}>
        {routes.map((route) => (
          <TouchableOpacity
            key={route.id}
            style={[
              styles.optionCard,
              selectedRoute?.id === route.id && styles.optionCardSelected
            ]}
            onPress={() => setSelectedRoute(route)}
          >
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>{route.name}</Text>
              <Text style={styles.optionDescription}>
                De {route.startStation} à {route.endStation}
              </Text>
              <Text style={styles.optionPrice}>
                {paymentService.formatAmount(route.basePrice)}
              </Text>
            </View>
            {selectedRoute?.id === route.id && (
              <Ionicons name="checkmark-circle" size={24} color={COLORS.SUCCESS} />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
      <TouchableOpacity
        style={[styles.nextButton, !selectedRoute && styles.nextButtonDisabled]}
        onPress={() => selectedRoute && setStep(2)}
        disabled={!selectedRoute}
      >
        <Text style={styles.nextButtonText}>Suivant</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Type de ticket</Text>
      {selectedRoute && (
        <Text style={styles.selectedInfo}>
          Trajet sélectionné: {selectedRoute.name}
        </Text>
      )}
      <ScrollView style={styles.optionsList}>
        {ticketTypes.map((ticketType) => (
          <TouchableOpacity
            key={ticketType.id}
            style={[
              styles.optionCard,
              selectedTicketType?.id === ticketType.id && styles.optionCardSelected
            ]}
            onPress={() => setSelectedTicketType(ticketType)}
          >
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>{ticketType.name}</Text>
              <Text style={styles.optionDescription}>{ticketType.description}</Text>
              <Text style={styles.optionPrice}>
                {paymentService.formatAmount(ticketType.price)}
              </Text>
            </View>
            {selectedTicketType?.id === ticketType.id && (
              <Ionicons name="checkmark-circle" size={24} color={COLORS.SUCCESS} />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setStep(1)}
        >
          <Text style={styles.backButtonText}>Retour</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.nextButton, !selectedTicketType && styles.nextButtonDisabled]}
          onPress={() => selectedTicketType && setStep(3)}
          disabled={!selectedTicketType}
        >
          <Text style={styles.nextButtonText}>Suivant</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Paiement</Text>
      
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Résumé de votre achat</Text>
        <Text style={styles.summaryText}>Trajet: {selectedRoute?.name}</Text>
        <Text style={styles.summaryText}>Ticket: {selectedTicketType?.name}</Text>
        <Text style={styles.summaryPrice}>
          Total: {paymentService.formatAmount(selectedTicketType?.price)}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Méthode de paiement</Text>
      
      <TouchableOpacity
        style={[
          styles.paymentOption,
          selectedPaymentMethod === 'mobile' && styles.paymentOptionSelected
        ]}
        onPress={() => setSelectedPaymentMethod('mobile')}
      >
        <Ionicons name="phone-portrait" size={24} color={COLORS.PRIMARY} />
        <Text style={styles.paymentOptionText}>Paiement mobile (Flooz/TMoney)</Text>
        {selectedPaymentMethod === 'mobile' && (
          <Ionicons name="checkmark-circle" size={20} color={COLORS.SUCCESS} />
        )}
      </TouchableOpacity>

      {selectedPaymentMethod === 'mobile' && (
        <View style={styles.phoneInputContainer}>
          <TextInput
            style={styles.phoneInput}
            placeholder="Numéro de téléphone"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />
        </View>
      )}

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setStep(2)}
        >
          <Text style={styles.backButtonText}>Retour</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.purchaseButton,
            (!selectedPaymentMethod || loading) && styles.purchaseButtonDisabled
          ]}
          onPress={handlePurchase}
          disabled={!selectedPaymentMethod || loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.WHITE} />
          ) : (
            <Text style={styles.purchaseButtonText}>
              Acheter - {paymentService.formatAmount(selectedTicketType?.price)}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && step === 1) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.PRIMARY} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderStepIndicator()}
      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.SURFACE,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND,
  },
  loadingText: {
    marginTop: 10,
    color: COLORS.TEXT_SECONDARY,
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: COLORS.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
    ...SHADOWS.SMALL,
  },
  stepContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.BORDER,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCircleActive: {
    backgroundColor: COLORS.PRIMARY,
  },
  stepText: {
    color: COLORS.TEXT_SECONDARY,
    fontWeight: 'bold',
  },
  stepTextActive: {
    color: COLORS.WHITE,
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: COLORS.BORDER,
    marginHorizontal: 5,
  },
  stepLineActive: {
    backgroundColor: COLORS.PRIMARY,
  },
  stepContent: {
    flex: 1,
    padding: 20,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 20,
  },
  selectedInfo: {
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 20,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  optionsList: {
    flex: 1,
  },
  optionCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.SMALL,
  },
  optionCardSelected: {
    borderWidth: 2,
    borderColor: COLORS.PRIMARY,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 4,
  },
  optionPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.PRIMARY,
  },
  summaryCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    ...SHADOWS.SMALL,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 10,
  },
  summaryText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 4,
  },
  summaryPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.PRIMARY,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 15,
  },
  paymentOption: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.SMALL,
  },
  paymentOptionSelected: {
    borderWidth: 2,
    borderColor: COLORS.PRIMARY,
  },
  paymentOptionText: {
    flex: 1,
    fontSize: 16,
    color: COLORS.TEXT_PRIMARY,
    marginLeft: 12,
  },
  phoneInputContainer: {
    marginBottom: 20,
  },
  phoneInput: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  nextButton: {
    backgroundColor: COLORS.PRIMARY,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    flex: 1,
    ...SHADOWS.MEDIUM,
  },
  nextButtonDisabled: {
    backgroundColor: COLORS.TEXT_DISABLED,
  },
  nextButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.PRIMARY,
    flex: 1,
  },
  backButtonText: {
    color: COLORS.PRIMARY,
    fontSize: 16,
    fontWeight: 'bold',
  },
  purchaseButton: {
    backgroundColor: COLORS.SUCCESS,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    flex: 2,
    ...SHADOWS.MEDIUM,
  },
  purchaseButtonDisabled: {
    backgroundColor: COLORS.TEXT_DISABLED,
  },
  purchaseButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PurchaseScreen;
