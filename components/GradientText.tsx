import React from 'react';
import { Text, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { colors } from '@/constants/colors';

interface GradientTextProps {
  text: string;
  style?: any;
  colors?: string[];
}

export const GradientText = ({ 
  text, 
  style, 
  colors: gradientColors = [colors.primary, colors.secondary] 
}: GradientTextProps) => {
  // On web, we'll use a simpler approach since MaskedView might not work well
  if (Platform.OS === 'web') {
    return (
      <Text style={[styles.text, { color: gradientColors[0] }, style]}>
        {text}
      </Text>
    );
  }

  return (
    <MaskedView
      maskElement={
        <Text style={[styles.text, style]}>
          {text}
        </Text>
      }
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={[styles.text, style, { opacity: 0 }]}>
          {text}
        </Text>
      </LinearGradient>
    </MaskedView>
  );
};

const styles = StyleSheet.create({
  text: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});