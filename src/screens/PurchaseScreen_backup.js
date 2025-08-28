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
    try {
      setLoading(true);
      const [stationsResult, routesResult, ticketTypesResult] = await Promise.all([
        ticketService.getStations(),
        ticketService.getRoutes(),
        ticketService.getTicketTypes()
      ]);

      if (stationsResult.success) setStations(stationsResult.data);
      if (routesResult.success) setRoutes(routesResult.data);
      if (ticketTypesResult.success) setTicketTypes(ticketTypesResult.data);
    } catch (error) {
      Alert.alert('Erreur, 'Impossible de charger les données');
    } finally {
      setLoading(false);
    }
  };

  const handleRouteSelection = (route) => {
    setSelectedRoute(route);
    setStep(2);
  };

  const handleTicketTypeSelection = (ticketType) => {
    setSelectedTicketType(ticketType);
    setStep(3);
  };

  const handlePaymentMethodSelection = (method) => {
    setSelectedPaymentMethod(method);
    if (method === 'flooz' || method === 't_money') {
      // Demander le numéro de téléphone
      setStep(3.5);
    } else {
      setShowConfirmModal(true);
    }
  };

  const validateAndConfirm = () => {
    if (selectedPaymentMethod === 'flooz' || selectedPaymentMethod === 't_money') {
      if (!phoneNumber) {
        Alert.alert('Erreur, 'Veuillez saisir votre numéro de téléphone');
        return;
      }
      
      const validation = paymentService.validatePhoneNumber(phoneNumber, selectedPaymentMethod);
      if (!validation.isValid) {
        Alert.alert('Erreur, validation.message);
        return;
      }
    }
    
    setShowConfirmModal(true);
  };

  const processPurchase = async () => {
    try {
      setLoading(true);
      setShowConfirmModal(false);

      // 1. Initier le paiement
      const paymentResult = await paymentService.initiatePayment({
        amount: selectedTicketType.prix,
        method: selectedPaymentMethod,
        phoneNumber: phoneNumber,
        description: `Ticket ${selectedTicketType.nom} - ${selectedRoute.nom}`
      });

      if (!paymentResult.success) {
        Alert.alert('Erreur de paiement, paymentResult.error);
        return;
      }

      // 2. Simuler la confirmation du paiement (en réalité, cela viendrait du provider)
      // Dans une vraie app, vous attendriez la callback du service de paiement
      await new Promise(resolve => setTimeout(resolve, 2000));

      const confirmResult = await paymentService.confirmPayment(
        paymentResult.data.transactionId
      );

      if (!confirmResult.success) {
        Alert.alert('Erreur, 'Le paiement n\'a pas pu être confirmé');
        return;
      }

      // 3. Créer le ticket
      const ticketResult = await ticketService.purchaseTicket({
        ticketTypeId: selectedTicketType.id,
        routeId: selectedRoute.id,
        amount: selectedTicketType.prix,
        paymentMethod: selectedPaymentMethod,
        transactionId: paymentResult.data.transactionId
      });

      if (ticketResult.success) {
        Alert.alert(
          'Achat réussi !,
          `Votre ticket ${selectedTicketType.nom} a été acheté avec succès.`,
          [
            {
              text: 'Voir mon ticket,
              onPress: () => navigation.navigate('Home, { tab: 'tickets' })
            }
          ]
        );
        
        // Reset du formulaire
        setStep(1);
        setSelectedRoute(null);
        setSelectedTicketType(null);
        setSelectedPaymentMethod(null);
        setPhoneNumber('');
      } else {
        Alert.alert('Erreur, ticketResult.error);
      }
    } catch (error) {
      Alert.alert('Erreur, 'Une erreur s\'est produite lors de l\'achat');
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {[1, 2, 3, 4].map((stepNumber) => (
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
          {stepNumber < 4 && (
            <View style={[
              styles.stepLine,
              step > stepNumber && styles.stepLineActive
            ]} />
          )}
        </View>
      ))}
    </View>
  );

  const renderRouteSelection = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Choisissez votre trajet</Text>
      <ScrollView style={styles.optionsList}>
        {routes.map((route) => (
          <TouchableOpacity
            key={route.id}
            style={styles.optionCard}
            onPress={() => handleRouteSelection(route)}
          >
            <View style={styles.routeInfo}>
              <Text style={styles.routeName}>{route.nom}</Text>
              <Text style={styles.routeDetails}>
                Ligne {route.numero_ligne} • {route.duree_estimee} min
              </Text>
              <Text style={styles.routePrice}>
                {paymentService.formatAmount(route.prix_base)} FCFA
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="COLORS.TEXT_SECONDARY" />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderTicketTypeSelection = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Type de ticket</Text>
      <Text style={styles.selectedRoute}>
        Route sélectionnée: {selectedRoute?.nom}
      </Text>
      
      <ScrollView style={styles.optionsList}>
        {ticketTypes.map((ticketType) => (
          <TouchableOpacity
            key={ticketType.id}
            style={styles.optionCard}
            onPress={() => handleTicketTypeSelection(ticketType)}
          >
            <View style={styles.ticketInfo}>
              <Text style={styles.ticketName}>{ticketType.nom}</Text>
              <Text style={styles.ticketDescription}>{ticketType.description}</Text>
              <Text style={styles.ticketPrice}>
                {paymentService.formatAmount(ticketType.prix)} FCFA
              </Text>
              <Text style={styles.ticketValidity}>
                Validité: {ticketType.validite_heures}h
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="COLORS.TEXT_SECONDARY" />
          </TouchableOpacity>
        ))}
      </ScrollView>
      
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => setStep(1)}
      >
        <Ionicons name="arrow-back" size={20} color="COLORS.PRIMARY" />
        <Text style={styles.backButtonText}>Retour</Text>
      </TouchableOpacity>
    </View>
  );

  const renderPaymentMethodSelection = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Mode de paiement</Text>
      <Text style={styles.selectedInfo}>
        {selectedTicketType?.nom} - {paymentService.formatAmount(selectedTicketType?.prix)} FCFA
      </Text>

      <View style={styles.paymentMethods}>
        <TouchableOpacity
          style={styles.paymentMethod}
          onPress={() => handlePaymentMethodSelection('flooz')}
        >
          <View style={styles.paymentIcon}>
            <Text style={styles.paymentIconText}>F</Text>
          </View>
          <View style={styles.paymentInfo}>
            <Text style={styles.paymentName}>Flooz</Text>
            <Text style={styles.paymentDescription}>Moov Africa Togo</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="COLORS.TEXT_SECONDARY" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.paymentMethod}
          onPress={() => handlePaymentMethodSelection('t_money')}
        >
          <View style={[styles.paymentIcon, { backgroundColor: '#FF6B00' }]}>
            <Text style={styles.paymentIconText}>T</Text>
          </View>
          <View style={styles.paymentInfo}>
            <Text style={styles.paymentName}>T-Money</Text>
            <Text style={styles.paymentDescription}>Togocom</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="COLORS.TEXT_SECONDARY" />
        </TouchableOpacity>
      </View>

      {/* Formulaire de numéro de téléphone si nécessaire */}
      {step === 3.5 && (
        <View style={styles.phoneForm}>
          <Text style={styles.phoneLabel}>
            Numéro {selectedPaymentMethod === 'flooz' ? 'Flooz' : 'T-Money'}
          </Text>
          <TextInput
            style={styles.phoneInput}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            placeholder="Exemple: 90123456"
            keyboardType="phone-pad"
            maxLength={8}
          />
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={validateAndConfirm}
          >
            <Text style={styles.confirmButtonText}>Continuer</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => setStep(2)}
      >
        <Ionicons name="arrow-back" size={20} color="COLORS.PRIMARY" />
        <Text style={styles.backButtonText}>Retour</Text>
      </TouchableOpacity>
    </View>
  );

  const renderConfirmationModal = () => (
    <Modal
      visible={showConfirmModal}
      transparent={true}
      animationType="slide"
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Confirmation d'achat</Text>
          
          <View style={styles.confirmationDetails}>
            <Text style={styles.confirmLabel}>Route:</Text>
            <Text style={styles.confirmValue}>{selectedRoute?.nom}</Text>
            
            <Text style={styles.confirmLabel}>Ticket:</Text>
            <Text style={styles.confirmValue}>{selectedTicketType?.nom}</Text>
            
            <Text style={styles.confirmLabel}>Prix:</Text>
            <Text style={styles.confirmValue}>
              {paymentService.formatAmount(selectedTicketType?.prix)} FCFA
            </Text>
            
            <Text style={styles.confirmLabel}>Paiement:</Text>
            <Text style={styles.confirmValue}>
              {selectedPaymentMethod === 'flooz' ? 'Flooz' : 'T-Money'}
              {phoneNumber && ` (${phoneNumber})`}
            </Text>
          </View>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowConfirmModal(false)}
            >
              <Text style={styles.cancelButtonText}>Annuler</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.confirmPurchaseButton}
              onPress={processPurchase}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="COLORS.WHITE" />
              ) : (
                <Text style={styles.confirmPurchaseText}>Confirmer</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (loading && step === 1) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="COLORS.PRIMARY" />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderStepIndicator()}
      
      {step === 1 && renderRouteSelection()}
      {step === 2 && renderTicketTypeSelection()}
      {(step === 3 || step === 3.5) && renderPaymentMethodSelection()}
      
      {renderConfirmationModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.SURFACE,
  },
  stepIndicator: {
    flexDirection: 'row,
    justifyContent: 'center,
    alignItems: 'center,
    paddingVertical: 20,
    backgroundColor: COLORS.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  stepContainer: {
    flexDirection: 'row,
    alignItems: 'center,
  },
  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.BORDER,
    justifyContent: 'center,
    alignItems: 'center,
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
  selectedRoute: {
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 20,
    fontStyle: 'italic,
  },
  selectedInfo: {
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 20,
    textAlign: 'center,
  },
  optionsList: {
    flex: 1,
  },
  optionCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row,
    alignItems: 'center,
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  routeInfo: {
    flex: 1,
  },
  routeName: {
    fontSize: 18,
    fontWeight: '600,
    color: '#1D1D1F,
    marginBottom: 4,
  },
  routeDetails: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 4,
  },
  routePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.PRIMARY,
  },
  ticketInfo: {
    flex: 1,
  },
  ticketName: {
    fontSize: 18,
    fontWeight: '600,
    color: '#1D1D1F,
    marginBottom: 4,
  },
  ticketDescription: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 8,
  },
  ticketPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.PRIMARY,
    marginBottom: 4,
  },
  ticketValidity: {
    fontSize: 12,
    color: COLORS.TEXT_DISABLED,
  },
  paymentMethods: {
    marginBottom: 30,
  },
  paymentMethod: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row,
    alignItems: 'center,
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00B050,
    justifyContent: 'center,
    alignItems: 'center,
    marginRight: 16,
  },
  paymentIconText: {
    color: COLORS.WHITE,
    fontWeight: 'bold',
    fontSize: 18,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentName: {
    fontSize: 16,
    fontWeight: '600,
    color: '#1D1D1F,
    marginBottom: 2,
  },
  paymentDescription: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  phoneForm: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
  },
  phoneLabel: {
    fontSize: 16,
    fontWeight: '600,
    color: '#1D1D1F,
    marginBottom: 10,
  },
  phoneInput: {
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },
  confirmButton: {
    backgroundColor: COLORS.PRIMARY,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center,
  },
  confirmButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: '600,
  },
  backButton: {
    flexDirection: 'row,
    alignItems: 'center,
    alignSelf: 'flex-start,
    marginTop: 20,
  },
  backButtonText: {
    color: COLORS.PRIMARY,
    fontSize: 16,
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5),
    justifyContent: 'center,
    alignItems: 'center,
  },
  modalContent: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 16,
    padding: 24,
    width: '90%,
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1D1D1F,
    textAlign: 'center,
    marginBottom: 20,
  },
  confirmationDetails: {
    marginBottom: 30,
  },
  confirmLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginTop: 12,
  },
  confirmValue: {
    fontSize: 16,
    fontWeight: '600,
    color: '#1D1D1F,
    marginTop: 4,
  },
  modalButtons: {
    flexDirection: 'row,
    justifyContent: 'space-between,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center,
    marginRight: 10,
  },
  cancelButtonText: {
    color: COLORS.TEXT_SECONDARY,
    fontSize: 16,
    fontWeight: '600,
  },
  confirmPurchaseButton: {
    flex: 1,
    backgroundColor: COLORS.PRIMARY,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center,
    marginLeft: 10,
  },
  confirmPurchaseText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: '600,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center,
    alignItems: 'center,
    backgroundColor: '#F8F9FA,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
  },
});

export default PurchaseScreen;
