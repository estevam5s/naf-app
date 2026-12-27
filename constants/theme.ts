export const theme = {
  colors: {
    primary: '#4F46E5',
    primaryDark: '#4338CA',
    primaryLight: '#818CF8',
    
    secondary: '#10B981',
    secondaryDark: '#059669',
    secondaryLight: '#34D399',
    
    accent: '#8B5CF6',
    accentDark: '#7C3AED',
    accentLight: '#A78BFA',
    
    background: '#F9FAFB',
    backgroundDark: '#111827',
    surface: '#FFFFFF',
    surfaceDark: '#1F2937',
    
    text: '#111827',
    textSecondary: '#6B7280',
    textLight: '#9CA3AF',
    textWhite: '#FFFFFF',
    
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
    
    border: '#E5E7EB',
    borderLight: '#F3F4F6',
    
    gradient: {
      primary: ['#4F46E5', '#7C3AED'],
      secondary: ['#10B981', '#059669'],
      warm: ['#F59E0B', '#EF4444'],
      cool: ['#3B82F6', '#8B5CF6'],
    },
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  
  shadows: {
    sm: {
      shadowColor: '#000' as const,
      shadowOffset: { width: 0 as const, height: 1 as const },
      shadowOpacity: 0.05 as const,
      shadowRadius: 2 as const,
      elevation: 1 as const,
    },
    md: {
      shadowColor: '#000' as const,
      shadowOffset: { width: 0 as const, height: 2 as const },
      shadowOpacity: 0.1 as const,
      shadowRadius: 4 as const,
      elevation: 3 as const,
    },
    lg: {
      shadowColor: '#000' as const,
      shadowOffset: { width: 0 as const, height: 4 as const },
      shadowOpacity: 0.15 as const,
      shadowRadius: 8 as const,
      elevation: 5 as const,
    },
  },
} as const;
