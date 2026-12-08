import { render, screen } from "@testing-library/react";
import Link from "next/link";
import { describe, expect, it } from "vitest";

import { IOS_APP_STORE_URL } from "@/lib/ios-app-store";

import { SignInCard } from "./sign-in-card";

function renderCard(notice?: React.ReactNode) {
  render(<SignInCard signInAction={async () => {}} privacy={<Link href="/privacy">Privacy</Link>} notice={notice} />);
}

describe("SignInCard", () => {
  it("opens on the brand and its promise, as the phone does", () => {
    renderCard();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Cityfil");
    expect(screen.getByText("Conquer your city, street by street.")).toBeInTheDocument();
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
