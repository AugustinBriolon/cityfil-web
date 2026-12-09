import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { PendingStreetReport } from "@/lib/streets/street-report";

import { COMMENT_FOLD_CHARACTERS, StreetReportsPanel } from "./street-reports-panel";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const report: PendingStreetReport = {
  id: "11111111-0000-4000-8000-000000000000",
  cityName: "Colombes",
  streetName: "Rue des Lilas",
  comment: "Closed gate",
  reporterId: "user-ada",
  reporterName: "Ada",
  osmWayId: 27949953,
  createdAt: new Date("2026-12-01T10:00:00Z"),
  lat: 48.92,
  lng: 2.25,
};

function renderPanel(reports: PendingStreetReport[], onOpenReporter = vi.fn()) {
  const reviewAction = vi.fn().mockResolvedValue({ status: "success", message: "ok" });
  render(<StreetReportsPanel reports={reports} reviewAction={reviewAction} onOpenReporter={onOpenReporter} />);
  return reviewAction;
}

describe("StreetReportsPanel", () => {
  it("counts the pending reports in its title and says when there is none", () => {
    renderPanel([]);
    expect(screen.getByRole("heading", { name: "Street reports (0)" })).toBeInTheDocument();
    expect(screen.getByText("No report waiting.")).toBeInTheDocument();
  });

  it("links the street to its OSM way and the satellite view to the tapped point, coordinates only", () => {
    renderPanel([report, { ...report, id: "22222222-0000-4000-8000-000000000000", streetName: null, comment: null }]);

    expect(screen.getByRole("heading", { name: "Street reports (2)" })).toBeInTheDocument();
    const [first, second] = screen.getAllByRole("listitem");
    expect(first).toHaveTextContent("Rue des Lilas· Colombes");
    expect(first).toHaveTextContent("Closed gate");
    expect(second).toHaveTextContent("Unnamed street· Colombes");
    expect(within(first!).getByRole("link", { name: "Rue des Lilas" })).toHaveAttribute(
      "href",
      "https://www.openstreetmap.org/way/27949953",
    );
    expect(within(first!).getByRole("link", { name: "Satellite" })).toHaveAttribute(
      "href",
      "https://www.google.com/maps/@?api=1&map_action=map&center=48.92,2.25&zoom=20&basemap=satellite",
    );
  });

  it("opens the reporter's account from their name", async () => {
    const onOpenReporter = vi.fn();
    renderPanel([report], onOpenReporter);
    await userEvent.click(screen.getByRole("button", { name: "Ada" }));
    expect(onOpenReporter).toHaveBeenCalledWith("user-ada");
  });

  it("folds a long comment to two lines and unfolds it on demand", async () => {
    renderPanel([
      { ...report, comment: "x".repeat(COMMENT_FOLD_CHARACTERS + 1) },
      { ...report, id: "short" },
    ]);
    const toggle = screen.getByRole("button", { name: "Show more" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    expect(screen.getByRole("button", { name: "Show less" })).toHaveAttribute("aria-expanded", "true");
    // A short comment has nothing to fold.
    expect(screen.getAllByRole("button", { name: /Show/ })).toHaveLength(1);
  });

  it("approves or rejects a report", async () => {
    const reviewAction = renderPanel([report]);

    await userEvent.click(screen.getByRole("button", { name: "Approve" }));
    await waitFor(() => expect(reviewAction).toHaveBeenCalledWith(report.id, "approved"));
    await userEvent.click(screen.getByRole("button", { name: "Reject" }));
    await waitFor(() => expect(reviewAction).toHaveBeenCalledWith(report.id, "rejected"));
  });
});
