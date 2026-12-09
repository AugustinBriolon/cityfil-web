import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { PendingStreetReport } from "@/lib/streets/street-report";

import { StreetReportsPanel } from "./street-reports-panel";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const report: PendingStreetReport = {
  id: "11111111-0000-4000-8000-000000000000",
  cityName: "Colombes",
  streetName: "Rue des Lilas",
  comment: "Closed gate",
  reporterName: "Ada",
  createdAt: new Date("2026-12-01T10:00:00Z"),
  lat: 48.92,
  lng: 2.25,
};

function renderPanel(reports: PendingStreetReport[]) {
  const reviewAction = vi.fn().mockResolvedValue({ status: "success", message: "ok" });
  render(<StreetReportsPanel reports={reports} reviewAction={reviewAction} />);
  return reviewAction;
}

describe("StreetReportsPanel", () => {
  it("counts the pending reports in its title and says when there is none", () => {
    renderPanel([]);
    expect(screen.getByRole("heading", { name: "Street reports (0)" })).toBeInTheDocument();
    expect(screen.getByText("No report waiting.")).toBeInTheDocument();
  });

  it("shows each report with a link to the tapped point that carries coordinates only", () => {
    renderPanel([report, { ...report, id: "22222222-0000-4000-8000-000000000000", streetName: null, comment: null }]);

    expect(screen.getByRole("heading", { name: "Street reports (2)" })).toBeInTheDocument();
    const [first, second] = screen.getAllByRole("listitem");
    expect(first).toHaveTextContent("Rue des Lilas · Colombes");
    expect(first).toHaveTextContent("Closed gate");
    expect(first).toHaveTextContent("Ada");
    expect(second).toHaveTextContent("Unnamed street · Colombes");
    expect(within(first!).getByRole("link", { name: /OpenStreetMap/ })).toHaveAttribute(
      "href",
      "https://www.openstreetmap.org/?mlat=48.92&mlon=2.25#map=19/48.92/2.25",
    );
  });

  it("approves or rejects a report", async () => {
    const reviewAction = renderPanel([report]);

    await userEvent.click(screen.getByRole("button", { name: "Approve" }));
    await waitFor(() => expect(reviewAction).toHaveBeenCalledWith(report.id, "approved"));
    await userEvent.click(screen.getByRole("button", { name: "Reject" }));
    await waitFor(() => expect(reviewAction).toHaveBeenCalledWith(report.id, "rejected"));
  });
});
