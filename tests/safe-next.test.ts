import { describe, expect, it } from "vitest";
import { safeNext } from "@/lib/safe-next";

describe("return path after signing in", () => {
  it("keeps paths on this site, with their query", () => {
    expect(safeNext("/lab/activate/OR48291037")).toBe("/lab/activate/OR48291037");
    expect(safeNext("/lab/activate?mode=scan")).toBe("/lab/activate?mode=scan");
  });

  it("refuses anything a browser would open on another site", () => {
    for (const bad of [undefined, "", "lab", "https://evil.com", "//evil.com", "/\\evil.com", "/\t/evil.com", "/.//evil.com", "javascript:alert(1)"]) {
      expect(safeNext(bad), String(bad)).toBeNull();
    }
  });
});
