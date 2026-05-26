/**
 * lib/api.ts
 *
 * All database interactions go through this module.
 * Keeps screens clean and makes mocking/testing straightforward.
 */

import { supabase } from './supabase';
import { todayISO } from './dateUtils';
import { Machinery, MaintenanceLog, DEFAULT_PARTS } from '../types';

// ─── MACHINERY ─────────────────────────────────────────────────────────────

/** Fetch all machines belonging to the current user */
export async function fetchMachinery(): Promise<Machinery[]> {
  const { data, error } = await supabase
    .from('machinery')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

/**
 * Insert a new machine and seed it with DEFAULT_PARTS maintenance logs.
 * Both inserts happen inside a single logical flow; if parts seeding fails
 * the machine row still exists (user can re-add parts later).
 */
export async function addMachinery(name: string): Promise<Machinery> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('machinery')
    .insert({ name: name.trim(), user_id: user.id })
    .select()
    .single();

  if (error) throw new Error(error.message);

  // Seed default maintenance parts
  const seedRows = DEFAULT_PARTS.map((p) => ({
    machinery_id:      data.id,
    part_name:         p.part_name,
    last_service_date: todayISO(),
    interval_months:   p.interval_months,
  }));

  await supabase.from('maintenance_logs').insert(seedRows);

  return data;
}

/** Delete a machine (cascade deletes its maintenance_logs) */
export async function deleteMachinery(machineryId: string): Promise<void> {
  const { error } = await supabase
    .from('machinery')
    .delete()
    .eq('id', machineryId);

  if (error) throw new Error(error.message);
}

// ─── MAINTENANCE LOGS ──────────────────────────────────────────────────────

/** Fetch all maintenance logs for a single machine */
export async function fetchMaintenanceLogs(machineryId: string): Promise<MaintenanceLog[]> {
  const { data, error } = await supabase
    .from('maintenance_logs')
    .select('*')
    .eq('machinery_id', machineryId)
    .order('part_name', { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Mark a maintenance task as done today */
export async function markDoneToday(logId: string): Promise<MaintenanceLog> {
  const today = todayISO();
  const { data, error } = await supabase
    .from('maintenance_logs')
    .update({
      last_service_date: today,
      updated_at:        new Date().toISOString(),
    })
    .eq('id', logId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

/** Add a custom maintenance part to an existing machine */
export async function addMaintenancePart(
  machineryId: string,
  partName: string,
  intervalMonths: number,
): Promise<MaintenanceLog> {
  const { data, error } = await supabase
    .from('maintenance_logs')
    .insert({
      machinery_id:      machineryId,
      part_name:         partName.trim(),
      last_service_date: todayISO(),
      interval_months:   intervalMonths,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}
