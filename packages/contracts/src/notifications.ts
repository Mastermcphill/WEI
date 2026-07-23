// Mirrors prisma schema `NotificationType` (apps/api/prisma/schema.prisma). The nine mechanics
// enumerated in Volume 1.1 §16 — Volume 4 §7 requires every notification type to trace back to
// this exact list ("no notification type is added without a corresponding entry... and a pass
// through the seven filters") and to be individually toggleable with defaults skewed toward
// fewer, not more.

export const NOTIFICATION_TYPES = [
  'case_update_posted',
  'daily_impact_snapshot',
  'giving_streak',
  'today_priority_case',
  'leaderboard_movement',
  'milestone_celebration',
  'circle_activity',
  'weekly_recap',
  'category_new_case_alert',
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

// Per Volume 4 §7's "sane defaults skewed toward fewer, not more": only the mechanics a user has
// directly opted into by their own action (backing a case, appearing on an opted-in leaderboard)
// default on. Broad/ambient mechanics (daily snapshot, today's priority case, category alerts)
// default OFF — a user turns them on, they don't have to turn them off.
export const NOTIFICATION_DEFAULT_ENABLED: Record<NotificationType, boolean> = {
  case_update_posted: true, // you backed this case — you asked to hear about it
  giving_streak: true, // about the user's own behavior, not ambient
  milestone_celebration: true, // tied to cases the user actually supported
  leaderboard_movement: true, // only fires for users already opted into Public Champion visibility
  circle_activity: true, // opt-in group by construction (Volume 1.1 §10) — Circle membership is itself the opt-in
  daily_impact_snapshot: false,
  today_priority_case: false,
  weekly_recap: false,
  category_new_case_alert: false,
};

export const NOTIFICATION_LABELS: Record<NotificationType, string> = {
  case_update_posted: 'Updates on cases I supported',
  daily_impact_snapshot: 'Daily impact snapshot',
  giving_streak: 'Giving streak reminders',
  today_priority_case: "Today's priority case",
  leaderboard_movement: 'Leaderboard movement',
  milestone_celebration: 'Milestone celebrations',
  circle_activity: 'Circle activity',
  weekly_recap: 'Weekly personal impact recap',
  category_new_case_alert: 'New cases in my categories',
};
