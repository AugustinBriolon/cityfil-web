import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { IOS_APP_STORE_URL } from "@/lib/ios-app-store";

import { SignInCard } from "./sign-in-card";

function renderCard(notice?: React.ReactNode) {
  render(<SignInCard signInAction={async () => {}} privacy={<a href="/privacy">Privacy</a>} notice={notice} />);
}

describe("SignInCard", () => {
  it("opens on the brand and its promise, as the phone does", () => {
    renderCard();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Cityfil");
    expect(screen.getByText("Conquer your city, street by street.")).toBeInTheDocument();
  });

  it("explains the map's three colors", () => {
    renderCard();
    const legend = within(screen.getByRole("list", { name: "On your map" }));
    expect(legend.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Streets you've run",
      "Streets still to take",
      "A route through them, on iPhone",
    ]);
  });

  it("offers Strava first, then the app", () => {
    renderCard();
    expect(screen.getByRole("button", { name: "Connect with Strava" })).toBeEnabled();
    expect(screen.getByRole("link", { name: "Download on the App Store" })).toHaveAttribute("href", IOS_APP_STORE_URL);
  });

  it("shows a notice above the buttons, and where to read about privacy", () => {
    renderCard(<p role="alert">Strava refused the sign-in.</p>);
    expect(screen.getByRole("alert")).toHaveTextContent("Strava refused the sign-in.");
    expect(screen.getByRole("link", { name: "Privacy" })).toBeInTheDocument();
  });
});
