import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '@/constants/colors';
import { Mission } from '@/types';
import { ProgressBar } from './ProgressBar';
import { Button } from './Button';

interface MissionCardProps {
  mission: Mission;
  onClaim: (missionId: string) => void;
}

export const MissionCard = ({ mission, onClaim }: MissionCardProps) => {
  const progress = mission.progress / mission.target;
  const isCompleted = mission.completed;
  const isReadyToClaim = progress >= 1 && !isCompleted;
  
  return (
    <View style={[
      styles.container,
      isCompleted && styles.completedContainer,
      isReadyToClaim && styles.readyContainer
    ]}>
      <View style={styles.header}>
        <Text style={styles.icon}>{mission.icon}</Text>
        <Text style={styles.title}>{mission.title}</Text>
      </View>
      
      <Text style={styles.description}>{mission.description}</Text>
      
      <View style={styles.progressContainer}>
        <ProgressBar 
          progress={progress} 
          label={`${mission.progress}/${mission.target}`}
          ufoStyle={false}
        />
      </View>
      
      <View style={styles.footer}>
        <View style={styles.rewardContainer}>
          <Text style={styles.rewardLabel}>Награда:</Text>
          <Text style={styles.rewardValue}>{mission.reward} 🍅</Text>
        </View>
        
        {isReadyToClaim && (
          <Button
            title="Получить"
            onPress={() => onClaim(mission.id)}
            size="small"
            variant="gradient"
          />
        )}
        
        {isCompleted && (
          <View style={styles.completedBadge}>
            <Text style={styles.completedText}>Получено</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(26, 31, 44, 0.8)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  completedContainer: {
    borderColor: colors.success,
    opacity: 0.8,
  },
  readyContainer: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  icon: {
    fontSize: 20,
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  description: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 12,
  },
  progressContainer: {
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rewardLabel: {
    fontSize: 14,
    color: colors.textLight,
    marginRight: 4,
  },
  rewardValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  completedBadge: {
    backgroundColor: colors.success,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  completedText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});