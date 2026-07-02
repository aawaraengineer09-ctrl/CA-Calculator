/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CalculationHistoryItem {
  id: string;
  timestamp: string;
  category: string; // "Normal", "GST", "Reverse GST", "Simple Interest", "Compound Interest", "Discount", "Profit & Loss", "EMI", "Loan", "Income Tax", "TDS", "Depreciation", "Break-even"
  title: string;
  expression?: string; // e.g. "150 + 18%" or variables
  result: string;
  details?: Record<string, string | number>;
}

export interface FavoriteItem {
  id: string;
  name: string;
  category: string;
  timestamp: string;
  expression?: string;
  result: string;
  details?: Record<string, string | number>;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  soundEnabled: boolean;
  hapticEnabled: boolean;
  activeExamIndex: number; // For countdown
}

export interface ExamCountdown {
  name: string;
  date: string; // ISO date string
}

export const CA_EXAMS: ExamCountdown[] = [
  { name: 'CA Foundation (Upcoming)', date: '2026-12-14T14:00:00Z' },
  { name: 'CA Intermediate (Group I)', date: '2026-11-03T14:00:00Z' },
  { name: 'CA Intermediate (Group II)', date: '2026-11-09T14:00:00Z' },
  { name: 'CA Final (Group I)', date: '2026-11-01T14:00:00Z' },
  { name: 'CA Final (Group II)', date: '2026-11-07T14:00:00Z' },
];
