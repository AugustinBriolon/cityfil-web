import type { Metadata } from "next";

import { AdminConsole } from "@/components/admin/admin-console";
import { launchMetrics } from "@/lib/account/launch-metrics";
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
  const { accountSummaries, streetReports } = getServices();
  const [accounts, cohort, pendingStreetReports] = await Promise.all([
    accountSummaries.list(),
    accountSummaries.launchCohort(),
    streetReports.listPending(),
  ]);

  return (
    <AdminConsole
      accounts={accounts}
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
