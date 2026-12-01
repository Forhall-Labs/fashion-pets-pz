import { describe, expect, it } from "vitest";

import { frequencyLabel, sameFrequency } from "./grooming-frequency";

describe("frequencyLabel", () => {
  it("reads naturally in singular and plural", () => {
    expect(frequencyLabel({ every: 1, unit: "month" })).toBe("Cada mes");
    expect(frequencyLabel({ every: 3, unit: "month" })).toBe("Cada 3 meses");
    expect(frequencyLabel({ every: 6, unit: "week" })).toBe("Cada 6 semanas");
    expect(frequencyLabel({ every: 15, unit: "day" })).toBe("Cada 15 días");
    expect(frequencyLabel({ every: 1, unit: "week" })).toBe("Cada semana");
  });
});

describe("sameFrequency", () => {
  it("compares number and unit, and treats two nulls as equal", () => {
    expect(sameFrequency({ every: 2, unit: "month" }, { every: 2, unit: "month" })).toBe(true);
    expect(sameFrequency({ every: 2, unit: "month" }, { every: 2, unit: "week" })).toBe(false);
    expect(sameFrequency(null, { every: 1, unit: "month" })).toBe(false);
    expect(sameFrequency(null, null)).toBe(true);
  });
});
