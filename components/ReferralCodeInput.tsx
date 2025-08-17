import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Alert, Animated, Platform } from 'react-native';
import { Button } from './Button';
import { SpaceCard } from './SpaceCard';
import { colors } from '@/constants/colors';
import { useUserStore } from '@/store/userStore';
import { playHapticFeedback } from '@/constants/animations';

export const ReferralCodeInput = () => {
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);
  const { processReferralCode } = useUserStore();
  
  // Animation refs
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const shakeAnim = React.useRef(new Animated.Value(0)).current;
  const successAnim = React.useRef(new Animated.Value(0)).current;

  const animateSuccess = () => {
    // Success animation - scale up and glow
    Animated.sequence([
      Animated.timing(successAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(successAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();

    // Scale animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.05,
        duration: 200,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  };

  const animateError = () => {
    // Shake animation for error
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 100,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(shakeAnim, {
        toValue: -10,
        duration: 100,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 100,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 100,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  };

  const handleActivateReferralCode = () => {
    if (!referralCode.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, введите реферальный код');
      animateError();
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const success = processReferralCode(referralCode.trim().toUpperCase());
      
      if (success) {
        playHapticFeedback('success');
        animateSuccess();
        setReferralCode('');
      } else {
        playHapticFeedback('error');
        animateError();
      }
      
      setLoading(false);
    }, 1000);
  };

  return (
    <Animated.View 
      style={{
        transform: [
          { scale: scaleAnim },
          { translateX: shakeAnim }
        ]
      }}
    >
      <SpaceCard style={styles.container}>
        <TextInput
          style={styles.input}
          placeholder="Реферальный код"
          placeholderTextColor="rgba(255,255,255,0.4)"
          value={referralCode}
          onChangeText={setReferralCode}
          autoCapitalize="characters"
          maxLength={10}
        />
        <Button
          title="Активировать"
          onPress={handleActivateReferralCode}
          loading={loading}
          variant="gradient"
          style={styles.button}
        />
      </SpaceCard>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 12,
    color: colors.text,
    marginBottom: 12,
    fontSize: 16,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    letterSpacing: 1,
  },
  button: {
    alignSelf: 'flex-start',
  },
});