import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calculateShipping,
  createOrderNumber,
  discountPercent,
  isValidIndianMobile,
  normalizePhone,
  parseShopQuery,
  savingsAmount,
  slugify,
  staticSlugParams,
  variantSku,
} from "./commerce";

describe("commerce", () => {
  it("slugs product names", () => {
    assert.equal(slugify("Oversized Cotton Shirt"), "oversized-cotton-shirt");
    assert.equal(slugify("  Silk & Slip "), "silk-and-slip");
  });

  it("normalizes Indian mobile numbers", () => {
    assert.equal(normalizePhone("+91 98765 43210"), "9876543210");
    assert.equal(normalizePhone("09876543210"), "9876543210");
    assert.equal(isValidIndianMobile("9876543210"), true);
    assert.equal(isValidIndianMobile("12345"), false);
  });

  it("calculates discounts and shipping", () => {
    assert.equal(discountPercent(2499, 3299), 24);
    assert.equal(discountPercent(2499, 2499), null);
    assert.equal(calculateShipping(2000, 99, 1999), 0);
    assert.equal(calculateShipping(1500, 99, 1999), 99);
    assert.equal(calculateShipping(0, 99, 1999), 0);
    assert.equal(savingsAmount(2499, 3299, 2), 1600);
  });

  it("parses shop filters", () => {
    const query = parseShopQuery({
      q: " linen ",
      department: "men",
      size: "S,M",
      color: "Ivory",
      sort: "price-desc",
      page: "2",
      min: "500",
      max: "4000",
    });
    assert.deepEqual(query, {
      q: "linen",
      category: "",
      department: "men",
      min: 500,
      max: 4000,
      sizes: ["S", "M"],
      colors: ["Ivory"],
      sort: "price-desc",
      page: 2,
    });
  });

  it("keeps static params non-empty for an empty catalogue", () => {
    assert.deepEqual(staticSlugParams([]), [{ slug: "_" }]);
    assert.deepEqual(staticSlugParams([{ slug: "mens-shirts" }]), [{ slug: "mens-shirts" }]);
  });

  it("builds order numbers and variant skus", () => {
    assert.equal(createOrderNumber(new Date("2026-12-16T00:00:00Z"), "ab12cd"), "AUR-20261216-AB12CD");
    assert.equal(variantSku("AUR-OCS", "M", "Ivory"), "AUR-OCS-M-IVORY");
  });
});
