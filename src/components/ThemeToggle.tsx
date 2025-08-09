import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  size?: 'small' | 'medium' | 'large';
}

export default function ThemeToggle({ size = 'medium' }: ThemeToggleProps) {
  const { theme, isDark, toggleTheme } = useTheme();

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          container: { width: 40, height: 20, borderRadius: 10 },
          text: { fontSize: 12 },
        };
      case 'large':
        return {
          container: { width: 60, height: 30, borderRadius: 15 },
          text: { fontSize: 18 },
        };
      default:
        return {
          container: { width: 50, height: 25, borderRadius: 12.5 },
          text: { fontSize: 14 },
        };
    }
  };

  const sizeStyles = getSizeStyles();

  return (
    <TouchableOpacity
      style={[
        styles.container,
        sizeStyles.container,
        {
          backgroundColor: isDark ? theme.colors.primary : theme.colors.surfaceSecondary,
        },
      ]}
      onPress={toggleTheme}
      activeOpacity={0.8}
    >
      <Text style={[styles.emoji, sizeStyles.text]}>
        {isDark ? '🌙' : '☀️'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  emoji: {
    textAlign: 'center',
  },
}); 