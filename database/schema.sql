-- SOTRAL Transport Application Database Schema
-- Tables pour l'application de paiement des tickets SOTRAL au Togo

-- Table des profils utilisateurs
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
  nom TEXT NOT NULL,
  prenom TEXT NOT NULL,
  telephone TEXT UNIQUE NOT NULL,
  date_naissance DATE,
  type_utilisateur TEXT DEFAULT 'passager' CHECK (type_utilisateur IN ('passager', 'conducteur', 'admin')),
  solde_disponible DECIMAL(10,2) DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table des stations SOTRAL
CREATE TABLE public.stations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nom TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  adresse TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  statut TEXT DEFAULT 'active' CHECK (statut IN ('active', 'inactive', 'maintenance')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table des lignes/routes
CREATE TABLE public.routes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nom TEXT NOT NULL,
  numero_ligne TEXT UNIQUE NOT NULL,
  station_depart UUID REFERENCES public.stations(id) NOT NULL,
  station_arrivee UUID REFERENCES public.stations(id) NOT NULL,
  prix_base DECIMAL(8,2) NOT NULL,
  duree_estimee INTEGER, -- en minutes
  distance_km DECIMAL(6,2),
  statut TEXT DEFAULT 'active' CHECK (statut IN ('active', 'inactive', 'maintenance')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table des types de tickets
CREATE TABLE public.ticket_types (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nom TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  prix DECIMAL(8,2) NOT NULL,
  validite_heures INTEGER NOT NULL, -- durée de validité en heures
  nombre_voyages INTEGER DEFAULT 1, -- nombre de voyages autorisés
  type_tarif TEXT CHECK (type_tarif IN ('simple', 'aller_retour', 'abonnement')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table des tickets
CREATE TABLE public.tickets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  ticket_type_id UUID REFERENCES public.ticket_types(id) NOT NULL,
  route_id UUID REFERENCES public.routes(id) NOT NULL,
  qr_code TEXT UNIQUE NOT NULL,
  prix_paye DECIMAL(8,2) NOT NULL,
  statut TEXT DEFAULT 'valide' CHECK (statut IN ('valide', 'utilise', 'expire', 'annule')),
  date_achat TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  date_expiration TIMESTAMP WITH TIME ZONE NOT NULL,
  nombre_utilisations INTEGER DEFAULT 0,
  max_utilisations INTEGER DEFAULT 1,
  transaction_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table des transactions
CREATE TABLE public.transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  ticket_id UUID REFERENCES public.tickets(id),
  montant DECIMAL(10,2) NOT NULL,
  type_transaction TEXT CHECK (type_transaction IN ('achat_ticket', 'rechargement', 'remboursement')),
  methode_paiement TEXT CHECK (methode_paiement IN ('flooz', 't_money', 'carte', 'especes')),
  statut TEXT DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'valide', 'echec', 'annule')),
  reference_externe TEXT, -- référence du paiement mobile (Flooz/T-Money)
  telephone_paiement TEXT,
  date_transaction TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  date_validation TIMESTAMP WITH TIME ZONE,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table des validations de tickets
CREATE TABLE public.validations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_id UUID REFERENCES public.tickets(id) NOT NULL,
  station_id UUID REFERENCES public.stations(id),
  date_validation TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  type_validation TEXT CHECK (type_validation IN ('montee', 'descente', 'controle')),
  validateur TEXT, -- ID du validateur/contrôleur
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes pour optimiser les performances
CREATE INDEX idx_profiles_telephone ON public.profiles(telephone);
CREATE INDEX idx_tickets_user_id ON public.tickets(user_id);
CREATE INDEX idx_tickets_qr_code ON public.tickets(qr_code);
CREATE INDEX idx_tickets_statut ON public.tickets(statut);
CREATE INDEX idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX idx_transactions_statut ON public.transactions(statut);
CREATE INDEX idx_validations_ticket_id ON public.validations(ticket_id);
CREATE INDEX idx_routes_stations ON public.routes(station_depart, station_arrivee);

-- Triggers pour mettre à jour updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

-- RLS (Row Level Security)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.validations ENABLE ROW LEVEL SECURITY;

-- Politiques de sécurité
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own tickets" ON public.tickets
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view own transactions" ON public.transactions
  FOR SELECT USING (auth.uid() = user_id);

-- Insertion des données de base

-- Types de tickets SOTRAL
INSERT INTO public.ticket_types (nom, code, description, prix, validite_heures, nombre_voyages, type_tarif) VALUES
('Ticket Simple', 'SIMPLE', 'Ticket pour un voyage simple', 200.00, 2, 1, 'simple'),
('Ticket Aller-Retour', 'ALLER_RETOUR', 'Ticket pour un voyage aller-retour', 350.00, 24, 2, 'aller_retour'),
('Pass Journalier', 'JOURNALIER', 'Voyages illimités pour une journée', 1000.00, 24, 999, 'abonnement'),
('Pass Hebdomadaire', 'HEBDOMADAIRE', 'Voyages illimités pour une semaine', 5000.00, 168, 999, 'abonnement'),
('Pass Mensuel', 'MENSUEL', 'Voyages illimités pour un mois', 15000.00, 720, 999, 'abonnement');

-- Stations principales de Lomé
INSERT INTO public.stations (nom, code, adresse, latitude, longitude) VALUES
('Gare Routière', 'GARE', 'Centre-ville de Lomé', 6.1319, 1.2228),
('Université de Lomé', 'UL', 'Campus universitaire', 6.1629, 1.2314),
('Marché Grand', 'MARCHE', 'Grand Marché de Lomé', 6.1372, 1.2129),
('Aéroport', 'AEROPORT', 'Aéroport International Gnassingbé Eyadéma', 6.1656, 1.2544),
('Bè-Plage', 'BE_PLAGE', 'Quartier Bè-Plage', 6.1201, 1.2314),
('Agoe-Centre', 'AGOE', 'Centre d''Agoe', 6.1947, 1.1789),
('Port de Lomé', 'PORT', 'Port autonome de Lomé', 6.1147, 1.2314),
('CHU Campus', 'CHU', 'Centre Hospitalier Universitaire', 6.1456, 1.2156);

-- Routes principales
INSERT INTO public.routes (nom, numero_ligne, station_depart, station_arrivee, prix_base, duree_estimee, distance_km) VALUES
('Gare - Université', 'L01', 
  (SELECT id FROM public.stations WHERE code = 'GARE'), 
  (SELECT id FROM public.stations WHERE code = 'UL'), 
  200.00, 25, 8.5),
('Gare - Aéroport', 'L02', 
  (SELECT id FROM public.stations WHERE code = 'GARE'), 
  (SELECT id FROM public.stations WHERE code = 'AEROPORT'), 
  300.00, 35, 12.3),
('Marché - Agoe', 'L03', 
  (SELECT id FROM public.stations WHERE code = 'MARCHE'), 
  (SELECT id FROM public.stations WHERE code = 'AGOE'), 
  250.00, 30, 10.2),
('Port - Bè-Plage', 'L04', 
  (SELECT id FROM public.stations WHERE code = 'PORT'), 
  (SELECT id FROM public.stations WHERE code = 'BE_PLAGE'), 
  150.00, 15, 5.8);
