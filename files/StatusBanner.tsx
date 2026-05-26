/**
 * components/ui/StatusBanner.tsx
 *
 * Displays explicit, high-contrast status feedback inline — never a toast
 * that can be missed. Reads aloud via accessibilityLiveRegion.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, TouchTarget } from '../../constants/theme';

interface StatusBannerProps {
  message: string;
  type: 'info' | 'success' | 'error';
}

export function StatusBanner({ message, type }: StatusBannerProps) {
  if (!message) return null;

  const containerStyle = [
    styles.base,
    type === 'success' && styles.success,
    type === 'error'   && styles.error,
    type === 'info'    && styles.info,
  ];

  const textStyle = [
    styles.text,
    type === 'success' && styles.textSuccess,
    type === 'error'   && styles.textError,
    type === 'info'    && styles.textInfo,
  ];

  return (
    <View
      style={containerStyle}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      accessible
      accessibilityLabel={message}
    >
      <Text style={textStyle}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight:    TouchTarget.minHeight,
    borderRadius: TouchTarget.borderRadius,
    paddingHorizontal: Spacing.md,
    paddingVertical:   Spacing.md,
    justifyContent:    'center',
  },
  success: { backgroundColor: Colors.successGreenLight },
  error:   { backgroundColor: Colors.alertRedLight },
  info:    { backgroundColor: Colors.offWhite, borderWidth: 2, borderColor: Colors.deepGreen },

  text: {
    fontSize:   Typography.body,
    fontWeight: Typography.weightBold,
  },
  textSuccess: { color: Colors.successGreen },
  textError:   { color: Colors.alertRed },
  textInfo:    { color: Colors.deepGreen },
});
