/**
 * components/MaintenancePartRow.tsx
 *
 * Displays one maintenance part with:
 *   - Part name (bold, large)
 *   - Last Done date
 *   - Next Service Due date (red if overdue)
 *   - "Mark Done Today" button (full accessible tap target)
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CheckCircle, AlertTriangle, Clock } from 'lucide-react-native';
import { MaintenanceLog } from '../types';
import { addMonths, formatDisplayDate, isOverdue, daysUntil } from '../lib/dateUtils';
import { markDoneToday } from '../lib/api';
import { Colors, Typography, Spacing, TouchTarget } from '../constants/theme';

interface Props {
  log: MaintenanceLog;
  onUpdated: (updated: MaintenanceLog) => void;
}

export function MaintenancePartRow({ log, onUpdated }: Props) {
  const [saving, setSaving] = useState(false);

  const nextDate   = addMonths(log.last_service_date, log.interval_months);
  const overdue    = isOverdue(nextDate);
  const days       = daysUntil(nextDate);

  const dueSummary = overdue
    ? `Overdue by ${Math.abs(days)} day${Math.abs(days) !== 1 ? 's' : ''}`
    : days === 0
      ? 'Due today'
      : `Due in ${days} day${days !== 1 ? 's' : ''}`;

  const handleMarkDone = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const updated = await markDoneToday(log.id);
      onUpdated(updated);
    } catch (e) {
      // Surface error to parent if needed; keep row usable
    } finally {
      setSaving(false);
    }
  };

  return (
    <View
      style={styles.container}
      accessible={false}
    >
      {/* Part header row */}
      <View style={styles.headerRow}>
        {overdue
          ? <AlertTriangle size={22} color={Colors.alertRed} accessibilityLabel="Overdue" />
          : <Clock size={22} color={Colors.deepGreen} accessibilityLabel="Scheduled" />
        }
        <Text style={styles.partName} numberOfLines={2}>
          {log.part_name}
        </Text>
      </View>

      {/* Dates */}
      <View style={styles.datesBlock}>
        <Text style={styles.dateLabel}>
          Last Done:{' '}
          <Text style={styles.dateValue}>{formatDisplayDate(log.last_service_date)}</Text>
        </Text>
        <Text
          style={[styles.dateLabel, overdue && styles.overdueText]}
          accessibilityRole="text"
          accessibilityLabel={`Next service due ${formatDisplayDate(nextDate)}. ${dueSummary}`}
        >
          Next Due:{' '}
          <Text style={[styles.dateValue, overdue && styles.overdueText]}>
            {formatDisplayDate(nextDate)}
          </Text>
        </Text>
        <Text style={[styles.dueSummary, overdue && styles.overdueText]}>
          {dueSummary}
        </Text>
      </View>

      {/* Mark Done button */}
      <TouchableOpacity
        style={[styles.markDoneBtn, saving && styles.markDoneBtnSaving]}
        onPress={handleMarkDone}
        disabled={saving}
        accessibilityRole="button"
        accessibilityLabel={`Mark ${log.part_name} done today`}
        accessibilityHint="Resets the maintenance date to today"
        accessibilityState={{ disabled: saving, busy: saving }}
        activeOpacity={0.8}
      >
        <CheckCircle
          size={20}
          color={saving ? Colors.disabled : Colors.white}
        />
        <Text style={[styles.markDoneText, saving && styles.markDoneTextSaving]}>
          {saving ? 'Saving...' : 'Mark Done Today'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.offWhite,
    borderRadius:    10,
    padding:         Spacing.md,
    marginBottom:    Spacing.sm,
    borderWidth:     1,
    borderColor:     Colors.border,
    gap:             Spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           Spacing.sm,
  },
  partName: {
    flex:       1,
    fontSize:   Typography.subheading,
    fontWeight: Typography.weightExtraBold,
    color:      Colors.black,
  },
  datesBlock: {
    gap: Spacing.xs,
    paddingLeft: Spacing.sm,
  },
  dateLabel: {
    fontSize:   Typography.body,
    fontWeight: Typography.weightSemiBold,
    color:      Colors.black,
  },
  dateValue: {
    fontWeight: Typography.weightBold,
    color:      Colors.black,
  },
  dueSummary: {
    fontSize:   Typography.body,
    fontWeight: Typography.weightBold,
    color:      Colors.deepGreen,
    marginTop:  Spacing.xs,
  },
  overdueText: {
    color: Colors.alertRed,
  },
  markDoneBtn: {
    minHeight:      TouchTarget.minHeight,
    backgroundColor: Colors.deepGreen,
    borderRadius:   TouchTarget.borderRadius,
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    gap:            Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  markDoneBtnSaving: {
    backgroundColor: Colors.disabledBg,
  },
  markDoneText: {
    color:      Colors.white,
    fontSize:   Typography.body,
    fontWeight: Typography.weightBold,
  },
  markDoneTextSaving: {
    color: Colors.disabled,
  },
});
