import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform, Animated, Dimensions } from 'react-native';
import { useUserStore } from '@/store/userStore';
import { Button } from '@/components/Button';
import { colors } from '@/constants/colors';
import { StarBackground } from '@/components/StarBackground';
import { SpaceCard } from '@/components/SpaceCard';
import { playHapticFeedback } from '@/constants/animations';
import { Rocket, AlertTriangle, Shield, Clock, DollarSign } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ProgressBar } from '@/components/ProgressBar';
import { YandexRewarded } from '@/components/YandexRewarded';
import { YandexBanner } from '@/components/YandexBanner';

const { width } = Dimensions.get('window');

export default function AdsScreen() {
  const { user, recordAdWatched, canWatchAd } = useUserStore();
  const [loading, setLoading] = useState(false);
  const [showRewardedAd, setShowRewardedAd] = useState(false);
  const buttonScale = useRef(new Animated.Value(1)).current;
  const notificationOpacity = useRef(new Animated.Value(0)).current;
  const notificationTranslateY = useRef(new Animated.Value(-20)).current;
  
  const handleWatchAd = async () => {
    if (!canWatchAd()) {
      Alert.alert(
        "Подождите",
        "Вам нужно подождать, прежде чем смотреть следующую рекламу.",
        [{ text: "OK" }]
      );
      return;
    }
    
    // Button animation
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 1.2,
        duration: 200,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(buttonScale, {
        toValue: 1,
        duration: 200,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
    
    setLoading(true);
    
    // Show Yandex Rewarded Video
    if (Platform.OS !== 'web') {
      setShowRewardedAd(true);
      setLoading(false);
    } else {
      // Fallback for web - simulate ad watching
      setTimeout(() => {
        handleAdRewarded();
        setLoading(false);
      }, 2000);
    }
  };
  
  const handleAdRewarded = () => {
    recordAdWatched();
    
    // Provide haptic feedback on success
    playHapticFeedback('success');
    
    // Show notification animation
    showNotification();
  };
  
  const handleAdError = (error: string) => {
    console.error('Yandex Ads Error:', error);
    Alert.alert(
      'Ошибка рекламы',
      'Не удалось загрузить рекламу. Попробуйте позже.',
      [{ text: 'OK' }]
    );
  };
  
  const showNotification = () => {
    notificationTranslateY.setValue(-20);
    notificationOpacity.setValue(0);
    
    Animated.parallel([
      Animated.timing(notificationOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(notificationTranslateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start(() => {
      // Hide notification after 2 seconds
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(notificationOpacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.timing(notificationTranslateY, {
            toValue: -20,
            duration: 300,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]).start();
      }, 2000);
    });
  };
  
  return (
    <View style={styles.container}>
      <StarBackground />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Заработать TOMATOES</Text>
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>
              Просмотров сегодня: {user.adsWatchedToday}/500
            </Text>
            <ProgressBar 
              progress={user.adsWatchedToday / 500}
              height={8}
              ufoStyle={true}
            />
          </View>
        </View>
        
        <SpaceCard style={styles.adCard}>
          <View style={styles.adHeader}>
            <Rocket size={24} color={colors.primary} />
            <Text style={styles.adTitle}>Смотреть рекламу</Text>
          </View>

          <Text style={styles.adDescription}>
            Смотрите короткие рекламные ролики и получайте 2 томата за каждый просмотр.
          </Text>
          
          <View style={styles.buttonContainer}>
            <Animated.View style={{ 
              transform: [{ scale: buttonScale }],
              width: '100%'
            }}>
              <Button
                title="Смотреть"
                onPress={handleWatchAd}
                disabled={!canWatchAd() || loading}
                loading={loading}
                variant="gradient"
                style={styles.watchButton}
                textStyle={styles.watchButtonText}
                icon={<Rocket size={18} color="#FFFFFF" />}
              />
            </Animated.View>
          </View>

          <View style={styles.inlineBannerBelow}>
            <YandexBanner
              blockId="R-M-16776872-6"
              width={320}
              height={50}
              testID="ads-screen-inline-banner-6"
              onAdLoaded={() => console.log('Banner R-M-16776872-6 loaded')}
              onAdError={(e) => console.log('Banner R-M-16776872-6 error', e)}
            />
          </View>
        </SpaceCard>
        
        <SpaceCard style={styles.rulesCard}>
          <View style={styles.rulesHeader}>
            <AlertTriangle size={20} color={colors.primary} />
            <Text style={styles.rulesTitle}>Правила и условия</Text>
          </View>
          
          <View style={styles.ruleSection}>
            <View style={styles.ruleSectionHeader}>
              <DollarSign size={16} color={colors.primary} />
              <Text style={styles.ruleHeading}>Просмотр рекламы:</Text>
            </View>
            <Text style={styles.ruleText}>• Максимум 500 просмотров в день</Text>
            <Text style={styles.ruleText}>• Интервал между просмотрами: 30 секунд</Text>
            <Text style={styles.ruleText}>• Награда: 2 томата за каждый просмотр</Text>
            <Text style={styles.ruleText}>• Реклама должна быть просмотрена полностью</Text>
            <Text style={styles.ruleText}>• Закрытие рекламы до окончания не засчитывается</Text>
            <Text style={styles.ruleText}>• Использование блокировщиков рекламы запрещено</Text>
            <Text style={styles.ruleText}>• Фальшивые клики и просмотры не засчитываются</Text>
          </View>
          
          <View style={styles.ruleSection}>
            <View style={styles.ruleSectionHeader}>
              <Shield size={16} color={colors.primary} />
              <Text style={styles.ruleHeading}>Безопасность и честная игра:</Text>
            </View>
            <Text style={styles.ruleText}>• Запрещено использование VPN и прокси-серверов</Text>
            <Text style={styles.ruleText}>• Запрещена автоматизация просмотров (боты, скрипты)</Text>
            <Text style={styles.ruleText}>• Запрещено использование эмуляторов Android</Text>
            <Text style={styles.ruleText}>• Один аккаунт на одно устройство</Text>
            <Text style={styles.ruleText}>• Мультиаккаунтинг строго запрещен</Text>
            <Text style={styles.ruleText}>• Нарушители блокируются без возврата средств</Text>
            <Text style={styles.ruleText}>• Попытки взлома или обхода системы караются блокировкой</Text>
            <Text style={styles.ruleText}>• Использование модифицированных версий приложения запрещено</Text>
          </View>
          
          <View style={styles.ruleSection}>
            <View style={styles.ruleSectionHeader}>
              <Clock size={16} color={colors.primary} />
              <Text style={styles.ruleHeading}>Вывод средств:</Text>
            </View>
            <Text style={styles.ruleText}>• Минимальная сумма: 20.000 томатов</Text>
            <Text style={styles.ruleText}>• Один вывод в 24 часа</Text>
            <Text style={styles.ruleText}>• Проверка заявки занимает до 24 часов</Text>
            <Text style={styles.ruleText}>• Комиссия зависит от способа вывода (5-10%)</Text>
            <Text style={styles.ruleText}>• Вывод доступен только верифицированным пользователям</Text>
            <Text style={styles.ruleText}>• Подозрительные аккаунты проходят дополнительную проверку</Text>
            <Text style={styles.ruleText}>• Максимальная сумма вывода: 100.000 томатов в день</Text>
          </View>

          <View style={styles.ruleSection}>
            <View style={styles.ruleSectionHeader}>
              <AlertTriangle size={16} color={colors.error} />
              <Text style={styles.ruleHeading}>Важные ограничения:</Text>
            </View>
            <Text style={styles.ruleText}>• Приложение работает только на территории России</Text>
            <Text style={styles.ruleText}>• Возраст пользователей: от 18 лет</Text>
            <Text style={styles.ruleText}>• Администрация оставляет право изменить правила</Text>
            <Text style={styles.ruleText}>• При технических сбоях обращайтесь в поддержку</Text>
            <Text style={styles.ruleText}>• Блокировка аккаунта возможна без предупреждения</Text>
            <Text style={styles.ruleText}>• Реферальное мошенничество строго наказывается</Text>
            <Text style={styles.ruleText}>• Создание фейковых аккаунтов для рефералов запрещено</Text>
            <Text style={styles.ruleText}>• Администрация не несет ответственности за потерю данных</Text>
          </View>

          <View style={styles.ruleSection}>
            <View style={styles.ruleSectionHeader}>
              <Shield size={16} color={colors.success} />
              <Text style={styles.ruleHeading}>Техническая поддержка:</Text>
            </View>
            <Text style={styles.ruleText}>• Поддержка работает 24/7</Text>
            <Text style={styles.ruleText}>• Время ответа: до 24 часов</Text>
            <Text style={styles.ruleText}>• Обращения рассматриваются в порядке очереди</Text>
            <Text style={styles.ruleText}>• Для быстрого решения прикладывайте скриншоты</Text>
            <Text style={styles.ruleText}>• Спам и оскорбления в поддержке караются блокировкой</Text>
          </View>
        </SpaceCard>
      </ScrollView>
      
      {/* Notification overlay */}
      <Animated.View 
        style={[
          styles.notification,
          {
            opacity: notificationOpacity,
            transform: [{ translateY: notificationTranslateY }]
          }
        ]}
        pointerEvents="none"
      >
        <LinearGradient
          colors={['#0F0C29', '#1E0F47']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.notificationGradient}
        />
        <Text style={styles.notificationIcon}>🎬</Text>
        <Text style={styles.notificationTitle}>Реклама просмотрена!</Text>
        <Text style={styles.notificationReward}>+2 TOMATOES</Text>
      </Animated.View>
      
      {/* Yandex Rewarded Video */}
      <YandexRewarded
        blockId="R-M-16776872-1"
        visible={showRewardedAd}
        onClose={() => setShowRewardedAd(false)}
        onRewarded={handleAdRewarded}
        onError={handleAdError}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
  },
  progressContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
  },
  progressText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
    fontWeight: '600',
  },
  adCard: {
    marginBottom: 24,
  },
  adHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  adTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  adDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textLight,
    marginBottom: 20,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  watchButton: {
    width: '100%',
    height: 50,
    borderRadius: 25,
    ...Platform.select({
      android: {
        elevation: 4,
      },
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
    }),
  },
  watchButtonText: {
    fontSize: 18,
    fontWeight: '700',
  },
  rulesCard: {
    marginBottom: 24,
  },
  inlineBanner: {
    alignItems: 'center',
    marginBottom: 12,
  },
  inlineBannerBelow: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 4,
  },
  rulesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 8,
  },
  rulesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  ruleSection: {
    marginBottom: 20,
  },
  ruleSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  ruleHeading: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  ruleText: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textLight,
    marginBottom: 6,
    paddingLeft: 8,
  },
  notification: {
    position: 'absolute',
    top: 100,
    left: (width - 300) / 2,
    width: 300,
    height: 160,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...Platform.select({
      android: {
        elevation: 8,
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
    }),
  },
  notificationGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  notificationIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  notificationTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  notificationReward: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
  },
});