# AgroMaintain

**A high-accessibility React Native (Expo) app for agricultural machinery maintenance tracking.**

---

## Features

- 🔐 **Supabase Auth** — email / password login & sign-up, JWT stored in device secure enclave
- 🚜 **Machinery Manager** — add machines, auto-seeded with 8 default maintenance parts
- 🔧 **Maintenance Tracking** — Last Done date + calculated Next Service Due date per part
- ✅ **One-Tap "Mark Done Today"** — instantly resets the service cycle
- ♿ **WCAG AAA Accessibility** — 7:1+ contrast, 56px+ touch targets, 18sp+ text, explicit status labels

---

## Accessibility Design Decisions

| Requirement | Implementation |
|---|---|
| Min contrast 7:1 | Deep Green `#1A5235` on White `#FFFFFF` = **8.9:1** |
| Min body font 18sp | Body = 18sp, subheadings = 22sp, titles = 30sp |
| Min touch target 56px | All buttons / inputs / card headers ≥ 56px height |
| No hidden menus | Single linear screen, all actions visible |
| Explicit state labels | "Logging you in, please wait…" on every async action |
| Screen reader support | `accessibilityRole`, `accessibilityLabel`, `accessibilityHint`, `accessibilityState` on every interactive element |
| Live region feedback | `accessibilityLiveRegion="polite"` on status banners |

---

## Project Structure

```
AgroMaintain/
├── app/
│   ├── _layout.tsx              # Root layout + auth gate
│   ├── index.tsx                # Redirect to login
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   └── login.tsx            # Login / Sign-up screen
│   └── (app)/
│       ├── _layout.tsx
│       └── dashboard.tsx        # Main machinery dashboard
├── components/
│   ├── MachineryCard.tsx         # Expandable machine card
│   ├── MaintenancePartRow.tsx    # Single part row with dates + Mark Done
│   └── ui/
│       ├── Button.tsx
│       ├── TextInput.tsx
│       └── StatusBanner.tsx
├── constants/
│   └── theme.ts                 # Colors, typography, spacing tokens
├── hooks/
│   └── useAuth.ts               # Supabase auth state hook
├── lib/
│   ├── api.ts                   # All database calls
│   ├── dateUtils.ts             # Date formatting / calculation helpers
│   └── supabase.ts              # Supabase client with SecureStore adapter
├── types/
│   └── index.ts                 # TypeScript types + default parts list
└── supabase/
    └── migrations/
        └── 0001_initial_schema.sql   # Run in Supabase SQL Editor
```

---

## Quick Start

### 1. Create Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor** and run the contents of `supabase/migrations/0001_initial_schema.sql`.
3. In **Project Settings → API**, copy:
   - **Project URL**
   - **anon/public key**

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Install dependencies

```bash
npm install
```

### 4. Run

```bash
npx expo start
```

Then scan the QR code with **Expo Go** (iOS/Android).

---

## Data Models

### `machinery`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | Auto-generated |
| `user_id` | uuid FK | References `auth.users` |
| `name` | text | e.g. "John Deere Tractor" |
| `created_at` | timestamptz | Auto-set |

### `maintenance_logs`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | Auto-generated |
| `machinery_id` | uuid FK | References `machinery` |
| `part_name` | text | e.g. "Oil Change" |
| `last_service_date` | date | ISO YYYY-MM-DD |
| `interval_months` | int | Months between services |
| `created_at` | timestamptz | Auto-set |
| `updated_at` | timestamptz | Auto-updated via trigger |

**Next service date is calculated client-side:** `last_service_date + interval_months`

---

## Security

- JWT tokens stored in iOS Keychain / Android Keystore via `expo-secure-store`
- Row Level Security (RLS) enforced at the database layer — users can only access their own data
- No secrets in code — all credentials via `EXPO_PUBLIC_*` env vars

---

## Adding Custom Parts

The `addMaintenancePart()` function in `lib/api.ts` is ready to use. Wire it into a modal or inline form on the dashboard to let users add custom parts beyond the 8 defaults.
