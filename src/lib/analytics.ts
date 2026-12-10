import { analyticsEnabled } from "@/lib/consent";

type AnalyticsFlag = { loaded: boolean; provider: "none" };

/**
 * The only place non-essential analytics may start.
 * No third-party script is configured. This returns without loading anything
 * until a stored consent choice has analytics turned on.
 */
export function bootAnalytics(): AnalyticsFlag | null {
  if (typeof window === "undefined") return null;
  if (!analyticsEnabled()) return null;
  const host = window as Window & { __dttAnalytics?: AnalyticsFlag };
  if (host.__dttAnalytics?.loaded) return host.__dttAnalytics;
  host.__dttAnalytics = { loaded: true, provider: "none" };
  return host.__dttAnalytics;
}
