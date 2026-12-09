/**
 * What the app shows about importing: whether the Strava history is in, and whether runs are still being
 * matched. An account with no Strava link (the App Review demo account) has no history to wait for: reporting
 * it as incomplete kept the app polling and showing an import that never ends. `activityAccessMissing` tells the app
 * that nothing will import until the runner reconnects Strava with activity access, so it can ask instead of waiting.
 */
export function mobileSyncState(
  account: { lastSyncedAt: Date | null; activityAccessDeniedAt: Date | null } | null | undefined,
  user: { analysisNotifyPending: boolean },
  rematchPending: boolean,
): { historyComplete: boolean; analysisPending: boolean; activityAccessMissing: boolean } {
  return {
    historyComplete: account ? Boolean(account.lastSyncedAt) : true,
    activityAccessMissing: Boolean(account?.activityAccessDeniedAt),
    analysisPending: user.analysisNotifyPending || rematchPending,
  };
}

export type MobileSyncProgress = {
  /** Runs stored so far: Strava gives no total, so this only counts up. */
  runsImported: number;
  citiesReady: number;
  /** Cities waiting for their streets, the one shown as importing excluded. */
  citiesQueued: number;
  /** The city whose streets are coming in now, `progress` being the share of its cells done (0–1). */
  importingCity: { name: string; progress: number } | null;
};

/** Counts behind the app's import pill, built from the city list `/me` already returns. */
export function mobileSyncProgress(
  runsImported: number,
  cities: Array<{ name: string; status: "pending" | "matching" | "ready"; importProgress?: number | null }>,
): MobileSyncProgress {
  const waiting = cities.filter((city) => city.status !== "ready");
  // A city's cells exist from its first import hop on, so the most advanced one is the one importing now.
  let importingCity: MobileSyncProgress["importingCity"] = null;
  for (const { name, importProgress } of waiting) {
    if (importProgress != null && importProgress > (importingCity?.progress ?? -1)) {
      importingCity = { name, progress: importProgress };
    }
  }
  return {
    runsImported,
    citiesReady: cities.length - waiting.length,
    citiesQueued: waiting.length - (importingCity ? 1 : 0),
    importingCity,
  };
}
