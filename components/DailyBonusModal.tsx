import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity,
  Animated,
  Platform,
  Alert
} from 'react-native';
import { X, Gift, Clock } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import { Button } from './Button';
import { LinearGradient } from 'expo-linear-gradient';
import { playHapticFeedback } from '@/constants/animations';
import { useUserStore } from '@/store/userStore';
import { YandexRewarded } from './YandexRewarded';

interface DailyBonusModalProps {
  visible: boolean;
  onClose: () => void;
  onClaim: () => boolean;
  lastClaimed: number | null;
}

export const DailyBonusModal = ({ 
  visible, 
  onClose,
  onClaim,
  lastClaimed
}: DailyBonusModalProps) => {
  const [loading, setLoading] = useState(false);
  const [canClaim, setCanClaim] = useState(true);
  const [timeLeft, setTimeLeft] = useState('');
  const [doubleRewardLoading, setDoubleRewardLoading] = useState(false);
  const [hasDoubledToday, setHasDoubledToday] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [showDoubleRewardAd, setShowDoubleRewardAd] = useState(false);
  const scaleAnim = React.useRef(new Animated.Value(0.9)).current;
  const { addTomatoes } = useUserStore();
  
  useEffect(() => {
    if (visible) {
      // Reset state
      setLoading(false);
      setDoubleRewardLoading(false);
      setClaimed(false);
      
      // Check if can claim
      checkCanClaim();
      
      // Check if already doubled today
      checkDoubledToday();
      
      // Animate in
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    } else {
      // Reset animation
      scaleAnim.setValue(0.9);
    }
  }, [visible]);
  
  useEffect(() => {
    // Update timer every second if needed
    if (!canClaim && visible) {
      const interval = setInterval(() => {
        updateTimeLeft();
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [canClaim, visible, lastClaimed]);
  
  const checkCanClaim = () => {
    if (!lastClaimed) {
      setCanClaim(true);
      return;
    }
    
    const now = new Date();
    const lastClaimedDate = new Date(lastClaimed);
    
    // Check if it's a new day (24 hours have passed)
    const timeDiff = now.getTime() - lastClaimedDate.getTime();
    const hoursInMs = 24 * 60 * 60 * 1000;
    
    if (timeDiff >= hoursInMs) {
      setCanClaim(true);
    } else {
      setCanClaim(false);
      updateTimeLeft();
    }
  };
  
  const checkDoubledToday = () => {
    // Check if user has already doubled reward today
    const lastDoubledKey = 'lastDoubledReward';
    
    try {
      const lastDoubled = Platform.OS === 'web' && typeof localStorage !== 'undefined' 
        ? localStorage.getItem(lastDoubledKey) 
        : null;
      
      if (lastDoubled) {
        const lastDoubledDate = new Date(parseInt(lastDoubled));
        const today = new Date();
        
        // Check if it's the same day
        if (lastDoubledDate.toDateString() === today.toDateString()) {
          setHasDoubledToday(true);
        } else {
          setHasDoubledToday(false);
        }
      } else {
        setHasDoubledToday(false);
      }
    } catch (error) {
      console.error('Error checking doubled status:', error);
      setHasDoubledToday(false);
    }
  };
  
  const updateTimeLeft = () => {
    if (!lastClaimed) return;
    
    const now = new Date();
    const lastClaimedDate = new Date(lastClaimed);
    const nextClaimDate = new Date(lastClaimedDate.getTime() + 24 * 60 * 60 * 1000);
    
    // If time has passed, allow claiming
    if (now >= nextClaimDate) {
      setCanClaim(true);
      setTimeLeft('');
      return;
    }
    
    const diffMs = nextClaimDate.getTime() - now.getTime();
    
    // Ensure we don't show negative time
    if (diffMs <= 0) {
      setCanClaim(true);
      setTimeLeft('');
      return;
    }
    
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
    
    setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
  };
  
  const handleClaim = () => {
    if (claimed) {
      Alert.alert("Уже получено", "Заходите завтра!");
      return;
    }

    setLoading(true);
    
    // Simulate network delay
    setTimeout(() => {
      const success = onClaim();
      
      if (success) {
        setClaimed(true);
        playHapticFeedback('success');
        // Don't close modal immediately, let user see double option
      } else {
        playHapticFeedback('error');
        setCanClaim(false);
        updateTimeLeft();
      }
      
      setLoading(false);
    }, 1000);
  };
  
  const handleDoubleReward = () => {
    if (hasDoubledToday) {
      Alert.alert('Уже использовано', 'Вы уже удвоили награду сегодня!');
      return;
    }
    
    if (!claimed) {
      Alert.alert('Ошибка', 'Сначала получите базовую награду!');
      return;
    }
    
    // Show Yandex Rewarded Video for double reward
    if (Platform.OS !== 'web') {
      setShowDoubleRewardAd(true);
    } else {
      // Fallback for web - simulate ad watching
      handleDoubleRewardSuccess();
    }
  };
  
  const handleDoubleRewardSuccess = () => {
    // Add 5 more tomatoes (total becomes 10)
    addTomatoes(5);
    
    // Mark as doubled today
    const today = Date.now().toString();
    try {
      if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
        localStorage.setItem('lastDoubledReward', today);
      }
    } catch (error) {
      console.error('Error saving doubled status:', error);
    }
    
    setHasDoubledToday(true);
    
    playHapticFeedback('success');
    Alert.alert(
      "Награда удвоена!",
      "Вы получили дополнительные 5 TOMATOES за просмотр рекламы! Итого: 10 TOMATOES",
      [{ text: "Отлично!" }]
    );
    
    onClose();
  };
  
  const handleDoubleRewardError = (error: string) => {
    console.error('Double Reward Ad Error:', error);
    Alert.alert(
      'Ошибка рекламы',
      'Не удалось загрузить рекламу для удвоения награды. Попробуйте позже.',
      [{ text: 'OK' }]
    );
  };
  
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Animated.View 
          style={[
            styles.modalContainer,
            { transform: [{ scale: scaleAnim }] }
          ]}
        >
          <LinearGradient
            colors={['rgba(255, 107, 53, 0.2)', 'rgba(0, 194, 255, 0.2)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.modalGradient}
          />
          
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={colors.text} />
          </TouchableOpacity>
          
          {canClaim ? (
            <View style={styles.contentContainer}>
              <View style={styles.iconContainer}>
                <Gift size={40} color={colors.primary} />
              </View>
              
              <Text style={styles.title}>Ежедневный бонус</Text>
              <Text style={styles.rewardText}>+5 TOMATOES</Text>
              
              {!claimed ? (
                <Button
                  title="Забрать"
                  onPress={handleClaim}
                  variant="gradient"
                  loading={loading}
                  style={styles.claimButton}
                />
              ) : (
                <View style={styles.successContainer}>
                  <Text style={styles.successText}>✅ Награда получена!</Text>
                </View>
              )}
              
              {claimed && (
                <TouchableOpacity 
                  style={[
                    styles.doubleContainer,
                    hasDoubledToday && styles.doubleContainerDisabled
                  ]}
                  onPress={handleDoubleReward}
                  disabled={loading || doubleRewardLoading || hasDoubledToday}
                >
                  <Text style={[
                    styles.doubleText,
                    (doubleRewardLoading || hasDoubledToday) && styles.doubleTextDisabled
                  ]}>
                    {hasDoubledToday 
                      ? "Уже удвоено сегодня" 
                      : "Удвоить за просмотр рекламы (+5 🍅)"
                    }
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View style={styles.contentContainer}>
              <View style={styles.iconContainer}>
                <Clock size={40} color={colors.textLight} />
              </View>
              
              <Text style={styles.title}>Бонус будет доступен через:</Text>
              <Text style={styles.countdownText}>{timeLeft}</Text>
              
              <Button
                title="Понятно"
                onPress={onClose}
                variant="outline"
                style={styles.closeTextButton}
              />
            </View>
          )}
        </Animated.View>
      </View>
      
      {/* Yandex Rewarded Video for Double Reward */}
      <YandexRewarded
        blockId="R-M-16776872-4"
        visible={showDoubleRewardAd}
        onClose={() => setShowDoubleRewardAd(false)}
        onRewarded={handleDoubleRewardSuccess}
        onError={handleDoubleRewardError}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: 300,
    backgroundColor: '#1E0F47',
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  modalGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    padding: 4,
  },
  contentContainer: {
    padding: 24,
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  rewardText: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 24,
  },
  countdownText: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    marginVertical: 24,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  claimButton: {
    width: '100%',
    marginBottom: 16,
  },
  closeTextButton: {
    width: '100%',
  },
  successContainer: {
    marginBottom: 16,
  },
  successText: {
    fontSize: 16,
    color: colors.success,
    fontWeight: '600',
  },
  doubleContainer: {
    padding: 8,
  },
  doubleContainerDisabled: {
    opacity: 0.5,
  },
  doubleText: {
    fontSize: 14,
    color: colors.secondary,
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  doubleTextDisabled: {
    color: colors.textLight,
    textDecorationLine: 'none',
  },
});