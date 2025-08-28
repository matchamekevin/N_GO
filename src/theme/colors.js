// Palette de couleurs principale de l'application
export const COLORS = {
  // Couleurs principales
  PRIMARY: '#1B5E20',     // Vert foncé principal
  SECONDARY: '#2E7D32',   // Vert foncé secondaire
  ACCENT: '#388E3C',      // Vert d'accent
  
  // Couleurs neutres
  BLACK: '#000000',       // Noir pur
  WHITE: '#FFFFFF',       // Blanc pur
  DARK_GRAY: '#212121',   // Gris très foncé
  GRAY: '#424242',        // Gris moyen
  LIGHT_GRAY: '#E8E8E8',  // Gris clair
  
  // Couleurs d'état
  SUCCESS: '#2E7D32',     // Vert pour succès
  ERROR: '#D32F2F',       // Rouge pour erreur
  WARNING: '#F57C00',     // Orange pour avertissement
  INFO: '#1976D2',        // Bleu pour information
  
  // Couleurs de fond
  BACKGROUND: '#FFFFFF',  // Fond principal blanc
  SURFACE: '#F5F5F5',     // Surface légèrement grise
  CARD: '#FFFFFF',        // Fond des cartes
  
  // Couleurs de texte
  TEXT_PRIMARY: '#212121',    // Texte principal
  TEXT_SECONDARY: '#757575',  // Texte secondaire
  TEXT_DISABLED: '#BDBDBD',   // Texte désactivé
  TEXT_ON_PRIMARY: '#FFFFFF', // Texte sur fond vert
  
  // Couleurs des bordures
  BORDER: '#E0E0E0',      // Bordure normale
  BORDER_FOCUS: '#1B5E20', // Bordure focus (vert foncé)
  
  // Transparences
  OVERLAY: 'rgba(0, 0, 0, 0.5)',
  PRIMARY_LIGHT: 'rgba(27, 94, 32, 0.1)',
  SUCCESS_LIGHT: 'rgba(46, 125, 50, 0.1)',
  ERROR_LIGHT: 'rgba(211, 47, 47, 0.1)',
};

// Gradients verts
export const GRADIENTS = {
  PRIMARY: ['#1B5E20', '#2E7D32'],
  HEADER: ['#1B5E20', '#388E3C'],
  BUTTON: ['#2E7D32', '#388E3C'],
};

// Ombres
export const SHADOWS = {
  SMALL: {
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  MEDIUM: {
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6.27,
    elevation: 10,
  },
  LARGE: {
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 10.32,
    elevation: 16,
  },
};
