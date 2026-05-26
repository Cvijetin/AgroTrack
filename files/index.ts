/**
 * Data models for AgroMaintain
 *
 * Supabase tables:
 *
 * machinery
 *   id            uuid  primary key default uuid_generate_v4()
 *   user_id       uuid  not null references auth.users(id) on delete cascade
 *   name          text  not null
 *   created_at    timestamptz default now()
 *
 * maintenance_logs
 *   id                uuid  primary key default uuid_generate_v4()
 *   machinery_id      uuid  not null references machinery(id) on delete cascade
 *   part_name         text  not null
 *   last_service_date date  not null
 *   interval_months   int   not null default 6
 *   created_at        timestamptz default now()
 *   updated_at        timestamptz default now()
 */

export interface Machinery {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface MaintenanceLog {
  id: string;
  machinery_id: string;
  part_name: string;
  last_service_date: string;   // ISO date string: "YYYY-MM-DD"
  interval_months: number;
  created_at: string;
  updated_at: string;
}

/** Derived view model used in the UI */
export interface MaintenanceLogView extends MaintenanceLog {
  next_service_date: string;   // computed
  is_overdue: boolean;         // next_service_date < today
}

/** Default spare parts seeded when a machine is created */
export const DEFAULT_PARTS: Array<{ part_name: string; interval_months: number }> = [
  { part_name: 'Oil Change',          interval_months: 3  },
  { part_name: 'Air Filter',          interval_months: 6  },
  { part_name: 'Fuel Filter',         interval_months: 12 },
  { part_name: 'Tyre Inspection',     interval_months: 1  },
  { part_name: 'Belt & Chain Check',  interval_months: 6  },
  { part_name: 'Battery Check',       interval_months: 6  },
  { part_name: 'Coolant / Radiator',  interval_months: 12 },
  { part_name: 'Brake Inspection',    interval_months: 6  },
];
