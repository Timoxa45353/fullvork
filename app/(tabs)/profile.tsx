import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform, TouchableOpacity } from 'react-native';
import { useUserStore } from '@/store/userStore';
import { Button } from '@/components/Button';
import { TomatoCounter } from '@/components/TomatoCounter';
import { colors } from '@/constants/colors';
import { User, Clock, Award, DollarSign } from 'lucide-react-native';
import { StarBackground } from '@/components/StarBackground';
import { SpaceCard } from '@/components/SpaceCard';
import { ProgressBar } from '@/components/ProgressBar';
import { playHapticFeedback } from '@/constants/animations';
import { GradientText } from '@/components/GradientText';
import { WithdrawalModal } from '@/components/WithdrawalModal';
import { ReferralSystem } from '@/components/ReferralSystem';
import { MissionCard } from '@/components/MissionCard';
import { EXCHANGE_RATE } from '@/constants/withdrawal';
import { ReferralCodeInput } from '@/components/ReferralCodeInput';
import { DailyBonusModal } from '@/components/DailyBonusModal';
import { YandexBanner } from '@/components/YandexBanner';

export default function ProfileScreen() {
  const { 
    user, 
    missions,
    claimDailyReward, 
    getUserLevel,
    canWithdraw,
    completeMission,
    processWithdrawal,
    nickname
  } = useUserStore();
  
  const [rewardLoading, setRewardLoading] = useState(false);
  const [withdrawalModalVisible, setWithdrawalModalVisible] = useState(false);
  const [dailyBonusModalVisible, setDailyBonusModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'missions'>('profile');
  const [profileError, setProfileError] = useState<string | null>(null);
  
  // Safe data access with error handling
  const safeUser = user || {
    balance: 0,
    adsWatched: 0,
    totalTomatoes: 0,
    referrals: 0,
    level1Earnings: 0,
    level2Earnings: 0,
    lastWithdrawal: null,
    lastDailyReward: null,
    referralCode: 'LOADING'
  };
  
  const safeMissions = missions || [];
  
  useEffect(() => {
    try {
      // Validate user data on component mount
      if (!user) {
        console.warn('User data not available, using defaults');
        setProfileError(null); // Don't show error, just use defaults
        return;
      }
      
      // Clear any previous errors
      setProfileError(null);
    } catch (error) {
      console.error('Ошибка загрузки профиля:', error);
      setProfileError('Не удалось загрузить профиль');
    }
  }, [user]);
  
  const { level, progress } = getUserLevel();
  
  // Format numbers with dots instead of commas
  const formatNumber = (num: number): string => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };
  
  const handleClaimDailyReward = () => {
    setDailyBonusModalVisible(true);
  };
  
  const handleWithdrawalRequest = () => {
    if (!canWithdraw()) {
      if (safeUser.balance < 20000) {
        Alert.alert(
          "Недостаточно средств",
          `Для вывода необходимо минимум 20.000 TOMATOES. У вас: ${formatNumber(safeUser.balance)} TOMATOES.`,
          [{ text: "Понятно" }]
        );
      } else if (safeUser.lastWithdrawal) {
        const lastWithdrawal = new Date(safeUser.lastWithdrawal);
        const nextWithdrawal = new Date(lastWithdrawal.getTime() + 24 * 60 * 60 * 1000);
        const now = new Date();
        const hoursLeft = Math.floor((nextWithdrawal.getTime() - now.getTime()) / (60 * 60 * 1000));
        const minutesLeft = Math.floor(((nextWithdrawal.getTime() - now.getTime()) % (60 * 60 * 1000)) / (60 * 1000));
        
        Alert.alert(
          "Лимит выводов",
          `Вы можете делать вывод раз в 24 часа. Следующий вывод будет доступен через ${hoursLeft}ч ${minutesLeft}м.`,
          [{ text: "Понятно" }]
        );
      }
      return;
    }
    
    setWithdrawalModalVisible(true);
  };
  
  const handleWithdraw = (amount: number, method: string, details: any) => {
    // Process withdrawal and send Telegram notification
    processWithdrawal(amount, method, details);
    
    // Show success message
    playHapticFeedback('success');
    Alert.alert(
      "Запрос на вывод отправлен!",
      "Ваш запрос на вывод средств успешно отправлен и будет обработан в течение 24 часов.",
      [{ text: "Отлично!" }]
    );
  };
  
  const handleClaimMission = (missionId: string) => {
    try {
      completeMission(missionId);
      playHapticFeedback('success');
      
      const mission = safeMissions.find(m => m.id === missionId);
      if (mission) {
        Alert.alert(
          "Миссия выполнена!",
          `Вы получили ${mission.reward} TOMATOES за выполнение миссии "${mission.title}"`,
          [{ text: "Отлично!" }]
        );
      }
    } catch (error) {
      console.error('Error claiming mission:', error);
      Alert.alert('Ошибка', 'Не удалось получить награду за миссию');
    }
  };
  
  // Show error state if profile data is unavailable
  if (profileError) {
    return (
      <View style={styles.container}>
        <StarBackground />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{profileError}</Text>
          <Button
            title="Перезагрузить"
            onPress={() => setProfileError(null)}
            variant="gradient"
          />
        </View>
      </View>
    );
  }
  
  const renderProfileContent = () => (
    <>
      <SpaceCard style={styles.levelCard}>
        <Text style={styles.levelTitle}>{level}</Text>
        <ProgressBar progress={progress} />
        <Text style={styles.levelInfo}>
          Всего заработано: {formatNumber(safeUser.totalTomatoes)} 🍅
        </Text>
      </SpaceCard>
      
      <SpaceCard style={styles.statsCard}>
        <View style={styles.statItem}>
          <TomatoCounter count={safeUser.balance} size="medium" />
          <Text style={styles.statLabel}>Баланс</Text>
        </View>
        
        <View style={styles.divider} />
        
        <View style={styles.statItem}>
          <View style={styles.statIconContainer}>
            <Clock size={24} color={colors.primary} />
            <Text style={styles.statValue}>{safeUser.adsWatched}</Text>
          </View>
          <Text style={styles.statLabel}>Просмотрено</Text>
        </View>
      </SpaceCard>
      
      <View style={styles.section}>
        <View style={styles.bannerWrap}>
          <YandexBanner
            blockId="R-M-16776872-7"
            width={320}
            height={50}
            testID="profile-withdrawal-top-banner-7"
            onAdLoaded={() => console.log('YandexBanner withdrawal top loaded')}
            onAdError={(e) => console.log('YandexBanner withdrawal top error', e)}
          />
        </View>
        <Text style={styles.sectionTitle}>Вывод средств</Text>
        <SpaceCard style={styles.withdrawalCard}>
          <View style={styles.withdrawalHeader}>
            <DollarSign size={20} color={colors.primary} />
            <Text style={styles.withdrawalTitle}>Вывести TOMATOES</Text>
          </View>
          
          <Text style={styles.withdrawalDescription}>
            Обменяйте ваши TOMATOES на реальные деньги. Минимальная сумма вывода: 20.000 TOMATOES.
          </Text>
          
          <Text style={styles.exchangeRate}>
            Курс: {formatNumber(EXCHANGE_RATE.tomatoes)} 🍅 = {EXCHANGE_RATE.rubles} ₽
          </Text>
          
          <Button
            title={safeUser.lastWithdrawal ? `Доступно через ${Math.floor((new Date(safeUser.lastWithdrawal).getTime() + 24 * 60 * 60 * 1000 - Date.now()) / (60 * 60 * 1000))}ч` : "Вывести"}
            onPress={handleWithdrawalRequest}
            style={styles.withdrawalButton}
            variant="gradient"
            disabled={!canWithdraw()}
          />
        </SpaceCard>
      </View>
      
      <ReferralCodeInput />
      
      <ReferralSystem 
        referrals={safeUser.referrals}
        level1Earnings={safeUser.level1Earnings}
        level2Earnings={safeUser.level2Earnings}
      />
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Награды</Text>
        <SpaceCard style={styles.rewardCard}>
          <View style={styles.rewardHeader}>
            <Award size={20} color={colors.primary} />
            <Text style={styles.rewardTitle}>Ежедневный бонус</Text>
          </View>
          <Text style={styles.rewardDescription}>
            Получите ежедневный бонус в размере 5 бесплатных TOMATOES!
          </Text>
          <Button
            title="Получить награду"
            onPress={handleClaimDailyReward}
            style={styles.rewardButton}
            loading={rewardLoading}
            variant="gradient"
          />
        </SpaceCard>
        <View style={styles.bannerWrap}>
          <YandexBanner
            blockId="R-M-16776872-5"
            width={320}
            height={50}
            testID="profile-bottom-banner"
            onAdLoaded={() => console.log('YandexBanner profile loaded')}
            onAdError={(e) => console.log('YandexBanner profile error', e)}
          />
        </View>
      </View>
    </>
  );
  
  const renderMissionsContent = () => (
    <>
      <Text style={styles.missionsIntro}>
        Выполняйте миссии и получайте дополнительные TOMATOES в качестве награды!
      </Text>
      
      {safeMissions.map(mission => (
        <MissionCard 
          key={mission.id}
          mission={mission}
          onClaim={handleClaimMission}
        />
      ))}
    </>
  );
  
  return (
    <View style={styles.container}>
      <StarBackground />
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.profileHeader}>
          <View style={styles.profileIconContainer}>
            <User size={40} color={colors.text} />
          </View>
          <GradientText 
            text={nickname ? `Профиль: ${nickname}` : "Ваш Профиль"} 
            style={styles.profileTitle}
          />
        </View>
        
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'profile' && styles.activeTab
            ]}
            onPress={() => setActiveTab('profile')}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'profile' && styles.activeTabText
            ]}>
              Профиль
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'missions' && styles.activeTab
            ]}
            onPress={() => setActiveTab('missions')}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'missions' && styles.activeTabText
            ]}>
              Миссии
            </Text>
          </TouchableOpacity>
        </View>
        
        {activeTab === 'profile' ? renderProfileContent() : renderMissionsContent()}
        
        <SpaceCard style={styles.aboutCard}>
          <Text style={styles.aboutText}>
            Tomato Rewards - это простое приложение, которое позволяет зарабатывать виртуальные томаты, просматривая рекламу.
            Это демонстрационное приложение, показывающее возможности React Native и Expo.
          </Text>
        </SpaceCard>
      </ScrollView>
      
      <WithdrawalModal
        visible={withdrawalModalVisible}
        onClose={() => setWithdrawalModalVisible(false)}
        balance={safeUser.balance}
        onWithdraw={handleWithdraw}
      />
      
      <DailyBonusModal
        visible={dailyBonusModalVisible}
        onClose={() => setDailyBonusModalVisible(false)}
        onClaim={claimDailyReward}
        lastClaimed={safeUser.lastDailyReward}
      />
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
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: colors.error,
    textAlign: 'center',
    marginBottom: 20,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  profileIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 107, 53, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  profileTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  tabsContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: 'rgba(255, 107, 53, 0.3)',
  },
  tabText: {
    fontSize: 16,
    color: colors.textLight,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.text,
    fontWeight: '600',
  },
  levelCard: {
    marginBottom: 24,
  },
  levelTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  levelInfo: {
    fontSize: 14,
    color: colors.textLight,
    marginTop: 8,
    textAlign: 'center',
  },
  statsCard: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.text,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textLight,
    marginTop: 4,
  },
  divider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 10,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  withdrawalCard: {
    marginBottom: 24,
  },
  withdrawalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  withdrawalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  withdrawalDescription: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 8,
  },
  exchangeRate: {
    fontSize: 14,
    color: colors.primary,
    marginBottom: 16,
    fontWeight: '500',
  },
  withdrawalButton: {
    alignSelf: 'flex-start',
  },
  rewardCard: {
    marginBottom: 24,
  },
  rewardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  rewardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  rewardDescription: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 16,
  },
  rewardButton: {
    alignSelf: 'flex-start',
  },
  bannerWrap: {
    alignItems: 'center',
    marginTop: 12,
  },
  aboutCard: {
    marginBottom: 20,
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  missionsIntro: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 16,
  },
});