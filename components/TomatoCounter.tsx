import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { colors } from '@/constants/colors';

interface TomatoCounterProps {
  count: number;
  size?: 'small' | 'medium' | 'large';
  animated?: boolean;
}

export const TomatoCounter = ({ 
  count, 
  size = 'medium', 
  animated = false 
}: TomatoCounterProps) => {
  const fontSize = size === 'small' ? 16 : size === 'medium' ? 24 : 40;
  const emojiSize = size === 'small' ? 14 : size === 'medium' ? 20 : 36;
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const prevCount = useRef(count);

  useEffect(() => {
    if (animated && count !== prevCount.current) {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.2,
          duration: 200,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]).start();
      prevCount.current = count;
    }
  }, [count, animated]);

  return (
    <Animated.View 
      style={[
        styles.container,
        { transform: [{ scale: scaleAnim }] }
      ]}
    >
      <Text style={[styles.count, { fontSize }]}>{count}</Text>
      <Text style={[styles.emoji, { fontSize: emojiSize }]}>🍅</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  count: {
    fontWeight: '700',
    color: colors.text,
  },
  emoji: {
    marginBottom: 2,
  },
});