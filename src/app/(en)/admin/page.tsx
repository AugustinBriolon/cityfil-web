import type { Metadata } from "next";

import { AdminConsole } from "@/components/admin/admin-console";
import { launchMetrics } from "@/lib/account/launch-metrics";
import { getServices } from "@/server/services";
import { requireAdmin } from "@/server/session";

import { adminDeleteAccount, adminSetVisibility, adminSignOut, adminSyncRuns } from "./actions";

export const metadata: Metadata = {
  title: "Admin · Cityfil",
  robots: { index: false, follow: false },
};

export default async function AdminRoute() {
  await requireAdmin();
  const { accountSummaries } = getServices();
  const [accounts, cohort] = await Promise.all([accountSummaries.list(), accountSummaries.launchCohort()]);

  return (
    <AdminConsole
      accounts={accounts}
      launchMetrics={launchMetrics(cohort)}
      setVisibilityAction={adminSetVisibility}
      syncAction={adminSyncRuns}
      deleteAction={adminDeleteAccount}
      signOutAction={adminSignOut}
    />
  );
}
