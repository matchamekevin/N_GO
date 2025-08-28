import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
  SafeAreaView
} from 'react-native';
import { ticketService } from '../services/ticketService';
import { paymentService } from '../services/paymentService';
import { COLORS, GRADIENTS, SHADOWS } from '../theme/colors';

const HomeScreen = ({ user, onLogout }) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState('tickets'); // tickets, buy, history

  useEffect(() => {
    loadUserTickets();
  }, []);

  const loadUserTickets = async () => {
    setLoading(true);
    const { data, error } = await ticketService.getUserTickets(user.id);
    if (error) {
      Alert.alert('Erreur', error);
    } else {
      setTickets(data || []);
    }
    setLoading(false);
  };

  const handleTicketPurchase = (ticketType) => {
    // Navigation vers l'écran d'achat
    if (navigation) {
      navigation.navigate('Purchase', { selectedTicketType: ticketType });
    } else {
      Alert.alert(
        'Acheter un ticket',
        `${ticketType.name}\nPrix: ${paymentService.formatAmount(ticketType.price)}`,
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Acheter', onPress: () => console.log('Achat:', ticketType) }
        ]
      );
    }
  };

  const renderActiveTickets = () => {
    const activeTickets = tickets.filter(ticket => 
      ticket.status === 'active' && 
      new Date(ticket.validity_end) > new Date()
    );

    return (
      <ScrollView style={styles.tabContent}>
        <Text style={styles.sectionTitle}>Mes Tickets Actifs</Text>
        {activeTickets.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>🎫</Text>
            <Text style={styles.emptyTitle}>Aucun ticket actif</Text>
            <Text style={styles.emptySubtitle}>
              Achetez un ticket pour commencer vos trajets SOTRAL
            </Text>
          </View>
        ) : (
          activeTickets.map(ticket => (
            <TouchableOpacity key={ticket.id} style={styles.ticketCard}>
              <View style={styles.ticketHeader}>
                <Text style={styles.ticketName}>{ticket.ticket_name}</Text>
                <Text style={styles.ticketPrice}>
                  {paymentService.formatAmount(ticket.price)}
                </Text>
              </View>
              <Text style={styles.ticketCode}>Code: {ticket.qr_code}</Text>
              <Text style={styles.ticketExpiry}>
                Expire le: {new Date(ticket.validity_end).toLocaleDateString('fr-FR')}
              </Text>
              <View style={styles.ticketFooter}>
                <View style={[styles.statusBadge, styles.statusActive]}>
                  <Text style={styles.statusText}>Actif</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    );
  };

  const renderBuyTickets = () => {
    const ticketTypes = ticketService.getTicketTypes();

    return (
      <ScrollView style={styles.tabContent}>
        <Text style={styles.sectionTitle}>Acheter un Ticket</Text>
        <Text style={styles.sectionSubtitle}>
          Choisissez votre type de ticket pour les transports SOTRAL
        </Text>
        
        {ticketTypes.map(ticketType => (
          <TouchableOpacity
            key={ticketType.id}
            style={styles.buyTicketCard}
            onPress={() => handleTicketPurchase(ticketType)}
          >
            <View style={styles.buyTicketContent}>
              <View style={styles.buyTicketInfo}>
                <Text style={styles.buyTicketName}>{ticketType.name}</Text>
                <Text style={styles.buyTicketDescription}>
                  {ticketType.description}
                </Text>
                <Text style={styles.buyTicketDetails}>
                  Validité: {ticketType.validity} • {ticketType.zones}
                </Text>
              </View>
              <View style={styles.buyTicketPrice}>
                <Text style={styles.buyTicketPriceText}>
                  {paymentService.formatAmount(ticketType.price)}
                </Text>
                <Text style={styles.buyTicketButton}>Acheter</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  const renderHistory = () => {
    const expiredTickets = tickets.filter(ticket => 
      ticket.status === 'used' || 
      new Date(ticket.validity_end) <= new Date()
    );

    return (
      <ScrollView style={styles.tabContent}>
        <Text style={styles.sectionTitle}>Historique</Text>
        {expiredTickets.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>📋</Text>
            <Text style={styles.emptyTitle}>Aucun historique</Text>
            <Text style={styles.emptySubtitle}>
              Vos tickets utilisés apparaîtront ici
            </Text>
          </View>
        ) : (
          expiredTickets.map(ticket => (
            <View key={ticket.id} style={styles.historyCard}>
              <View style={styles.ticketHeader}>
                <Text style={styles.ticketName}>{ticket.ticket_name}</Text>
                <Text style={styles.ticketPrice}>
                  {paymentService.formatAmount(ticket.price)}
                </Text>
              </View>
              <Text style={styles.historyDate}>
                Acheté le: {new Date(ticket.purchase_date).toLocaleDateString('fr-FR')}
              </Text>
              <View style={styles.ticketFooter}>
                <View style={[
                  styles.statusBadge, 
                  ticket.status === 'used' ? styles.statusUsed : styles.statusExpired
                ]}>
                  <Text style={styles.statusText}>
                    {ticket.status === 'used' ? 'Utilisé' : 'Expiré'}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A73E8" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>SOTRAL</Text>
          <Text style={styles.headerSubtitle}>Transport Public Togo</Text>
        </View>
        <TouchableOpacity style={styles.profileButton} onPress={onLogout}>
          <Text style={styles.profileText}>
            {user?.user_metadata?.nom?.charAt(0) || user?.email?.charAt(0) || '?'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* User Info */}
      <View style={styles.userInfo}>
        <Text style={styles.welcomeText}>
          Bienvenue, {user?.user_metadata?.nom || user?.email}
        </Text>
        <Text style={styles.balanceText}>
          Solde: {paymentService.formatAmount(0)} {/* À connecter avec le vrai solde */}
        </Text>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'tickets' && styles.activeTab]}
          onPress={() => setSelectedTab('tickets')}
        >
          <Text style={[styles.tabText, selectedTab === 'tickets' && styles.activeTabText]}>
            Mes Tickets
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'buy' && styles.activeTab]}
          onPress={() => setSelectedTab('buy')}
        >
          <Text style={[styles.tabText, selectedTab === 'buy' && styles.activeTabText]}>
            Acheter
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'history' && styles.activeTab]}
          onPress={() => setSelectedTab('history')}
        >
          <Text style={[styles.tabText, selectedTab === 'history' && styles.activeTabText]}>
            Historique
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {selectedTab === 'tickets' && renderActiveTickets()}
      {selectedTab === 'buy' && renderBuyTickets()}
      {selectedTab === 'history' && renderHistory()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.SURFACE,
  },
  header: {
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: 20,
    paddingVertical: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...SHADOWS.MEDIUM,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.TEXT_ON_PRIMARY,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.TEXT_ON_PRIMARY,
    opacity: 0.8,
    marginTop: 2,
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.WHITE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.PRIMARY,
  },
  userInfo: {
    backgroundColor: COLORS.WHITE,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  welcomeText: {
    fontSize: 16,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 4,
  },
  balanceText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.PRIMARY,
  },
  tabText: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '500',
  },
  activeTabText: {
    color: COLORS.PRIMARY,
    fontWeight: 'bold',
  },
  tabContent: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  ticketCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...SHADOWS.SMALL,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ticketName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
  },
  ticketPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.PRIMARY,
  },
  ticketCode: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 4,
  },
  ticketExpiry: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 12,
  },
  ticketFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusActive: {
    backgroundColor: COLORS.SUCCESS_LIGHT,
  },
  statusUsed: {
    backgroundColor: '#FFF3E0',
  },
  statusExpired: {
    backgroundColor: COLORS.ERROR_LIGHT,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.TEXT_PRIMARY,
  },
  buyTicketCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    marginBottom: 12,
    ...SHADOWS.SMALL,
  },
  buyTicketContent: {
    flexDirection: 'row',
    padding: 16,
  },
  buyTicketInfo: {
    flex: 1,
    marginRight: 16,
  },
  buyTicketName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 4,
  },
  buyTicketDescription: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 4,
  },
  buyTicketDetails: {
    fontSize: 12,
    color: COLORS.TEXT_DISABLED,
  },
  buyTicketPrice: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  buyTicketPriceText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.PRIMARY,
    marginBottom: 8,
  },
  buyTicketButton: {
    backgroundColor: COLORS.PRIMARY,
    color: COLORS.TEXT_ON_PRIMARY,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 'bold',
    overflow: 'hidden',
  },
  historyCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...SHADOWS.SMALL,
  },
  historyDate: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 12,
  },
});

export default HomeScreen;
