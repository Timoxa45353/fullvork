import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  TextInput,
  ScrollView,
  Platform,
  Alert
} from 'react-native';
import { X } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import { Button } from './Button';
import { SpaceCard } from './SpaceCard';
import { WITHDRAWAL_METHODS, BANKS, MOBILE_OPERATORS, EXCHANGE_RATE } from '@/constants/withdrawal';
import { playHapticFeedback } from '@/constants/animations';
import { LinearGradient } from 'expo-linear-gradient';

interface WithdrawalModalProps {
  visible: boolean;
  onClose: () => void;
  balance: number;
  onWithdraw: (amount: number, method: string, details: any) => void;
}

export const WithdrawalModal = ({ 
  visible, 
  onClose, 
  balance,
  onWithdraw
}: WithdrawalModalProps) => {
  const [selectedMethod, setSelectedMethod] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedOperator, setSelectedOperator] = useState('');
  
  const maxWithdrawalAmount = Math.floor(balance / EXCHANGE_RATE.tomatoes) * EXCHANGE_RATE.tomatoes;
  const withdrawalRubles = (maxWithdrawalAmount / EXCHANGE_RATE.tomatoes) * EXCHANGE_RATE.rubles;
  
  // Format numbers with dots instead of commas
  const formatNumber = (num: number): string => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };
  
  const getCommission = () => {
    const method = WITHDRAWAL_METHODS.find(m => m.id === selectedMethod);
    return method ? method.commission : 0;
  };
  
  const getFinalAmount = () => {
    return withdrawalRubles * (1 - getCommission());
  };
  
  const getTomatoesDeduction = () => {
    return maxWithdrawalAmount;
  };
  
  const handleSelectMethod = (methodId: string) => {
    playHapticFeedback('light');
    setSelectedMethod(methodId);
  };
  
  const handleWithdraw = () => {
    // Validate input based on selected method
    if (selectedMethod === 'spb' && (!phoneNumber || !selectedBank)) {
      Alert.alert('Пожалуйста, заполните все поля');
      return;
    }
    
    if (selectedMethod === 'mobile' && (!phoneNumber || !selectedOperator)) {
      Alert.alert('Пожалуйста, заполните все поля');
      return;
    }
    
    if (selectedMethod === 'card' && !cardNumber) {
      Alert.alert('Пожалуйста, введите номер карты');
      return;
    }
    
    // Collect details based on method
    let details = {};
    if (selectedMethod === 'spb') {
      details = { phoneNumber, bank: selectedBank };
    } else if (selectedMethod === 'mobile') {
      details = { phoneNumber, operator: selectedOperator };
    } else if (selectedMethod === 'card') {
      details = { cardNumber };
    }
    
    // Call the withdraw function
    onWithdraw(getTomatoesDeduction(), selectedMethod, details);
    
    // Reset form and close modal
    setSelectedMethod('');
    setPhoneNumber('');
    setCardNumber('');
    setSelectedBank('');
    setSelectedOperator('');
    onClose();
  };
  
  const renderMethodContent = () => {
    if (selectedMethod === 'spb') {
      return (
        <View style={styles.methodContent}>
          <Text style={styles.inputLabel}>Номер телефона</Text>
          <TextInput
            style={styles.input}
            placeholder="Пример: +79999999999"
            placeholderTextColor="rgba(255,255,255,0.4)"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />
          
          <Text style={styles.inputLabel}>Выберите банк</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bankList}>
            {BANKS.map(bank => (
              <TouchableOpacity
                key={bank.id}
                style={[
                  styles.bankItem,
                  selectedBank === bank.id && styles.selectedBankItem
                ]}
                onPress={() => setSelectedBank(bank.id)}
              >
                <Text style={styles.bankName}>{bank.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      );
    }
    
    if (selectedMethod === 'mobile') {
      return (
        <View style={styles.methodContent}>
          <Text style={styles.inputLabel}>Выберите оператора</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.operatorList}>
            {MOBILE_OPERATORS.map(operator => (
              <TouchableOpacity
                key={operator.id}
                style={[
                  styles.operatorItem,
                  selectedOperator === operator.id && styles.selectedOperatorItem
                ]}
                onPress={() => setSelectedOperator(operator.id)}
              >
                <Text style={styles.operatorName}>{operator.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <Text style={styles.inputLabel}>Номер телефона</Text>
          <TextInput
            style={styles.input}
            placeholder="Пример: +79999999999"
            placeholderTextColor="rgba(255,255,255,0.4)"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />
        </View>
      );
    }
    
    if (selectedMethod === 'card') {
      return (
        <View style={styles.methodContent}>
          <Text style={styles.inputLabel}>Номер карты</Text>
          <TextInput
            style={styles.input}
            placeholder="Пример: 2200 0000 0000 0000"
            placeholderTextColor="rgba(255,255,255,0.4)"
            value={cardNumber}
            onChangeText={setCardNumber}
            keyboardType="number-pad"
            maxLength={19}
          />
        </View>
      );
    }
    
    return null;
  };
  
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <LinearGradient
            colors={['rgba(255, 107, 53, 0.2)', 'rgba(0, 194, 255, 0.2)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.modalGradient}
          />
          
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Вывод средств</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.exchangeInfo}>
              <Text style={styles.exchangeText}>
                Курс обмена: {formatNumber(EXCHANGE_RATE.tomatoes)} 🍅 = {EXCHANGE_RATE.rubles} ₽
              </Text>
              <Text style={styles.balanceText}>
                Доступно: {formatNumber(balance)} 🍅 ({Math.floor(balance / EXCHANGE_RATE.tomatoes * EXCHANGE_RATE.rubles)} ₽)
              </Text>
            </View>
            
            <Text style={styles.sectionTitle}>Выберите способ вывода</Text>
            <View style={styles.methodsContainer}>
              {WITHDRAWAL_METHODS.map(method => (
                <TouchableOpacity
                  key={method.id}
                  style={[
                    styles.methodItem,
                    selectedMethod === method.id && styles.selectedMethodItem
                  ]}
                  onPress={() => handleSelectMethod(method.id)}
                >
                  <Text style={styles.methodIcon}>{method.icon}</Text>
                  <Text style={styles.methodName}>{method.name}</Text>
                  <Text style={styles.methodCommission}>
                    Комиссия: {method.commission * 100}%
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            {selectedMethod && (
              <>
                {renderMethodContent()}
                
                <View style={styles.summaryContainer}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Сумма к списанию:</Text>
                    <Text style={styles.summaryValue}>{formatNumber(getTomatoesDeduction())} 🍅</Text>
                  </View>
                  
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Комиссия:</Text>
                    <Text style={styles.summaryValue}>{getCommission() * 100}%</Text>
                  </View>
                  
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>К получению:</Text>
                    <Text style={[styles.summaryValue, styles.finalAmount]}>
                      {getFinalAmount().toFixed(2)} ₽
                    </Text>
                  </View>
                </View>
                
                <Button
                  title="Запросить вывод"
                  onPress={handleWithdraw}
                  variant="gradient"
                  style={styles.withdrawButton}
                />
              </>
            )}
          </ScrollView>
        </View>
      </View>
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
    width: '90%',
    maxHeight: '80%',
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
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    padding: 16,
  },
  exchangeInfo: {
    marginBottom: 20,
  },
  exchangeText: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 4,
  },
  balanceText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  methodsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  methodItem: {
    width: '31%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  selectedMethodItem: {
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  methodIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  methodName: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
    marginBottom: 4,
    textAlign: 'center',
  },
  methodCommission: {
    fontSize: 12,
    color: colors.textLight,
  },
  methodContent: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 12,
    color: colors.text,
    marginBottom: 16,
  },
  bankList: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  bankItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 10,
    marginRight: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  selectedBankItem: {
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  bankName: {
    fontSize: 14,
    color: colors.text,
  },
  operatorList: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  operatorItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 10,
    marginRight: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  selectedOperatorItem: {
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  operatorName: {
    fontSize: 14,
    color: colors.text,
  },
  summaryContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.textLight,
  },
  summaryValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  finalAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  withdrawButton: {
    marginBottom: 20,
  },
});