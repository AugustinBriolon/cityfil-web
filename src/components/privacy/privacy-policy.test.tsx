import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PrivacyPolicy } from "./privacy-policy";

describe("PrivacyPolicy", () => {
  it("states the GDPR information a runner is owed", () => {
    render(<PrivacyPolicy />);

    for (const title of ["Why we may use it", "How long we keep it", "Deleting your data", "Your rights"]) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "cnil.fr/fr/plaintes" })).toHaveAttribute(
      "href",
      "https://www.cnil.fr/fr/plaintes",
    );
    expect(screen.getByText(/seven-day history/)).toBeInTheDocument();
    expect(screen.getByText(/If Strava cannot be reached, your tokens are erased anyway/)).toBeInTheDocument();
  });
});
