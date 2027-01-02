import { describe, expect, it } from "vitest";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { qrPng } from "@/server/services/qr";

function decode(png: Buffer) {
  const img = PNG.sync.read(png);
  return { width: img.width, data: jsQR(new Uint8ClampedArray(img.data), img.width, img.height)?.data };
}

describe("QR PNG encoder", () => {
  it("produces scannable images that decode to the exact warranty URL", async () => {
    for (const [url, width] of [
      ["https://ceramill.com.vn/w/OR48291037", 600],
      ["http://localhost:3000/w/ORG26-K8M4P2X9", 220],
      ["https://warranty.example.com/w/ELZ26-TZMMZXDY", 1200],
    ] as const) {
      const r = decode(await qrPng(url, width));
      expect(r.data).toBe(url);
      expect(r.width).toBeLessThanOrEqual(width);
      // Whole pixels per module: up to one module-width smaller than requested.
      expect(r.width).toBeGreaterThan(width * 0.8);
    }
  });

  it("is fast enough for 10,000-code print packages", async () => {
    const t = Date.now();
    for (let i = 0; i < 500; i++) await qrPng(`https://ceramill.com.vn/w/OR${48291037 + i}`, 600);
    // The previous pure-JS encoder needed ~27 ms per image (13 s for 500).
    expect(Date.now() - t).toBeLessThan(5000);
  });
});
