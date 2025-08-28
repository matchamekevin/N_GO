import { supabase } from './supabaseClient';

// Service de paiement mobile pour le Togo (Flooz, T-Money)
export const paymentService = {
  // Méthodes de paiement disponibles au Togo
  getPaymentMethods() {
    return [
      {
        id: 'flooz',
        name: 'Flooz',
        provider: 'Moov Africa',
        icon: '📱',
        color: '#FF6B35',
        prefix: '9',
        description: 'Paiement via Flooz Moov'
      },
      {
        id: 'tmoney',
        name: 'T-Money',
        provider: 'Togocom',
        icon: '💳',
        color: '#1E88E5',
        prefix: '7',
        description: 'Paiement via T-Money Togocom'
      },
      {
        id: 'cash',
        name: 'Espèces',
        provider: 'Paiement comptant',
        icon: '💵',
        color: '#4CAF50',
        prefix: null,
        description: 'Paiement en espèces au guichet'
      }
    ];
  },

  // Valider le numéro de téléphone selon l'opérateur
  validatePhoneNumber(phone, paymentMethodId) {
    // Nettoyer le numéro (supprimer espaces et tirets)
    const cleanPhone = phone.replace(/[\s-]/g, '');
    
    // Format attendu: +228XXXXXXXX, 228XXXXXXXX, ou XXXXXXXX
    const togoRegex = /^(\+228|228)?([79]\d{7})$/;
    const match = cleanPhone.match(togoRegex);
    
    if (!match) {
      return { isValid: false, error: 'Numéro de téléphone togolais invalide' };
    }
    
    const number = match[2]; // Les 8 chiffres sans préfixe
    const firstDigit = number[0];
    
    // Vérifier selon l'opérateur
    switch (paymentMethodId) {
      case 'flooz':
        if (firstDigit !== '9') {
          return { isValid: false, error: 'Numéro Flooz doit commencer par 9' };
        }
        break;
      case 'tmoney':
        if (firstDigit !== '7') {
          return { isValid: false, error: 'Numéro T-Money doit commencer par 7' };
        }
        break;
    }
    
    return { 
      isValid: true, 
      formattedNumber: `+228${number}`,
      operator: firstDigit === '9' ? 'Moov' : 'Togocom'
    };
  },

  // Initier un paiement mobile
  async initiatePayment({ 
    userId, 
    amount, 
    paymentMethodId, 
    phoneNumber, 
    ticketTypeId,
    description 
  }) {
    try {
      // Valider le numéro de téléphone
      if (paymentMethodId !== 'cash') {
        const phoneValidation = this.validatePhoneNumber(phoneNumber, paymentMethodId);
        if (!phoneValidation.isValid) {
          throw new Error(phoneValidation.error);
        }
      }

      // Créer la transaction
      const transactionId = this.generateTransactionId();
      
      const { data, error } = await supabase
        .from('transactions')
        .insert([
          {
            id: transactionId,
            user_id: userId,
            amount: amount,
            payment_method: paymentMethodId,
            phone_number: paymentMethodId !== 'cash' ? phoneNumber : null,
            ticket_type: ticketTypeId,
            description: description,
            status: 'pending',
            created_at: new Date().toISOString()
          }
        ])
        .select()
        .single();

      if (error) throw error;

      // Simuler l'envoi de la demande de paiement
      if (paymentMethodId !== 'cash') {
        await this.sendPaymentRequest(transactionId, phoneNumber, amount, paymentMethodId);
      }
      
      return { 
        data: { 
          transactionId, 
          status: paymentMethodId === 'cash' ? 'success' : 'pending',
          message: paymentMethodId === 'cash' 
            ? 'Paiement en espèces confirmé' 
            : 'Demande de paiement envoyée. Vérifiez votre téléphone.'
        }, 
        error: null 
      };
    } catch (error) {
      return { data: null, error: error.message };
    }
  },

  // Simuler l'envoi de demande de paiement
  async sendPaymentRequest(transactionId, phoneNumber, amount, paymentMethodId) {
    // Dans une vraie application, ici on ferait appel à l'API de l'opérateur
    console.log(`Envoi demande de paiement:
      Transaction: ${transactionId}
      Téléphone: ${phoneNumber}
      Montant: ${amount} FCFA
      Méthode: ${paymentMethodId}
    `);
    
    // Simuler un délai de traitement
    return new Promise(resolve => setTimeout(resolve, 1000));
  },

  // Vérifier le statut d'une transaction
  async checkTransactionStatus(transactionId) {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('id', transactionId)
        .single();

      if (error) throw error;
      
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error.message };
    }
  },

  // Confirmer un paiement (simulé pour la démo)
  async confirmPayment(transactionId) {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .update({ 
          status: 'success',
          confirmed_at: new Date().toISOString()
        })
        .eq('id', transactionId)
        .select()
        .single();

      if (error) throw error;
      
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error.message };
    }
  },

  // Obtenir l'historique des transactions
  async getTransactionHistory(userId) {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error.message };
    }
  },

  // Générer un ID de transaction unique
  generateTransactionId() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `SOTRAL_${timestamp}_${random}`.toUpperCase();
  },

  // Formater le montant en FCFA
  formatAmount(amount) {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount);
  }
};
