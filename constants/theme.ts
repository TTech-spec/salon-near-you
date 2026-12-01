// Design tokens taken from the Figma "Salon Booking UI Kit" styles.
export const colors = {
  primary: '#235AFF',
  primaryTint: 'rgba(35,90,255,0.04)',
  heading: '#0B0C15',
  body: '#939393',
  placeholder: '#A0A0A0',
  input: '#F5F5F5',
  white: '#FFFFFF',
  black: '#000000',
  disabled: '#CCCCCC',
  red: '#E74C3C',
  favRed: '#FA5252',
  yellow: '#FFD33C',
  success: '#2ECC71',
  badge: '#F7D794',
  border: '#F5F5F5',
  google: '#EEEEEE',
};

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
};

export const radius = { sm: 8, md: 10, lg: 20 };

// Figma: DROP_SHADOW #00000014, offset (0,4), blur 40
export const cardShadow = {
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowOffset: { width: 0, height: 4 },
  shadowRadius: 20,
  elevation: 4,
} as const;
