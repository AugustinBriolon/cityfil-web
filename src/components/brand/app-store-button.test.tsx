import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { IOS_APP_STORE_URL } from "@/lib/ios-app-store";

import { AppStoreButton } from "./app-store-button";

describe("AppStoreButton", () => {
  it("links to Cityfil on the App Store under Apple's wording", () => {
    render(<AppStoreButton />);
    expect(screen.getByRole("link", { name: "Download on the App Store" })).toHaveAttribute("href", IOS_APP_STORE_URL);
  });

  it("is as wide and as tall as the Strava connect button it sits under", () => {
    render(<AppStoreButton />);
    expect(screen.getByRole("link")).toHaveClass("h-12", "w-[237px]");
  });
});
