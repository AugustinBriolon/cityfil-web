import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import fixture from "@tests/fixtures/saved-route.json";

import { newSavedRouteSchema } from "@/lib/routes/saved-route";

import { PlanControls, type PlanControlsProps } from "./plan-controls";

const montreuil = {
  areaId: 108310,
  name: "Montreuil",
  status: "ready" as const,
  coveredMeters: 34_000,
  strictCoveredMeters: 30_000,
  totalMeters: 100_000,
  bounds: null,
};
const draft = newSavedRouteSchema.parse(fixture);

function renderControls(overrides: Partial<PlanControlsProps> = {}) {
  const props: PlanControlsProps = {
    cities: [montreuil, { ...montreuil, areaId: 2, name: "Bagnolet", status: "pending" }],
    areaId: montreuil.areaId,
    nearAreaId: null,
    distanceKm: 8,
    loop: true,
    hasStart: false,
    draft: null,
    busy: null,
    message: null,
    saved: false,
    onCityChange: vi.fn(),
    onDistanceChange: vi.fn(),
    onLoopChange: vi.fn(),
    onClearStart: vi.fn(),
    onGenerate: vi.fn(),
    onSave: vi.fn(),
    ...overrides,
  };
  render(<PlanControls {...props} />);
  return props;
}

describe("PlanControls", () => {
  it("shows the city's share and offers to generate a route", async () => {
    const props = renderControls();

    expect(screen.getByText(/^34(\.0)?%$/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Generate a route" }));
    expect(props.onGenerate).toHaveBeenCalledOnce();
  });

  it("cannot pick a city whose streets are still importing", async () => {
    renderControls();
    await userEvent.click(screen.getByRole("combobox", { name: "City" }));
    expect(await screen.findByRole("option", { name: /Bagnolet/ })).toHaveAttribute("aria-disabled", "true");
  });

  it("picks another city from the list", async () => {
    const props = renderControls({
      cities: [montreuil, { ...montreuil, areaId: 3, name: "Vincennes" }],
      nearAreaId: 3,
    });
    await userEvent.click(screen.getByRole("combobox", { name: "City" }));
    const vincennes = await screen.findByRole("option", { name: /Vincennes/ });
    expect(vincennes).toHaveTextContent("Near you");
    await userEvent.click(vincennes);
    expect(props.onCityChange).toHaveBeenCalledWith(3);
  });

  it("switches to a one-way run", async () => {
    const props = renderControls();
    await userEvent.click(screen.getByRole("radio", { name: "One way" }));
    expect(props.onLoopChange).toHaveBeenCalledWith(false);
  });

  it("shows a ready route with its length, time and gain, and saves it", async () => {
    const props = renderControls({ draft });

    expect(screen.getByText("2.1")).toBeInTheDocument();
    expect(screen.getByText("13 min · +1.2% of the city")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Save for my phone" }));
    expect(props.onSave).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: "Another route" }));
    expect(props.onGenerate).toHaveBeenCalledOnce();
  });

  it("says a route is saved and cannot save it twice", () => {
    renderControls({ draft, saved: true });
    expect(screen.getByRole("button", { name: "Saved to your profile" })).toBeDisabled();
  });

  it("waits while a route is being planned", () => {
    renderControls({ busy: "planning" });
    expect(screen.getByRole("button", { name: "Choosing streets" })).toBeDisabled();
  });

  it("lets the runner remove the start they chose", async () => {
    const props = renderControls({ hasStart: true });
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(props.onClearStart).toHaveBeenCalledOnce();
  });

  it("says why a route could not be planned", () => {
    renderControls({ message: "That start is too far from the city. Click closer to its streets." });
    expect(screen.getByRole("status")).toHaveTextContent("too far from the city");
  });
});
