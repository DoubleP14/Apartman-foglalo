import { describe, expect, it } from "vitest";
import { formatRange } from "./dates";

describe("formatRange", () => {
  it("egy hónapon belül csak a napot ismétli", () => {
    expect(formatRange("2026-12-08", "2026-12-12")).toBe(
      "2026. december 8–12.",
    );
  });
  it("egy éven belül nem ismétli az évet", () => {
    expect(formatRange("2026-11-28", "2026-12-03")).toBe(
      "2026. november 28. – december 3.",
    );
  });
  it("évfordulónál mindkét évet kiírja", () => {
    expect(formatRange("2026-12-30", "2027-01-02")).toBe(
      "2026. december 30. – 2027. január 2.",
    );
  });
});
