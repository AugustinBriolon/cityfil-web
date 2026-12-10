import type { Metadata } from "next";

import { AdminConsole } from "@/components/admin/admin-console";
import { launchMetrics } from "@/lib/account/launch-metrics";
import { describeCheatSignals } from "@/lib/conquest/cheat-signals";
import { getServices } from "@/server/services";
import { requireAdmin } from "@/server/session";

import {
  adminDeleteAccount,
  adminReviewStreetReport,
  adminRevokeSessions,
  adminSetRankingStatus,
  adminSetVisibility,
  adminSignOut,
  adminSyncRuns,
} from "./actions";

export const metadata: Metadata = {
  title: "Admin · Cityfil",
  robots: { index: false, follow: false },
};

export default async function AdminRoute() {
  await requireAdmin();
  const { accountSummaries, runnerSignals, streetReports } = getServices();
  const [accounts, signalCounts, cohort, pendingStreetReports] = await Promise.all([
    accountSummaries.list(),
    runnerSignals.list(),
    accountSummaries.launchCohort(),
    streetReports.listPending(),
  ]);

  return (
    <AdminConsole
      accounts={accounts}
      signalsByAccount={Object.fromEntries(signalCounts.map((counts) => [counts.userId, describeCheatSignals(counts)]))}
      launchMetrics={launchMetrics(cohort)}
      streetReports={pendingStreetReports}
      reviewStreetReportAction={adminReviewStreetReport}
      setVisibilityAction={adminSetVisibility}
      setRankingStatusAction={adminSetRankingStatus}
      revokeSessionsAction={adminRevokeSessions}
      syncAction={adminSyncRuns}
      deleteAction={adminDeleteAccount}
      signOutAction={adminSignOut}
    />
  );
}
