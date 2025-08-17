import React from 'react';
import { View, StyleSheet, ViewStyle, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/constants/colors';

interface SpaceCardProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
}

export const SpaceCard = ({ children, style }: SpaceCardProps) => {
  // Safely handle style prop to prevent crashes
  const getStyleArray = () => {
    if (!style) return [];
    if (Array.isArray(style)) return style;
    return [style];
  };
  
  return (
    <View style={[styles.container, ...getStyleArray()]}>
      <LinearGradient
        colors={['rgba(255, 107, 53, 0.2)', 'rgba(0, 194, 255, 0.2)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      />
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      },
    }),
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  content: {
    padding: 16,
    backgroundColor: 'rgba(26, 31, 44, 0.8)',
  },
});