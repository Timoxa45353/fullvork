import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, Platform } from 'react-native';
import { TomatoCounter } from '@/components/TomatoCounter';
import { useUserStore } from '@/store/userStore';
import { colors } from '@/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import { StarBackground } from '@/components/StarBackground';
import { SpaceCard } from '@/components/SpaceCard';
import { GradientText } from '@/components/GradientText';
import { PromoCodeInput } from '@/components/PromoCodeInput';
import { YandexBanner } from '@/components/YandexBanner';

export default function BalanceScreen() {
  const { user } = useUserStore();
  const floatAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    // Create floating animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    ).start();
  }, []);

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });
  
  // Format numbers with dots instead of commas
  const formatNumber = (num: number): string => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };
  
  const handleBannerLoaded = () => {
    console.log('Yandex Banner loaded successfully');
  };
  
  const handleBannerError = (error: string) => {
    console.error('Yandex Banner error:', error);
  };
  
  return (
    <View style={styles.container}>
      <StarBackground />
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Привет!</Text>
          <GradientText 
            text="Ваш космический баланс" 
            style={styles.subtitle}
          />
        </View>
        
        <LinearGradient
          colors={['rgba(255, 107, 53, 0.8)', 'rgba(0, 194, 255, 0.8)']}
          style={styles.balanceCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Animated.View 
            style={[
              styles.balanceContent,
              { transform: [{ translateY }] }
            ]}
          >
            <Text style={styles.balanceLabel}>Текущий баланс</Text>
            <TomatoCounter count={user.balance} size="large" animated />
            <Text style={styles.balanceSubtext}>
              Вы посмотрели {formatNumber(user.adsWatched)} рекламных роликов
            </Text>
          </Animated.View>
        </LinearGradient>
        
        <PromoCodeInput />
        
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Что такое TOMATOES?</Text>
          <SpaceCard>
            <Text style={styles.infoText}>
              TOMATOES - это виртуальная валюта в этом приложении. Вы можете заработать их, просматривая рекламу, и использовать для различных наград.
            </Text>
          </SpaceCard>
          
          <Text style={styles.sectionTitle}>Как заработать больше?</Text>
          <SpaceCard>
            <Text style={styles.infoText}>
              Перейдите на вкладку "Реклама", чтобы смотреть рекламу и получать по 2 TOMATOES за каждый просмотр.
            </Text>
          </SpaceCard>
        </View>
        
        {/* Yandex Ads Banner at the bottom */}
        <View style={styles.adBannerContainer}>
          <YandexBanner
            blockId="R-M-16776872-2"
            width={320}
            height={50}
            onAdLoaded={handleBannerLoaded}
            onAdError={handleBannerError}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 80, // Extra space for banner
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 18,
  },
  balanceCard: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  balanceContent: {
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 8,
  },
  balanceSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 8,
  },
  infoSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  adBannerContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
});