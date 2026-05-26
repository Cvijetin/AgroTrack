/**
 * components/ui/Button.tsx
 *
 * Primary action button.
 * - Minimum 56px height touch target
 * - Deep green / white contrast ≥ 7:1
 * - Shows explicit loading label when isLoading=true
 * - Disabled state visually distinct and not tappable
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  View,
  AccessibilityRole,
} from 'react-native';
import { Colors, Typography, Spacing, TouchTarget } from '../../constants/theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  isLoading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  variant?: 'primary' | 'danger' | 'outline';
  fullWidth?: boolean;
  accessibilityHint?: string;
  icon?: React.ReactNode;
}

export function Button({
  label,
  onPress,
  isLoading   = false,
  loadingLabel,
  disabled    = false,
  variant     = 'primary',
  fullWidth   = true,
  accessibilityHint,
  icon,
}: ButtonProps) {
  const isDisabled = disabled || isLoading;

  const containerStyle = [
    styles.base,
    variant === 'primary' && styles.primary,
    variant === 'danger'  && styles.danger,
    variant === 'outline' && styles.outline,
    fullWidth              && styles.fullWidth,
    isDisabled             && styles.disabled,
  ];

  const textStyle = [
    styles.label,
    variant === 'outline' && styles.labelOutline,
    isDisabled && styles.labelDisabled,
  ];

  return (
    <TouchableOpacity
      style={containerStyle}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole={'button' as AccessibilityRole}
      accessibilityLabel={isLoading ? (loadingLabel ?? label) : label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      activeOpacity={0.82}
    >
      {isLoading ? (
        <View style={styles.row}>
          <ActivityIndicator
            size="small"
            color={variant === 'outline' ? Colors.deepGreen : Colors.white}
          />
          <Text style={[textStyle, styles.loadingText]}>
            {loadingLabel ?? label}
          </Text>
        </View>
      ) : (
        <View style={styles.row}>
          {icon && <View style={styles.iconWrap}>{icon}</View>}
          <Text style={textStyle}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight:     TouchTarget.minHeight,
    borderRadius:  TouchTarget.borderRadius,
    paddingHorizontal: Spacing.lg,
    alignItems:    'center',
    justifyContent:'center',
  },
  primary: {
    backgroundColor: Colors.deepGreen,
  },
  danger: {
    backgroundColor: Colors.alertRed,
  },
  outline: {
    backgroundColor: Colors.white,
    borderWidth:     2.5,
    borderColor:     Colors.deepGreen,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  disabled: {
    backgroundColor: Colors.disabledBg,
    borderColor:     Colors.disabled,
  },
  label: {
    color:      Colors.white,
    fontSize:   Typography.bodyLarge,
    fontWeight: Typography.weightBold,
    letterSpacing: 0.3,
  },
  labelOutline: {
    color: Colors.deepGreen,
  },
  labelDisabled: {
    color: Colors.disabled,
  },
  row: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           Spacing.sm,
  },
  iconWrap: {
    marginRight: Spacing.xs,
  },
  loadingText: {
    marginLeft: Spacing.sm,
  },
});
