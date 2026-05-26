/**
 * components/MachineryCard.tsx
 *
 * Expandable card for one machine.
 * - Tap header → expand / collapse maintenance parts
 * - Parts list lazy-loaded on first expand
 * - Delete button with confirmation
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { ChevronDown, ChevronUp, Tractor, Trash2 } from 'lucide-react-native';
import { Machinery, MaintenanceLog } from '../types';
import { fetchMaintenanceLogs, deleteMachinery } from '../lib/api';
import { MaintenancePartRow } from './MaintenancePartRow';
import { Colors, Typography, Spacing, TouchTarget } from '../constants/theme';

interface Props {
  machine:   Machinery;
  onDeleted: (id: string) => void;
}

export function MachineryCard({ machine, onDeleted }: Props) {
  const [expanded,  setExpanded]  = useState(false);
  const [logs,      setLogs]      = useState<MaintenanceLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [deleting,  setDeleting]  = useState(false);
  const [logsLoaded, setLogsLoaded] = useState(false);

  const handleToggle = useCallback(async () => {
    const next = !expanded;
    setExpanded(next);
    if (next && !logsLoaded) {
      setLoadingLogs(true);
      try {
        const data = await fetchMaintenanceLogs(machine.id);
        setLogs(data);
        setLogsLoaded(true);
      } finally {
        setLoadingLogs(false);
      }
    }
  }, [expanded, logsLoaded, machine.id]);

  const handlePartUpdated = useCallback((updated: MaintenanceLog) => {
    setLogs((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteMachinery(machine.id);
      onDeleted(machine.id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View
      style={styles.card}
      accessible={false}
    >
      {/* ── Card Header ── */}
      <TouchableOpacity
        style={styles.header}
        onPress={handleToggle}
        accessibilityRole="button"
        accessibilityLabel={machine.name}
        accessibilityHint={expanded ? 'Tap to collapse maintenance parts' : 'Tap to see maintenance parts'}
        accessibilityState={{ expanded }}
        activeOpacity={0.82}
      >
        <Tractor size={28} color={Colors.white} accessibilityLabel="" />

        <Text style={styles.machineName} numberOfLines={2}>
          {machine.name}
        </Text>

        {expanded
          ? <ChevronUp   size={26} color={Colors.white} accessibilityLabel="Collapse" />
          : <ChevronDown size={26} color={Colors.white} accessibilityLabel="Expand" />
        }
      </TouchableOpacity>

      {/* ── Expanded Body ── */}
      {expanded && (
        <View style={styles.body}>
          {loadingLogs ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="large" color={Colors.deepGreen} />
              <Text style={styles.loadingText}>Loading parts list...</Text>
            </View>
          ) : logs.length === 0 ? (
            <Text style={styles.emptyText}>No maintenance parts found.</Text>
          ) : (
            logs.map((log) => (
              <MaintenancePartRow
                key={log.id}
                log={log}
                onUpdated={handlePartUpdated}
              />
            ))
          )}

          {/* Delete machine */}
          <TouchableOpacity
            style={[styles.deleteBtn, deleting && styles.deleteBtnDisabled]}
            onPress={handleDelete}
            disabled={deleting}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${machine.name}`}
            accessibilityHint="Permanently removes this machine and all its maintenance records"
            accessibilityState={{ disabled: deleting, busy: deleting }}
            activeOpacity={0.8}
          >
            <Trash2 size={20} color={deleting ? Colors.disabled : Colors.alertRed} />
            <Text style={[styles.deleteText, deleting && styles.deleteTextDisabled]}>
              {deleting ? 'Deleting...' : 'Remove This Machine'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius:    TouchTarget.borderRadiusLarge,
    overflow:        'hidden',
    marginBottom:    Spacing.md,
    borderWidth:     2,
    borderColor:     Colors.deepGreen,
  },
  header: {
    minHeight:       TouchTarget.minHeightLarge,
    backgroundColor: Colors.deepGreen,
    flexDirection:   'row',
    alignItems:      'center',
    paddingHorizontal: Spacing.md,
    gap:             Spacing.md,
  },
  machineName: {
    flex:       1,
    fontSize:   Typography.subheading,
    fontWeight: Typography.weightExtraBold,
    color:      Colors.white,
  },
  body: {
    backgroundColor: Colors.white,
    padding:         Spacing.md,
    gap:             Spacing.xs,
  },
  loadingRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            Spacing.md,
    paddingVertical: Spacing.md,
  },
  loadingText: {
    fontSize:   Typography.body,
    fontWeight: Typography.weightBold,
    color:      Colors.deepGreen,
  },
  emptyText: {
    fontSize:   Typography.body,
    fontWeight: Typography.weightSemiBold,
    color:      Colors.disabled,
    textAlign:  'center',
    paddingVertical: Spacing.lg,
  },
  deleteBtn: {
    minHeight:      TouchTarget.minHeight,
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    gap:            Spacing.sm,
    borderWidth:    2,
    borderColor:    Colors.alertRed,
    borderRadius:   TouchTarget.borderRadius,
    marginTop:      Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  deleteBtnDisabled: {
    borderColor: Colors.disabled,
  },
  deleteText: {
    fontSize:   Typography.body,
    fontWeight: Typography.weightBold,
    color:      Colors.alertRed,
  },
  deleteTextDisabled: {
    color: Colors.disabled,
  },
});
