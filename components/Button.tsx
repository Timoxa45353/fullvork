import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/constants/colors';
import { playHapticFeedback } from '@/constants/animations';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'gradient';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
}: ButtonProps) => {
  const handlePress = () => {
    playHapticFeedback('light');
    onPress();
  };

  const getButtonStyle = () => {
    let buttonStyle: ViewStyle = {};
    
    // Variant styles
    if (variant === 'primary') {
      buttonStyle.backgroundColor = colors.primary;
    } else if (variant === 'secondary') {
      buttonStyle.backgroundColor = colors.secondary;
    } else if (variant === 'outline') {
      buttonStyle.backgroundColor = 'transparent';
      buttonStyle.borderWidth = 1;
      buttonStyle.borderColor = colors.primary;
    } else if (variant === 'gradient') {
      buttonStyle.backgroundColor = 'transparent';
    }
    
    // Size styles
    if (size === 'small') {
      buttonStyle.paddingVertical = 8;
      buttonStyle.paddingHorizontal = 16;
      buttonStyle.borderRadius = 8;
    } else if (size === 'medium') {
      buttonStyle.paddingVertical = 12;
      buttonStyle.paddingHorizontal = 24;
      buttonStyle.borderRadius = 10;
    } else if (size === 'large') {
      buttonStyle.paddingVertical = 16;
      buttonStyle.paddingHorizontal = 32;
      buttonStyle.borderRadius = 12;
    }
    
    // Disabled style
    if (disabled) {
      buttonStyle.opacity = 0.5;
    }
    
    return buttonStyle;
  };
  
  const getTextStyle = () => {
    let textStyleObj: TextStyle = {};
    
    if (variant === 'outline') {
      textStyleObj.color = colors.primary;
    } else {
      textStyleObj.color = '#FFFFFF';
    }
    
    if (size === 'small') {
      textStyleObj.fontSize = 14;
    } else if (size === 'medium') {
      textStyleObj.fontSize = 16;
    } else if (size === 'large') {
      textStyleObj.fontSize = 18;
    }
    
    return textStyleObj;
  };

  const renderContent = () => {
    if (loading) {
      return <ActivityIndicator color={variant === 'outline' ? colors.primary : '#FFFFFF'} />;
    }
    
    return (
      <View style={styles.contentContainer}>
        {icon && <View style={styles.iconContainer}>{icon}</View>}
        <Text style={[styles.text, getTextStyle(), textStyle]}>{title}</Text>
      </View>
    );
  };

  if (variant === 'gradient') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        disabled={disabled || loading}
        activeOpacity={0.8}
        style={[style]}
      >
        <LinearGradient
          colors={[colors.primary, colors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.button, getButtonStyle()]}
        >
          {renderContent()}
        </LinearGradient>
      </TouchableOpacity>
    );
  }
  
  return (
    <TouchableOpacity
      style={[styles.button, getButtonStyle(), style]}
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '600',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: 8,
  },
});