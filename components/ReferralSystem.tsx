import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { colors } from '@/constants/colors';
import { SpaceCard } from './SpaceCard';
import { Users, Copy, Share } from 'lucide-react-native';
import { useUserStore } from '@/store/userStore';
import { playHapticFeedback } from '@/constants/animations';
import * as Clipboard from 'expo-clipboard';
import { Platform } from 'react-native';

interface ReferralSystemProps {
  referrals: number;
  level1Earnings: number;
  level2Earnings: number;
}

export const ReferralSystem = ({ 
  referrals,
  level1Earnings,
  level2Earnings 
}: ReferralSystemProps) => {
  const { user } = useUserStore();
  const [copied, setCopied] = useState(false);

  // Format earnings to show percentage
  const formatEarnings = (amount: number, level: 1 | 2) => {
    const percentage = level === 1 ? '10%' : '5%';
    return `${amount} 🍅 (${percentage})`;
  };

  const handleCopyReferralCode = async () => {
    try {
      if (Platform.OS === 'web') {
        // Web clipboard API
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(user.referralCode);
        } else {
          // Fallback for older browsers
          const textArea = document.createElement('textarea');
          textArea.value = user.referralCode;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
        }
      } else {
        // Native clipboard
        await Clipboard.setStringAsync(user.referralCode);
      }
      
      setCopied(true);
      playHapticFeedback('success');
      
      setTimeout(() => setCopied(false), 2000);
      
      Alert.alert(
        'Скопировано!',
        'Реферальный код скопирован в буфер обмена',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Failed to copy referral code:', error);
      Alert.alert('Ошибка', 'Не удалось скопировать код');
    }
  };

  const handleShareReferralCode = () => {
    const message = `Присоединяйся к Tomato Rewards и получи 25 бесплатных томатов! Используй мой реферальный код: ${user.referralCode}`;
    
    if (Platform.OS === 'web') {
      // Web share API or fallback
      if (navigator.share) {
        navigator.share({
          title: 'Tomato Rewards',
          text: message,
        }).catch(console.error);
      } else {
        // Fallback - copy to clipboard
        handleCopyReferralCode();
      }
    } else {
      // Native share (would use expo-sharing in real app)
      Alert.alert(
        'Поделиться',
        message,
        [
          { text: 'Скопировать', onPress: handleCopyReferralCode },
          { text: 'Отмена', style: 'cancel' }
        ]
      );
    }
  };

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Реферальная система</Text>
      <SpaceCard>
        <View style={styles.header}>
          <Users size={20} color={colors.primary} />
          <Text style={styles.title}>Приглашайте друзей</Text>
        </View>

        <Text style={styles.description}>
          Получайте 20 TOMATOES за каждого приглашенного друга. Дополнительно вы получаете:
        </Text>

        {/* Personal Referral Code Section */}
        <View style={styles.referralCodeSection}>
          <Text style={styles.referralCodeLabel}>Ваш реферальный код:</Text>
          <View style={styles.referralCodeContainer}>
            <Text style={styles.referralCode}>{user.referralCode}</Text>
            <View style={styles.referralCodeActions}>
              <TouchableOpacity 
                style={[styles.actionButton, copied && styles.actionButtonSuccess]}
                onPress={handleCopyReferralCode}
              >
                <Copy size={16} color={copied ? colors.success : colors.primary} />
                <Text style={[styles.actionButtonText, copied && styles.actionButtonTextSuccess]}>
                  {copied ? 'Скопировано' : 'Копировать'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={handleShareReferralCode}
              >
                <Share size={16} color={colors.primary} />
                <Text style={styles.actionButtonText}>Поделиться</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Рефералов</Text>
            <Text style={styles.statValue}>{referrals}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <Text style={styles.statLabel}>1 уровень (10%)</Text>
            <Text style={styles.statValue}>{formatEarnings(level1Earnings, 1)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <Text style={styles.statLabel}>2 уровень (5%)</Text>
            <Text style={styles.statValue}>{formatEarnings(level2Earnings, 2)}</Text>
          </View>
        </View>

        <View style={styles.benefitsList}>
          <Text style={styles.benefitItem}>• 10% от заработка рефералов 1 уровня</Text>
          <Text style={styles.benefitItem}>• 5% от заработка рефералов 2 уровня</Text>
          <Text style={styles.benefitItem}>• Ваши рефералы получают 25 TOMATOES при регистрации</Text>
        </View>
      </SpaceCard>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  description: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 16,
    lineHeight: 20,
  },
  referralCodeSection: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  referralCodeLabel: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 8,
  },
  referralCodeContainer: {
    alignItems: 'center',
  },
  referralCode: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 2,
    marginBottom: 12,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  referralCodeActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  actionButtonSuccess: {
    backgroundColor: 'rgba(46, 204, 113, 0.2)',
  },
  actionButtonText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  actionButtonTextSuccess: {
    color: colors.success,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 12,
    padding: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: colors.textLight,
    marginBottom: 4,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  divider: {
    width: 1,
    backgroundColor: colors.border,
    marginHorizontal: 8,
  },
  benefitsList: {
    gap: 8,
  },
  benefitItem: {
    fontSize: 14,
    color: colors.textLight,
    lineHeight: 20,
  },
});