import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "./contrast";
import { brass, cream, hintInk, ink, night, oak, paper, stamp, textPairs, windowGold } from "./tokens";

describe("contrast", () => {
  it("keeps desk text at WCAG AA", () => {
    for (const [foreground, background, label] of textPairs) {
      expect(contrastRatio(foreground, background), label).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps the token hex values in the stylesheet", () => {
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
    for (const color of [ink, paper, night, cream, oak, brass, stamp, windowGold, hintInk]) {
      expect(css).toContain(color);
    }
  });
});
