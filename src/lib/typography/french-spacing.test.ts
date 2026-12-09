import { describe, expect, it } from "vitest";

import { frenchSpacing, typesetFrench } from "./french-spacing";

describe("frenchSpacing", () => {
  it("binds French punctuation to the word before it", () => {
    expect(frenchSpacing("Courir à Paris : 1 531 km ?")).toBe("Courir à Paris\u00a0: 1 531\u00a0km\u202f?");
    expect(frenchSpacing("36,5 % ; vraiment !")).toBe("36,5 % ; vraiment !");
  });

  it("keeps a number with its unit", () => {
    expect(frenchSpacing("Parcours de 10 km, 402 rues, 1 sortie.")).toBe(
      "Parcours de 10\u00a0km, 402\u00a0rues, 1\u00a0sortie.",
    );
    expect(frenchSpacing("10 kilomètres")).toBe("10 kilomètres");
  });

  it("leaves addresses, times and already bound signs alone", () => {
    expect(frenchSpacing("https://cityfil.run, 7:30")).toBe("https://cityfil.run, 7:30");
    expect(frenchSpacing("Paris :")).toBe("Paris :");
  });

  it("typesets every string of a copy object, functions untouched", () => {
    const byline = () => "x";
    const copy = typesetFrench({ title: "A : B", list: [{ label: "C ?" }], byline, count: 3 });
    expect(copy).toEqual({ title: "A : B", list: [{ label: "C ?" }], byline, count: 3 });
  });
});
