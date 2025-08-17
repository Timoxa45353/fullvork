import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Button } from './Button';
import { TomatoCounter } from './TomatoCounter';
import { SpaceCard } from './SpaceCard';
import { colors } from '@/constants/colors';

interface AdCardProps {
  title: string;
  description: string;
  imageUrl: string;
  reward: number;
  onWatch: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export const AdCard = ({
  title,
  description,
  imageUrl,
  reward,
  onWatch,
  disabled = false,
  loading = false,
}: AdCardProps) => {
  return (
    <SpaceCard>
      <Image source={{ uri: imageUrl }} style={styles.image} />
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <View style={styles.footer}>
          <View style={styles.reward}>
            <Text style={styles.rewardText}>Награда:</Text>
            <TomatoCounter count={reward} size="small" />
          </View>
          <Button
            title="Смотреть"
            onPress={onWatch}
            disabled={disabled}
            loading={loading}
            size="small"
            variant="gradient"
          />
        </View>
      </View>
    </SpaceCard>
  );
};

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: 140,
    resizeMode: 'cover',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rewardText: {
    fontSize: 14,
    color: colors.textLight,
  },
});