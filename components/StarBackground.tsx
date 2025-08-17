import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated, Platform } from 'react-native';

interface Star {
  left: number;
  top: number;
  size: number;
  opacity: Animated.Value;
  speed: number;
}

const NUM_STARS = Platform.OS === 'web' ? 50 : 100;
const { width, height } = Dimensions.get('window');

export const StarBackground = () => {
  // Generate random stars
  const generateStars = (): Star[] => {
    const stars: Star[] = [];
    for (let i = 0; i < NUM_STARS; i++) {
      stars.push({
        left: Math.random() * width,
        top: Math.random() * height,
        size: Math.random() * 2 + 1,
        opacity: new Animated.Value(Math.random()),
        speed: Math.random() * 0.5 + 0.5, // Random speed for parallax effect
      });
    }
    return stars;
  };

  const stars = React.useMemo(() => generateStars(), []);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Create twinkling animation for each star
    stars.forEach((star) => {
      const twinkle = () => {
        Animated.sequence([
          Animated.timing(star.opacity, {
            toValue: Math.random(),
            duration: Math.random() * 1000 + 1000,
            useNativeDriver: true,
          }),
          Animated.timing(star.opacity, {
            toValue: Math.random(),
            duration: Math.random() * 1000 + 1000,
            useNativeDriver: true,
          }),
        ]).start(() => twinkle());
      };
      twinkle();
    });

    // Create subtle parallax effect
    Animated.loop(
      Animated.timing(scrollY, {
        toValue: 100,
        duration: 20000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  return (
    <View style={styles.container} pointerEvents="none">
      {stars.map((star, index) => {
        // Calculate parallax movement based on star speed
        const translateY = scrollY.interpolate({
          inputRange: [0, 100],
          outputRange: [0, -star.speed * 50],
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.star,
              {
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                opacity: star.opacity,
                transform: Platform.OS !== 'web' ? [{ translateY }] : undefined,
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: -1,
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
});