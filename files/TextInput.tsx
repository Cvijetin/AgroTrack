/**
 * components/ui/TextInput.tsx
 *
 * Large, accessible text input.
 * - Bold 20sp text inside field
 * - 56px minimum height
 * - Explicit visible label above the field (not placeholder-only)
 * - Error message shown in red below
 */

import React, { forwardRef } from 'react';
import {
  View,
  Text,
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
  StyleSheet,
} from 'react-native';
import { Colors, Typography, Spacing, TouchTarget } from '../../constants/theme';

interface TextInputProps extends RNTextInputProps {
  label: string;
  error?: string;
}

export const TextInput = forwardRef<RNTextInput, TextInputProps>(
  ({ label, error, style, ...rest }, ref) => {
    return (
      <View style={styles.wrapper}>
        <Text style={styles.label} accessibilityRole="text">
          {label}
        </Text>
        <RNTextInput
          ref={ref}
          style={[styles.input, error ? styles.inputError : undefined, style]}
          placeholderTextColor={Colors.disabled}
          accessibilityLabel={label}
          accessibilityHint={rest.placeholder}
          {...rest}
        />
        {error ? (
          <Text style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}
      </View>
    );
  },
);

TextInput.displayName = 'TextInput';

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
  },
  label: {
    fontSize:   Typography.body,
    fontWeight: Typography.weightBold,
    color:      Colors.black,
  },
  input: {
    minHeight:         TouchTarget.minHeight,
    borderWidth:       2,
    borderColor:       Colors.border,
    borderRadius:      TouchTarget.borderRadius,
    paddingHorizontal: Spacing.md,
    paddingVertical:   Spacing.sm,
    fontSize:          Typography.bodyLarge,
    fontWeight:        Typography.weightSemiBold,
    color:             Colors.black,
    backgroundColor:   Colors.white,
  },
  inputError: {
    borderColor: Colors.alertRed,
  },
  error: {
    fontSize:   Typography.body,
    fontWeight: Typography.weightBold,
    color:      Colors.alertRed,
    marginTop:  Spacing.xs,
  },
});
