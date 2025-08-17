import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TextInput,
  Alert,
  Animated,
  Platform,
  Dimensions
} from 'react-native';
import { colors } from '@/constants/colors';
import { Button } from './Button';
import { LinearGradient } from 'expo-linear-gradient';
import { useUserStore } from '@/store/userStore';
import { playHapticFeedback } from '@/constants/animations';
import { CheckCircle, Sparkles, Star, Rocket } from 'lucide-react-native';

interface NicknameModalProps {
  visible: boolean;
  onClose: () => void;
}

const { width } = Dimensions.get('window');

export const NicknameModal = ({ 
  visible, 
  onClose
}: NicknameModalProps) => {
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const { setNickname: storeSetNickname, addTomatoes } = useUserStore();
  
  // Animation refs
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;
  const checkScale = useRef(new Animated.Value(0)).current;
  const sparkleRotation = useRef(new Animated.Value(0)).current;
  const confettiAnim = useRef(new Animated.Value(0)).current;
  const rocketAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  useEffect(() => {
    if (visible) {
      // Animate modal in
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    }
  }, [visible]);
  
  const validateNickname = (name: string): boolean => {
    // Only allow English letters and numbers
    if (!/^[a-zA-Z0-9_]{3,15}$/i.test(name)) {
      setError('Никнейм должен содержать только латинские буквы, цифры и символ "_". Длина: 3-15 символов.');
      return false;
    }
    
    setError('');
    return true;
  };
  
  const showSuccessAnimation = () => {
    setShowSuccess(true);
    
    // Give registration bonus (reduced from 100 to 50)
    addTomatoes(50);
    
    // Animate success modal
    Animated.parallel([
      Animated.spring(successScale, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(successOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: Platform.OS !== 'web',
      })
    ]).start();
    
    // Animate check mark with delay
    setTimeout(() => {
      Animated.spring(checkScale, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    }, 200);
    
    // Start sparkle rotation
    Animated.loop(
      Animated.timing(sparkleRotation, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: Platform.OS !== 'web',
      })
    ).start();
    
    // Rocket launch animation
    Animated.sequence([
      Animated.timing(rocketAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(rocketAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
    
    // Pulse animation for the whole success container
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    ).start();
    
    // Confetti animation
    Animated.sequence([
      Animated.timing(confettiAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(confettiAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
    
    // Auto close after 4 seconds
    setTimeout(() => {
      handleSuccessClose();
    }, 4000);
  };
  
  const handleSuccessClose = () => {
    Animated.parallel([
      Animated.timing(successOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 300,
        useNativeDriver: Platform.OS !== 'web',
      })
    ]).start(() => {
      setShowSuccess(false);
      successScale.setValue(0);
      checkScale.setValue(0);
      sparkleRotation.setValue(0);
      confettiAnim.setValue(0);
      rocketAnim.setValue(0);
      pulseAnim.setValue(1);
      onClose();
    });
  };
  
  const handleSetNickname = () => {
    if (!nickname.trim()) {
      setError('Пожалуйста, введите никнейм');
      return;
    }
    
    if (!validateNickname(nickname)) {
      return;
    }
    
    setLoading(true);
    
    // Simulate API call to check if nickname is available
    setTimeout(() => {
      // In a real app, this would check against a database
      const isNicknameAvailable = true; // Simulated result
      
      if (isNicknameAvailable) {
        storeSetNickname(nickname);
        playHapticFeedback('success');
        showSuccessAnimation();
      } else {
        setError('Этот никнейм уже занят. Пожалуйста, выберите другой.');
        playHapticFeedback('error');
      }
      
      setLoading(false);
    }, 1000);
  };
  
  const sparkleRotate = sparkleRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  
  const rocketTranslateY = rocketAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -200],
  });
  
  const rocketOpacity = rocketAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1, 0],
  });
  
  // Create confetti particles
  const createConfetti = () => {
    const particles = [];
    const emojis = ['🎉', '✨', '🌟', '💫', '🚀', '🍅', '⭐', '🎊'];
    
    for (let i = 0; i < 12; i++) {
      const translateX = confettiAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, (Math.random() - 0.5) * 300],
      });
      
      const translateY = confettiAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -150 - Math.random() * 150],
      });
      
      const opacity = confettiAnim.interpolate({
        inputRange: [0, 0.3, 0.7, 1],
        outputRange: [0, 1, 1, 0],
      });
      
      const rotation = confettiAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', `${Math.random() * 720}deg`],
      });
      
      particles.push(
        <Animated.View
          key={i}
          style={[
            styles.confettiParticle,
            {
              left: 175 + (i * 15) - 90,
              top: 200,
              transform: [
                { translateX }, 
                { translateY },
                { rotate: rotation }
              ],
              opacity,
            }
          ]}
        >
          <Text style={styles.confettiEmoji}>
            {emojis[i % emojis.length]}
          </Text>
        </Animated.View>
      );
    }
    return particles;
  };
  
  if (!visible) return null;
  
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        {!showSuccess ? (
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
            
            <View style={styles.modalContent}>
              <View style={styles.headerIcon}>
                <Star size={32} color={colors.primary} />
              </View>
              
              <Text style={styles.modalTitle}>Выберите никнейм</Text>
              
              <Text style={styles.description}>
                Пожалуйста, выберите никнейм для вашего профиля. Используйте только латинские буквы и цифры.
              </Text>
              
              <TextInput
                style={styles.input}
                placeholder="Введите никнейм"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={nickname}
                onChangeText={(text) => {
                  setNickname(text);
                  if (error) validateNickname(text);
                }}
                autoCapitalize="none"
                maxLength={15}
              />
              
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
              
              <View style={styles.buttonContainer}>
                <Button
                  title="Сохранить"
                  onPress={handleSetNickname}
                  variant="gradient"
                  loading={loading}
                  style={styles.button}
                />
              </View>
            </View>
          </Animated.View>
        ) : (
          <Animated.View 
            style={[
              styles.successContainer,
              { 
                opacity: successOpacity,
                transform: [
                  { scale: successScale },
                  { scale: pulseAnim }
                ] 
              }
            ]}
          >
            <LinearGradient
              colors={[
                'rgba(46, 204, 113, 0.4)', 
                'rgba(0, 194, 255, 0.4)',
                'rgba(255, 107, 53, 0.3)'
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.successGradient}
            />
            
            {/* Confetti particles */}
            {createConfetti()}
            
            {/* Flying rocket */}
            <Animated.View 
              style={[
                styles.rocketContainer,
                { 
                  transform: [{ translateY: rocketTranslateY }],
                  opacity: rocketOpacity
                }
              ]}
            >
              <Rocket size={30} color={colors.primary} />
            </Animated.View>
            
            {/* Rotating sparkles */}
            <Animated.View 
              style={[
                styles.sparkleContainer,
                { transform: [{ rotate: sparkleRotate }] }
              ]}
            >
              <Sparkles size={40} color={colors.secondary} />
            </Animated.View>
            
            <Animated.View 
              style={[
                styles.checkContainer,
                { transform: [{ scale: checkScale }] }
              ]}
            >
              <CheckCircle size={100} color={colors.success} />
            </Animated.View>
            
            <Text style={styles.successTitle}>🎉 Никнейм установлен! 🎉</Text>
            <Text style={styles.successSubtitle}>
              Добро пожаловать, {nickname}!
            </Text>
            
            <View style={styles.celebrationText}>
              <Text style={styles.celebrationEmoji}>🚀</Text>
              <Text style={styles.celebrationMessage}>Готовы к космическим приключениям!</Text>
              <Text style={styles.celebrationEmoji}>🌟</Text>
            </View>
            
            <View style={styles.bonusInfo}>
              <Text style={styles.bonusText}>🍅 Бонус за регистрацию: 50 TOMATOES! 🍅</Text>
            </View>
          </Animated.View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    maxWidth: 350,
    backgroundColor: colors.card,
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  modalContent: {
    padding: 24,
    alignItems: 'center',
  },
  headerIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 20,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 12,
    color: colors.text,
    marginBottom: 8,
    width: '100%',
    textAlign: 'center',
    fontSize: 16,
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    marginBottom: 16,
    textAlign: 'center',
  },
  buttonContainer: {
    marginTop: 16,
    width: '100%',
  },
  button: {
    width: '100%',
  },
  successContainer: {
    width: 350,
    height: 500,
    backgroundColor: colors.card,
    borderRadius: 28,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.success,
    position: 'relative',
  },
  successGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  sparkleContainer: {
    position: 'absolute',
    top: 40,
    right: 40,
  },
  rocketContainer: {
    position: 'absolute',
    top: 100,
    left: 50,
  },
  checkContainer: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 20,
    color: colors.success,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '600',
  },
  celebrationText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  celebrationEmoji: {
    fontSize: 24,
  },
  celebrationMessage: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: 'center',
    fontWeight: '500',
  },
  bonusInfo: {
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  bonusText: {
    fontSize: 14,
    color: colors.primary,
    textAlign: 'center',
    fontWeight: '600',
  },
  confettiParticle: {
    position: 'absolute',
  },
  confettiEmoji: {
    fontSize: 24,
  },
});