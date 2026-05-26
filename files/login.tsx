/**
 * app/(auth)/login.tsx
 *
 * Dead-simple login + sign-up screen.
 * Design principles:
 *  - One screen, two modes (Login / Sign Up), toggled by a single button
 *  - Massive input fields and buttons
 *  - Explicit plain-English status messages at all times
 *  - No password-strength meters, no captchas, no complexity
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput as RNTextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Tractor } from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/TextInput';
import { StatusBanner } from '../../components/ui/StatusBanner';
import { Colors, Typography, Spacing } from '../../constants/theme';

type Mode = 'login' | 'signup';

export default function LoginScreen() {
  const { signIn, signUp } = useAuth();

  const [mode,     setMode]     = useState<Mode>('login');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [status,   setStatus]   = useState('');
  const [statusType, setStatusType] = useState<'info' | 'success' | 'error'>('info');
  const [loading,  setLoading]  = useState(false);

  const passwordRef = useRef<RNTextInput>(null);

  const setFeedback = (msg: string, type: 'info' | 'success' | 'error') => {
    setStatus(msg);
    setStatusType(type);
  };

  const handleSubmit = async () => {
    if (!email.trim()) {
      setFeedback('Please enter your email address.', 'error');
      return;
    }
    if (!password) {
      setFeedback('Please enter your password.', 'error');
      return;
    }

    setLoading(true);

    if (mode === 'login') {
      setFeedback('Logging you in, please wait...', 'info');
      try {
        await signIn(email.trim(), password);
        setFeedback('Login successful! Opening your dashboard...', 'success');
      } catch (e: any) {
        setFeedback(`Could not log in: ${e.message}`, 'error');
      }
    } else {
      setFeedback('Creating your account, please wait...', 'info');
      try {
        await signUp(email.trim(), password);
        setFeedback(
          'Account created! Please check your email to confirm, then log in.',
          'success',
        );
        setMode('login');
      } catch (e: any) {
        setFeedback(`Could not create account: ${e.message}`, 'error');
      }
    }

    setLoading(false);
  };

  const toggleMode = () => {
    setMode((m) => (m === 'login' ? 'signup' : 'login'));
    setStatus('');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={20}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand */}
          <View style={styles.brand} accessible accessibilityRole="header">
            <View style={styles.iconWrap}>
              <Tractor size={44} color={Colors.white} accessibilityLabel="" />
            </View>
            <Text style={styles.appName}>AgroMaintain</Text>
            <Text style={styles.tagline}>Machinery Service Tracker</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.modeTitle} accessibilityRole="header">
              {mode === 'login' ? 'Log In to Your Account' : 'Create a New Account'}
            </Text>

            <View style={styles.fields}>
              <TextInput
                label="Email Address"
                placeholder="e.g. john@farm.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                editable={!loading}
              />

              <TextInput
                ref={passwordRef}
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                editable={!loading}
              />
            </View>

            {status ? (
              <StatusBanner message={status} type={statusType} />
            ) : null}

            <Button
              label={mode === 'login' ? 'Log In' : 'Create Account'}
              loadingLabel={
                mode === 'login'
                  ? 'Logging you in, please wait...'
                  : 'Creating account, please wait...'
              }
              onPress={handleSubmit}
              isLoading={loading}
              fullWidth
            />

            <Button
              label={
                mode === 'login'
                  ? "Don't have an account? Sign Up"
                  : 'Already have an account? Log In'
              }
              onPress={toggleMode}
              disabled={loading}
              variant="outline"
              fullWidth
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex:            1,
    backgroundColor: Colors.deepGreen,
  },
  kav: {
    flex: 1,
  },
  scroll: {
    flexGrow:        1,
    padding:         Spacing.lg,
    justifyContent:  'center',
    gap:             Spacing.lg,
  },
  brand: {
    alignItems:  'center',
    gap:         Spacing.sm,
    paddingVertical: Spacing.lg,
  },
  iconWrap: {
    width:           88,
    height:          88,
    borderRadius:    44,
    backgroundColor: Colors.deepGreenDark,
    alignItems:      'center',
    justifyContent:  'center',
  },
  appName: {
    fontSize:    Typography.hero,
    fontWeight:  Typography.weightExtraBold,
    color:       Colors.white,
    letterSpacing: 1,
  },
  tagline: {
    fontSize:   Typography.body,
    fontWeight: Typography.weightSemiBold,
    color:      Colors.white,
    opacity:    0.85,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius:    20,
    padding:         Spacing.xl,
    gap:             Spacing.lg,
  },
  modeTitle: {
    fontSize:   Typography.heading,
    fontWeight: Typography.weightExtraBold,
    color:      Colors.black,
    textAlign:  'center',
  },
  fields: {
    gap: Spacing.md,
  },
});
