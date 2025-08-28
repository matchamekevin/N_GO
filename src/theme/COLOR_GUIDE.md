# Guide des Couleurs SOTRAL

## Palette Principale

Notre application utilise une palette de couleurs cohérente basée sur **vert foncé**, **noir** et **blanc**.

### Couleurs Principales
- **Vert foncé principal** : `COLORS.PRIMARY` (#1B5E20)
- **Vert foncé secondaire** : `COLORS.SECONDARY` (#2E7D32)
- **Vert d'accent** : `COLORS.ACCENT` (#388E3C)

### Couleurs Neutres
- **Noir** : `COLORS.BLACK` (#000000)
- **Blanc** : `COLORS.WHITE` (#FFFFFF)
- **Gris foncé** : `COLORS.DARK_GRAY` (#212121)
- **Gris moyen** : `COLORS.GRAY` (#424242)
- **Gris clair** : `COLORS.LIGHT_GRAY` (#E8E8E8)

## Utilisation Recommandée

### Headers et Navigation
```javascript
// Headers avec gradient vert
<LinearGradient colors={GRADIENTS.HEADER} style={styles.header}>
  <Text style={{ color: COLORS.TEXT_ON_PRIMARY }}>Titre</Text>
</LinearGradient>
```

### Boutons Principaux
```javascript
// Bouton principal vert
<TouchableOpacity style={{ backgroundColor: COLORS.PRIMARY }}>
  <Text style={{ color: COLORS.TEXT_ON_PRIMARY }}>Action</Text>
</TouchableOpacity>
```

### Textes
```javascript
// Texte principal
<Text style={{ color: COLORS.TEXT_PRIMARY }}>Texte important</Text>

// Texte secondaire
<Text style={{ color: COLORS.TEXT_SECONDARY }}>Texte descriptif</Text>

// Texte sur fond vert
<Text style={{ color: COLORS.TEXT_ON_PRIMARY }}>Texte sur vert</Text>
```

### Cartes et Surfaces
```javascript
// Carte avec ombre
<View style={{
  backgroundColor: COLORS.WHITE,
  ...SHADOWS.SMALL
}}>
  {content}
</View>
```

## États et Validation

### Succès
- Couleur : `COLORS.SUCCESS` (#2E7D32)
- Fond léger : `COLORS.SUCCESS_LIGHT`

### Erreur
- Couleur : `COLORS.ERROR` (#D32F2F)
- Fond léger : `COLORS.ERROR_LIGHT`

### Focus et Sélection
- Bordure : `COLORS.BORDER_FOCUS` (vert foncé)
- Arrière-plan : `COLORS.PRIMARY_LIGHT`

## Ombres Pré-définies

```javascript
// Ombre légère
...SHADOWS.SMALL

// Ombre moyenne
...SHADOWS.MEDIUM

// Ombre importante
...SHADOWS.LARGE
```

## Gradients Disponibles

```javascript
// Header principal
colors={GRADIENTS.HEADER}

// Boutons
colors={GRADIENTS.BUTTON}

// Éléments principaux
colors={GRADIENTS.PRIMARY}
```

## Bonnes Pratiques

1. **Toujours utiliser les constantes** : Éviter les couleurs hardcodées
2. **Contraste suffisant** : Assurer une lisibilité optimale
3. **Cohérence** : Utiliser les mêmes couleurs pour les mêmes types d'éléments
4. **Accessibilité** : Respecter les ratios de contraste WCAG

## Import Nécessaire

```javascript
import { COLORS, GRADIENTS, SHADOWS } from '../theme/colors';
```

## Composants Pré-stylés Disponibles

```javascript
import { 
  PrimaryButton, 
  SecondaryButton, 
  Card, 
  GradientHeader 
} from '../components/StyledComponents';
```
