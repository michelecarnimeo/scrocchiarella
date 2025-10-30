/**
 * Palette Colori Mastrociccio
 * Ispirata al brand Mastrociccio - Mordi la Puglia
 */

export const MastrociccioColors = {
  // Colori Primari
  arancione: '#FF6B35', // Arancione vivace Mastrociccio
  rosso: '#D62828', // Rosso passione
  nero: '#1A1A1A', // Nero profondo
  bianco: '#FFFFFF', // Bianco puro

  // Varianti Arancione
  arancioneChiaro: '#FF8C5A',
  arancioneScuro: '#E85525',
  arancione20: 'rgba(255, 107, 53, 0.2)',
  arancione40: 'rgba(255, 107, 53, 0.4)',

  // Varianti Rosso
  rossoChiaro: '#E74C3C',
  rossoScuro: '#B71C1C',
  rosso20: 'rgba(214, 40, 40, 0.2)',
  rosso40: 'rgba(214, 40, 40, 0.4)',

  // Grigi
  grigio: '#F5F5F5',
  grigioMedio: '#CCCCCC',
  grigioScuro: '#666666',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.6)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
};

// Mappatura per temi
export const MastrociccioTheme = {
  light: {
    primary: MastrociccioColors.arancione,
    secondary: MastrociccioColors.rosso,
    background: MastrociccioColors.bianco,
    surface: MastrociccioColors.grigio,
    text: MastrociccioColors.nero,
    textSecondary: MastrociccioColors.grigioScuro,
    border: MastrociccioColors.grigioMedio,
  },
  dark: {
    primary: MastrociccioColors.arancione,
    secondary: MastrociccioColors.rosso,
    background: MastrociccioColors.nero,
    surface: '#2A2A2A',
    text: MastrociccioColors.bianco,
    textSecondary: MastrociccioColors.grigioMedio,
    border: '#444444',
  },
};

