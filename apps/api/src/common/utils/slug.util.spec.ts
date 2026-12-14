import * as assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calculateReadingTime,
  extractQrToken,
  formatQrPayload,
  generateQrToken,
  slugifyTr,
} from "./slug.util";

describe("slug.util", () => {
  it("normalizes Turkish characters into kebab-case slugs", () => {
    assert.equal(
      slugifyTr("Van YYÜ Yapay Zeka & Öğrenci Zirvesi!"),
      "van-yyu-yapay-zeka-ogrenci-zirvesi",
    );
  });

  it("calculates reading time with minimum 1 minute", () => {
    assert.equal(calculateReadingTime("kısa yazı"), 1);
    assert.equal(calculateReadingTime("kelime ".repeat(401)), 3);
  });

  it("generates unique 48-char hex QR tokens and extracts payload", () => {
    const tokenA = generateQrToken();
    const tokenB = generateQrToken();
    assert.equal(tokenA.length, 48);
    assert.notEqual(tokenA, tokenB);

    const payload = formatQrPayload("evt-123", tokenA);
    assert.equal(payload, `YYU-EVT:evt-123:${tokenA}`);
    assert.equal(extractQrToken(payload), tokenA);
    assert.equal(extractQrToken(tokenA), tokenA);
  });
});
