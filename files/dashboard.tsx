/**
 * app/(app)/dashboard.tsx
 *
 * The singular main screen after login.
 *
 * Layout (top → bottom, linear — no hidden menus):
 *   1. App header + sign-out
 *   2. "Add Machinery" section  →  text input + "Save Machine" button
 *   3. Status feedback banner
 *   4. Machinery list  →  expandable MachineryCards
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlusCircle, Tractor, LogOut } from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import { fetchMachinery, addMachinery } from '../../lib/api';
import { Machinery } from '../../types';
import { MachineryCard } from '../../components/MachineryCard';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/TextInput';
import { StatusBanner } from '../../components/ui/StatusBanner';
import { Colors, Typography, Spacing } from '../../constants/theme';

export default function DashboardScreen() {
  const { session, signOut } = useAuth();

  const [machinery,    setMachinery]    = useState<Machinery[]>([]);
  const [newName,      setNewName]      = useState('');
  const [loadingList,  setLoadingList]  = useState(true);
  const [savingNew,    setSavingNew]    = useState(false);
  const [refreshing,   setRefreshing]   = useState(false);
  const [status,       setStatus]       = useState('');
  const [statusType,   setStatusType]   = useState<'info' | 'success' | 'error'>('info');
  const [signingOut,   setSigningOut]   = useState(false);

  const setFeedback = (msg: string, type: 'info' | 'success' | 'error') => {
    setStatus(msg);
    setStatusType(type);
  };

  const loadMachinery = useCallback(async () => {
    try {
      const data = await fetchMachinery();
      setMachinery(data);
    } catch (e: any) {
      setFeedback(`Could not load machines: ${e.message}`, 'error');
    } finally {
      setLoadingList(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadMachinery();
  }, [loadMachinery]);

  const handleAddMachine = async () => {
    if (!newName.trim()) {
      setFeedback('Please enter a machine name before saving.', 'error');
      return;
    }
    setSavingNew(true);
    setFeedback('Saving your machine, please wait...', 'info');
    try {
      const created = await addMachinery(newName.trim());
      setMachinery((prev) => [created, ...prev]);
      setNewName('');
      setFeedback(`"${created.name}" has been saved with default maintenance parts.`, 'success');
    } catch (e: any) {
      setFeedback(`Could not save machine: ${e.message}`, 'error');
    } finally {
      setSavingNew(false);
    }
  };

  const handleMachineDeleted = useCallback((id: string) => {
    setMachinery((prev) => prev.filter((m) => m.id !== id));
    setFeedback('Machine removed successfully.', 'success');
  }, []);

  const handleSignOut = async () => {
    setSigningOut(true);
    setFeedback('Signing you out, please wait...', 'info');
    await signOut();
  };

  const userEmail = session?.user?.email ?? 'your account';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); loadMachinery(); }}
            tintColor={Colors.deepGreen}
            colors={[Colors.deepGreen]}
            accessibilityLabel="Pull to refresh machinery list"
          />
        }
      >
        {/* ── App Header ── */}
        <View style={styles.header} accessible accessibilityRole="header">
          <View style={styles.headerLeft}>
            <Tractor size={30} color={Colors.white} accessibilityLabel="" />
            <View>
              <Text style={styles.appTitle}>AgroMaintain</Text>
              <Text style={styles.userEmail} numberOfLines={1}>
                {userEmail}
              </Text>
            </View>
          </View>
          <Button
            label={signingOut ? 'Signing Out...' : 'Sign Out'}
            onPress={handleSignOut}
            isLoading={signingOut}
            loadingLabel="Signing out, please wait..."
            variant="outline"
            fullWidth={false}
            icon={<LogOut size={18} color={Colors.white} />}
            accessibilityHint="Logs you out of the app"
          />
        </View>

        <View style={styles.body}>
          {/* ── Add Machinery Section ── */}
          <View style={styles.section} accessible={false}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Add a New Machine
            </Text>
            <Text style={styles.sectionHint}>
              Type the name of your machine below and tap "Save Machine".
            </Text>

            <TextInput
              label="Machine Name"
              placeholder="e.g. John Deere Tractor, Combine Harvester"
              value={newName}
              onChangeText={setNewName}
              returnKeyType="done"
              onSubmitEditing={handleAddMachine}
              editable={!savingNew}
              autoCapitalize="words"
            />

            <Button
              label="Save Machine"
              loadingLabel="Saving machine, please wait..."
              onPress={handleAddMachine}
              isLoading={savingNew}
              fullWidth
              icon={<PlusCircle size={22} color={Colors.white} />}
              accessibilityHint="Saves the machine and adds default maintenance parts"
            />
          </View>

          {/* ── Status Banner ── */}
          {status ? (
            <StatusBanner message={status} type={statusType} />
          ) : null}

          {/* ── Machinery List ── */}
          <View style={styles.section} accessible={false}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Your Machines{' '}
              {!loadingList && machinery.length > 0
                ? `(${machinery.length})`
                : ''}
            </Text>

            {loadingList ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="large" color={Colors.deepGreen} />
                <Text style={styles.loadingText}>Loading your machines, please wait...</Text>
              </View>
            ) : machinery.length === 0 ? (
              <View style={styles.emptyState}>
                <Tractor size={52} color={Colors.border} accessibilityLabel="" />
                <Text style={styles.emptyTitle}>No machines yet.</Text>
                <Text style={styles.emptyBody}>
                  Use the form above to add your first machine.
                </Text>
              </View>
            ) : (
              machinery.map((m) => (
                <MachineryCard
                  key={m.id}
                  machine={m}
                  onDeleted={handleMachineDeleted}
                />
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex:            1,
    backgroundColor: Colors.deepGreen,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },

  /* Header */
  header: {
    backgroundColor:   Colors.deepGreen,
    flexDirection:     'row',
    alignItems:        'center',
    justifyContent:    'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical:   Spacing.md,
    gap:               Spacing.md,
  },
  headerLeft: {
    flex:          1,
    flexDirection: 'row',
    alignItems:    'center',
    gap:           Spacing.md,
  },
  appTitle: {
    fontSize:    Typography.heading,
    fontWeight:  Typography.weightExtraBold,
    color:       Colors.white,
  },
  userEmail: {
    fontSize:   Typography.body - 2,
    fontWeight: Typography.weightSemiBold,
    color:      Colors.white,
    opacity:    0.8,
    maxWidth:   180,
  },

  /* Body */
  body: {
    flex:            1,
    backgroundColor: Colors.offWhite,
    borderTopLeftRadius:  20,
    borderTopRightRadius: 20,
    padding:         Spacing.lg,
    gap:             Spacing.lg,
    minHeight:       600,
  },

  /* Sections */
  section: {
    backgroundColor: Colors.white,
    borderRadius:    16,
    padding:         Spacing.lg,
    gap:             Spacing.md,
    borderWidth:     1,
    borderColor:     Colors.border,
  },
  sectionTitle: {
    fontSize:   Typography.subheading,
    fontWeight: Typography.weightExtraBold,
    color:      Colors.black,
  },
  sectionHint: {
    fontSize:   Typography.body,
    fontWeight: Typography.weightSemiBold,
    color:      Colors.black,
    opacity:    0.7,
    marginTop:  -Spacing.sm,
  },

  /* Loading */
  loadingRow: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             Spacing.md,
    paddingVertical: Spacing.lg,
  },
  loadingText: {
    fontSize:   Typography.body,
    fontWeight: Typography.weightBold,
    color:      Colors.deepGreen,
  },

  /* Empty */
  emptyState: {
    alignItems:      'center',
    gap:             Spacing.md,
    paddingVertical: Spacing.xl,
  },
  emptyTitle: {
    fontSize:   Typography.subheading,
    fontWeight: Typography.weightExtraBold,
    color:      Colors.black,
  },
  emptyBody: {
    fontSize:   Typography.body,
    fontWeight: Typography.weightSemiBold,
    color:      Colors.black,
    opacity:    0.6,
    textAlign:  'center',
  },
});
