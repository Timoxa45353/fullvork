import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Alert } from 'react-native';
import { Button } from './Button';
import { SpaceCard } from './SpaceCard';
import { colors } from '@/constants/colors';
import { useUserStore } from '@/store/userStore';
import { playHapticFeedback } from '@/constants/animations';
import { isValidPromoCode, getPromoCodeReward } from '@/constants/promoCodes';

export const PromoCodeInput = () => {
  const [promoCode, setPromoCode] = useState('');
  const [loading, setLoading] = useState(false);
  const { addTomatoes, hasUsedPromoCode, addUsedPromoCode } = useUserStore();

  const handleActivatePromoCode = () => {
    if (!promoCode.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, введите промокод');
      return;
    }

    const normalizedCode = promoCode.trim().toUpperCase();

    if (hasUsedPromoCode(normalizedCode)) {
      Alert.alert('Ошибка', 'Этот промокод уже был использован');
      return;
    }

    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      if (isValidPromoCode(normalizedCode)) {
        const reward = getPromoCodeReward(normalizedCode);
        addTomatoes(reward);
        addUsedPromoCode(normalizedCode);
        playHapticFeedback('success');
        Alert.alert(
          'Успех!',
          `Промокод активирован! Вы получили ${reward} TOMATOES.`,
          [{ text: 'Отлично!' }]
        );
        setPromoCode('');
      } else {
        playHapticFeedback('error');
        Alert.alert('Ошибка', 'Неверный промокод');
      }
      
      setLoading(false);
    }, 1000);
  };

  return (
    <SpaceCard style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Промокод"
        placeholderTextColor="rgba(255,255,255,0.4)"
        value={promoCode}
        onChangeText={setPromoCode}
        autoCapitalize="characters"
      />
      <Button
        title="Активировать"
        onPress={handleActivatePromoCode}
        loading={loading}
        variant="gradient"
        style={styles.button}
      />
    </SpaceCard>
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
  },
  button: {
    alignSelf: 'flex-start',
  },
});