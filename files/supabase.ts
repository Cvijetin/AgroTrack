/**
 * lib/supabase.ts
 *
 * Initializes the Supabase client with:
 *  - environment-variable credentials (EXPO_PUBLIC_*)
 *  - expo-secure-store as the session storage adapter
 *    so JWT tokens are kept in the device's secure enclave,
 *    never in plain AsyncStorage.
 */

import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

// ─── Secure storage adapter ────────────────────────────────────────────────
const ExpoSecureStoreAdapter = {
  getItem: (key: string): Promise<string | null> =>
    SecureStore.getItemAsync(key),

  setItem: (key: string, value: string): Promise<void> =>
    SecureStore.setItemAsync(key, value),

  removeItem: (key: string): Promise<void> =>
    SecureStore.deleteItemAsync(key),
};

// ─── Credentials from .env ─────────────────────────────────────────────────
const supabaseUrl  = process.env.EXPO_PUBLIC_SUPABASE_URL  ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[Supabase] EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY ' +
    'is missing. Copy .env.example to .env and fill in your project details.',
  );
}

// ─── Client ────────────────────────────────────────────────────────────────
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage:          ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession:   true,
    detectSessionInUrl: false,
  },
});
