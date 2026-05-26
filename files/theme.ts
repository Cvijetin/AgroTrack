/**
 * AgroMaintain Design System
 *
 * Designed for maximum accessibility:
 *   - WCAG AAA contrast (7:1 minimum)
 *   - Large touch targets (56px minimum height)
 *   - Bold, heavy typography for outdoor sunlight readability
 *   - Simple, high-contrast palette
 */

export const Colors = {
  /** Primary backgrounds */
  white: '#FFFFFF',
  /** Primary brand / action color */
  deepGreen: '#1A5235',
  deepGreenDark: '#133D28',   // pressed state
  deepGreenLight: '#256B45',  // subtle variant
  /** All body / label text */
  black: '#000000',
  /** Destructive / overdue alerts */
  alertRed: '#B91C1C',
  alertRedLight: '#FEE2E2',
  /** Success confirmation */
  successGreen: '#15803D',
  successGreenLight: '#DCFCE7',
  /** Card / section backgrounds */
  offWhite: '#F5F5F5',
  border: '#D4D4D4',
  /** Disabled state */
  disabled: '#737373',
  disabledBg: '#E5E5E5',
};

export const Typography = {
  /** Minimum body size — 18sp */
  body: 18,
  /** Prominent body — 20sp */
  bodyLarge: 20,
  /** Sub-headings — 22sp */
  subheading: 22,
  /** Section headings — 26sp */
  heading: 26,
  /** Screen titles — 30sp */
  title: 30,
  /** Hero / brand text — 36sp */
  hero: 36,

  weightRegular: '400' as const,
  weightSemiBold: '600' as const,
  weightBold: '700' as const,
  weightExtraBold: '800' as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

/** Minimum 56px — accommodates calloused / gloved hands */
export const TouchTarget = {
  minHeight: 56,
  minHeightLarge: 68,
  borderRadius: 12,
  borderRadiusLarge: 16,
};
