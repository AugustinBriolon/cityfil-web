import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { AnswerList } from "./answer-list";

const items = [
  { question: "Who sees me?", answer: "Nobody, until you choose a public profile." },
  { question: "Nobody I know is on Cityfil.", answer: "One invite link makes a friend your rival." },
];

describe("AnswerList", () => {
  it("starts closed, with every answer in the page but out of reach", () => {
    render(<AnswerList items={items} />);

    for (const button of screen.getAllByRole("button")) expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText(items[0]!.answer).parentElement).toHaveAttribute("inert");
  });

  it("opens the answer that was asked, and closes it again", async () => {
    render(<AnswerList items={items} />);
    const question = screen.getByRole("button", { name: "Who sees me?" });

    await userEvent.click(question);
    expect(question).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "Who sees me?" })).toHaveTextContent(items[0]!.answer);
    expect(screen.getByText(items[0]!.answer).parentElement).not.toHaveAttribute("inert");

    await userEvent.click(question);
    expect(question).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps each answer open on its own", async () => {
    render(<AnswerList items={items} />);
    await userEvent.click(screen.getByRole("button", { name: "Who sees me?" }));
    await userEvent.click(screen.getByRole("button", { name: "Nobody I know is on Cityfil." }));

    for (const button of screen.getAllByRole("button")) expect(button).toHaveAttribute("aria-expanded", "true");
  });

  it("opens from the keyboard", async () => {
    render(<AnswerList items={items} />);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Who sees me?" })).toHaveAttribute("aria-expanded", "true");
  });
});
