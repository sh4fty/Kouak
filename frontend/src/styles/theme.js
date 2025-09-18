// Thème moderne Orange/Bleu - Design unique pour Kouak
export const modernTheme = {
  // Couleurs principales - Palette Orange/Teal
  primary: {
    orange: '#ff6b35',      // Orange principal
    orangeLight: '#ff8c42', // Orange clair
    orangeDark: '#e55a2b',  // Orange foncé
    accent: '#00d9ff',      // Cyan moderne
  },
  
  // Couleurs de fond
  background: {
    primary: '#0a0e1a',     // Bleu nuit très foncé
    secondary: '#111827',   // Gris bleu foncé
    tertiary: '#1f2937',    // Bleu gris
    chat: '#0f172a',        // Bleu ardoise pour chat
    sidebar: '#1e293b',     // Bleu gris pour sidebar
  },
  
  // Couleurs de texte
  text: {
    primary: '#f8fafc',     // Blanc pur
    secondary: '#e2e8f0',   // Gris très clair
    muted: '#94a3b8',       // Gris bleu moyen
    accent: '#ffa726',      // Orange doré pour accents
  },
  
  // Couleurs d'état
  status: {
    online: '#00e676',      // Vert moderne
    offline: '#607d8b',     // Gris bleu
    away: '#ffd54f',        // Jaune doré
    dnd: '#ff5722',         // Rouge orange
  },
  
  // Couleurs d'interaction
  interactive: {
    hover: '#2563eb20',     // Bleu transparent hover
    active: '#ff6b35',      // Orange actif
    selected: '#ff6b3520',  // Orange transparent
    border: '#334155',      // Bordures bleu gris
  },
  
  // Gradients modernes
  gradients: {
    primary: 'linear-gradient(135deg, #ff6b35 0%, #00d9ff 100%)',
    secondary: 'linear-gradient(135deg, #0a0e1a 0%, #1f2937 100%)',
    accent: 'linear-gradient(45deg, #ff8c42 0%, #ffa726 100%)',
    chat: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
  },
  
  // Ombres modernes
  shadows: {
    small: '0 2px 8px rgba(255, 107, 53, 0.1)',
    medium: '0 4px 16px rgba(255, 107, 53, 0.15)',
    large: '0 8px 32px rgba(255, 107, 53, 0.2)',
    glow: '0 0 20px rgba(255, 107, 53, 0.3)',
  }
};

// Utilitaires pour les styles
export const rgba = (hex, alpha) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};
