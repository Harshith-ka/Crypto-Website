// Theme colors and styles
export const colors = {
    // Background
    background: '#0a0e27',
    surface: '#1a1f3a',
    surfaceLight: '#252b47',

    // Primary
    primary: '#6c5ce7',
    primaryDark: '#5849c7',
    primaryLight: '#8b7ef7',

    // Accent
    accent: '#00d4ff',
    accentDark: '#00b4df',

    // Status
    success: '#00e676',
    error: '#ff5252',
    warning: '#ffd740',
    info: '#29b6f6',

    // Text
    text: '#ffffff',
    textSecondary: '#a0a4b8',
    textMuted: '#6b7280',

    // Chart colors
    bullish: '#00e676',
    bearish: '#ff5252',

    // Border
    border: '#2d3348',
};

export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const borderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
};

export const typography = {
    h1: {
        fontSize: 32,
        fontWeight: '700' as const,
        lineHeight: 40,
    },
    h2: {
        fontSize: 24,
        fontWeight: '700' as const,
        lineHeight: 32,
    },
    h3: {
        fontSize: 20,
        fontWeight: '600' as const,
        lineHeight: 28,
    },
    body: {
        fontSize: 16,
        fontWeight: '400' as const,
        lineHeight: 24,
    },
    bodySmall: {
        fontSize: 14,
        fontWeight: '400' as const,
        lineHeight: 20,
    },
    caption: {
        fontSize: 12,
        fontWeight: '400' as const,
        lineHeight: 16,
    },
};

export const shadows = {
    small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    large: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
};
