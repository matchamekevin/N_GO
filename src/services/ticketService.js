import { supabase } from './supabaseClient';

// Service de gestion des tickets SOTRAL
export const ticketService = {
  // Types de tickets disponibles
  getTicketTypes() {
    return [
      {
        id: 'simple',
        name: 'Ticket Simple',
        description: 'Trajet unique',
        price: 200, // FCFA
        validity: '2 heures',
        zones: 'Toutes zones'
      },
      {
        id: 'aller_retour',
        name: 'Aller-Retour',
        description: 'Trajet aller-retour',
        price: 350, // FCFA
        validity: '24 heures',
        zones: 'Toutes zones'
      },
      {
        id: 'journalier',
        name: 'Pass Journalier',
        description: 'Trajets illimités pour la journée',
        price: 800, // FCFA
        validity: '24 heures',
        zones: 'Toutes zones'
      },
      {
        id: 'hebdomadaire',
        name: 'Pass Hebdomadaire',
        description: 'Trajets illimités pour la semaine',
        price: 4500, // FCFA
        validity: '7 jours',
        zones: 'Toutes zones'
      },
      {
        id: 'mensuel',
        name: 'Abonnement Mensuel',
        description: 'Trajets illimités pour le mois',
        price: 15000, // FCFA
        validity: '30 jours',
        zones: 'Toutes zones'
      }
    ];
  },

  // Acheter un ticket
  async purchaseTicket({ userId, ticketTypeId, paymentMethod, amount }) {
    try {
      const ticketTypes = this.getTicketTypes();
      const ticketType = ticketTypes.find(t => t.id === ticketTypeId);
      
      if (!ticketType) {
        throw new Error('Type de ticket invalide');
      }

      // Créer le ticket dans la base de données
      const { data, error } = await supabase
        .from('tickets')
        .insert([
          {
            user_id: userId,
            ticket_type: ticketTypeId,
            ticket_name: ticketType.name,
            price: amount,
            payment_method: paymentMethod,
            purchase_date: new Date().toISOString(),
            validity_end: this.calculateValidityEnd(ticketType.validity),
            status: 'active',
            qr_code: this.generateQRCode()
          }
        ])
        .select()
        .single();

      if (error) throw error;
      
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error.message };
    }
  },

  // Obtenir les tickets de l'utilisateur
  async getUserTickets(userId) {
    try {
      const { data, error } = await supabase
        .from('tickets')
        .select('*')
        .eq('user_id', userId)
        .order('purchase_date', { ascending: false });

      if (error) throw error;
      
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error.message };
    }
  },

  // Valider un ticket
  async validateTicket(ticketId) {
    try {
      const now = new Date().toISOString();
      
      // Vérifier la validité du ticket
      const { data: ticket, error: fetchError } = await supabase
        .from('tickets')
        .select('*')
        .eq('id', ticketId)
        .single();

      if (fetchError) throw fetchError;

      if (ticket.status !== 'active') {
        throw new Error('Ticket non valide');
      }

      if (new Date(ticket.validity_end) < new Date(now)) {
        throw new Error('Ticket expiré');
      }

      // Marquer le ticket comme utilisé
      const { data, error } = await supabase
        .from('tickets')
        .update({ 
          status: 'used',
          used_date: now 
        })
        .eq('id', ticketId)
        .select()
        .single();

      if (error) throw error;
      
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error.message };
    }
  },

  // Calculer la date d'expiration
  calculateValidityEnd(validity) {
    const now = new Date();
    
    switch (validity) {
      case '2 heures':
        return new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();
      case '24 heures':
        return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
      case '7 jours':
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
      case '30 jours':
        return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
      default:
        return new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();
    }
  },

  // Générer un code QR unique
  generateQRCode() {
    return `SOTRAL_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  },

  // Obtenir les stations SOTRAL
  getStations() {
    return [
      { id: 1, name: 'Gare Routière de Lomé', zone: 'Centre', coordinates: { lat: 6.1319, lng: 1.2228 } },
      { id: 2, name: 'Marché de Tokoin', zone: 'Tokoin', coordinates: { lat: 6.1467, lng: 1.2094 } },
      { id: 3, name: 'Université de Lomé', zone: 'Université', coordinates: { lat: 6.1676, lng: 1.2067 } },
      { id: 4, name: 'Aéroport de Lomé', zone: 'Aéroport', coordinates: { lat: 6.1656, lng: 1.2543 } },
      { id: 5, name: 'Port de Lomé', zone: 'Port', coordinates: { lat: 6.1172, lng: 1.2761 } },
      { id: 6, name: 'Marché d\'Assigamé', zone: 'Assigamé', coordinates: { lat: 6.1089, lng: 1.2456 } },
      { id: 7, name: 'Hédzranawoé', zone: 'Hédzranawoé', coordinates: { lat: 6.1544, lng: 1.1978 } },
      { id: 8, name: 'Bè-Plage', zone: 'Bè', coordinates: { lat: 6.1089, lng: 1.2867 } }
    ];
  },

  // Obtenir les itinéraires
  getRoutes() {
    return [
      {
        id: 'ligne1',
        name: 'Ligne 1 - Centre ↔ Université',
        stations: [1, 2, 3],
        color: '#FF6B6B',
        duration: '45 min'
      },
      {
        id: 'ligne2',
        name: 'Ligne 2 - Aéroport ↔ Port',
        stations: [4, 1, 5],
        color: '#4ECDC4',
        duration: '35 min'
      },
      {
        id: 'ligne3',
        name: 'Ligne 3 - Tokoin ↔ Bè-Plage',
        stations: [2, 6, 8],
        color: '#45B7D1',
        duration: '40 min'
      },
      {
        id: 'ligne4',
        name: 'Ligne 4 - Hédzranawoé ↔ Centre',
        stations: [7, 1],
        color: '#96CEB4',
        duration: '25 min'
      }
    ];
  }
};
