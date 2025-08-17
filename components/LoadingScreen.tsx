import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { colors } from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import { StarBackground } from './StarBackground';

interface LoadingScreenProps {
  visible: boolean;
}

const { width } = Dimensions.get('window');

export const LoadingScreen = ({ visible }: LoadingScreenProps) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;
  const rotation = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const tomatoPosition = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    if (visible) {
      // Fade in
      Animated.timing(opacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
      
      // Scale up
      Animated.timing(scale, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }).start();
      
      // Rotate galaxy
      Animated.loop(
        Animated.timing(rotation, {
          toValue: 1,
          duration: 10000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
      
      // Text pulsing
      Animated.loop(
        Animated.sequence([
          Animated.timing(textOpacity, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(textOpacity, {
            toValue: 0.6,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
      
      // Tomato animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(tomatoPosition, {
            toValue: 1,
            duration: 1500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(tomatoPosition, {
            toValue: 0,
            duration: 1500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      // Fade out
      Animated.timing(opacity, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);
  
  const spin = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  
  // Create multiple tomato animations
  const createTomatoAnimations = () => {
    const tomatoes = [];
    for (let i = 0; i < 5; i++) {
      const delay = i * 300;
      const translateX = tomatoPosition.interpolate({
        inputRange: [0, 1],
        outputRange: [width * 0.3 * (i % 2 ? 1 : -1), 0],
      });
      
      const translateY = tomatoPosition.interpolate({
        inputRange: [0, 1],
        outputRange: [100 + i * 30, 0],
      });
      
      const tomatoScale = tomatoPosition.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [0.5, 0.8, 1],
      });
      
      const tomatoOpacity = tomatoPosition.interpolate({
        inputRange: [0, 0.2, 0.8, 1],
        outputRange: [0, 1, 1, 0],
      });
      
      tomatoes.push(
        <Animated.Text
          key={i}
          style={[
            styles.tomatoEmoji,
            {
              transform: [
                { translateX },
                { translateY },
                { scale: tomatoScale },
                { rotate: `${i * 30}deg` }
              ],
              opacity: tomatoOpacity,
              position: 'absolute',
              top: 60 + (i * 10),
              left: width / 2 - 15,
            }
          ]}
        >
          🍅
        </Animated.Text>
      );
    }
    return tomatoes;
  };
  
  if (!visible) return null;
  
  return (
    <Animated.View 
      style={[
        styles.container,
        { opacity }
      ]}
    >
      <StarBackground />
      <LinearGradient
        colors={['#0F0C29', '#1E0F47']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      <Animated.View 
        style={[
          styles.content,
          { 
            transform: [
              { scale },
            ] 
          }
        ]}
      >
        <Animated.View 
          style={[
            styles.galaxyContainer,
            { transform: [{ rotate: spin }] }
          ]}
        >
          <View style={styles.galaxy}>
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              style={styles.galaxyGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
          </View>
        </Animated.View>
        
        {createTomatoAnimations()}
        
        <Animated.Text 
          style={[
            styles.loadingText,
            { opacity: textOpacity }
          ]}
        >
          Загрузка...
        </Animated.Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    alignItems: 'center',
  },
  galaxyContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  galaxy: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
  },
  galaxyGradient: {
    width: '100%',
    height: '100%',
  },
  loadingText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: 2,
  },
  tomatoEmoji: {
    fontSize: 30,
  },
});