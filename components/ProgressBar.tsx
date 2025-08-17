import React from 'react';
import { View, StyleSheet, Text, Image, Animated, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/constants/colors';

interface ProgressBarProps {
  progress: number; // 0 to 1
  label?: string;
  height?: number;
  ufoStyle?: boolean;
}

export const ProgressBar = ({ 
  progress, 
  label, 
  height = 12,
  ufoStyle = true
}: ProgressBarProps) => {
  // Ensure progress is between 0 and 1
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  
  // For web, we'll use a simpler version without the UFO
  if (Platform.OS === 'web' || !ufoStyle) {
    return (
      <View style={styles.container}>
        {label && <Text style={styles.label}>{label}</Text>}
        <View style={[styles.track, { height }]}>
          <LinearGradient
            colors={[colors.primary, colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.progress,
              { width: `${clampedProgress * 100}%` }
            ]}
          />
        </View>
      </View>
    );
  }
  
  // Calculate UFO position based on progress
  const ufoPosition = `${clampedProgress * 100}%`;
  
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.track, { height }]}>
        <LinearGradient
          colors={[colors.primary, colors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.progress,
            { width: ufoPosition }
          ]}
        />
        
        {/* UFO icon at the end of progress */}
        <View style={[styles.ufoContainer, { left: ufoPosition }]}>
          <Text style={styles.ufoEmoji}>🛸</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 8,
  },
  label: {
    fontSize: 12,
    color: colors.textLight,
    marginBottom: 4,
  },
  track: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
    borderRadius: 6,
  },
  ufoContainer: {
    position: 'absolute',
    top: -10,
    transform: [{ translateX: -10 }],
  },
  ufoEmoji: {
    fontSize: 20,
  },
});