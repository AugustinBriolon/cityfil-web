import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Podium } from "./podium";

const runners = [
  { name: "Ada", share: "78%" },
  { name: "Bob", share: "61%" },
  { name: "You", share: "34%", isYou: true },
];

describe("Podium", () => {
  it("stands the runners second, first, third, each with their place and share", () => {
    render(<Podium city="Montreuil" standing="3rd of 340 runners" runners={runners} />);

    const steps = screen.getAllByRole("listitem");
    expect(steps.map((step) => step.getAttribute("value"))).toEqual(["2", "1", "3"]);
    expect(within(steps[1]!).getByText("Ada")).toBeInTheDocument();
    expect(within(steps[1]!).getByText("78%")).toBeInTheDocument();
    expect(within(steps[2]!).getByText("You")).toBeInTheDocument();
    expect(screen.getByText("3rd of 340 runners")).toBeInTheDocument();
  });

  it("gives the page's motion one step to raise per runner", () => {
    const { container } = render(<Podium city="Montreuil" standing="" runners={runners} />);
    expect(container.querySelectorAll("[data-pedestal]")).toHaveLength(3);
  });

  it("leaves a step out when the city has fewer than three runners", () => {
    render(<Podium city="Montreuil" standing="" runners={runners.slice(0, 2)} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});
