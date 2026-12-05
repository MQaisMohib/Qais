import test from "node:test";
import assert from "node:assert/strict";

function formatPKR(amount) {
  return `Rs. ${Math.round(amount).toLocaleString("en-PK")}`;
}

function toUrduDigits(input) {
  const map = {
    "0": "۰",
    "1": "۱",
    "2": "۲",
    "3": "۳",
    "4": "۴",
    "5": "۵",
    "6": "۶",
    "7": "۷",
    "8": "۸",
    "9": "۹",
  };
  return String(input).replace(/[0-9]/g, (d) => map[d] ?? d);
}

function calculateCommission(pricePkr, commissionPercent) {
  const commission = Math.round((pricePkr * commissionPercent) / 100);
  return { commission, poetEarning: pricePkr - commission };
}

function sanitizeText(input) {
  return input.replace(/<[^>]*>/g, "").replace(/\0/g, "").trim();
}

test("formatPKR formats currency as Rs. 1,200", () => {
  assert.equal(formatPKR(1200), "Rs. 1,200");
  assert.equal(formatPKR(850), "Rs. 850");
});

test("toUrduDigits converts ASCII digits to Urdu numerals", () => {
  assert.equal(toUrduDigits(1200), "۱۲۰۰");
  assert.equal(toUrduDigits("2026"), "۲۰۲۶");
});

test("calculateCommission computes 10% platform commission accurately", () => {
  const res = calculateCommission(1200, 10);
  assert.equal(res.commission, 120);
  assert.equal(res.poetEarning, 1080);
});

test("sanitizeText strips HTML and script tags from poetry input", () => {
  const dirty = '<script>alert("xss")</script>دلِ ناداں تجھے ہوا کیا ہے';
  assert.equal(sanitizeText(dirty), 'alert("xss")دلِ ناداں تجھے ہوا کیا ہے');
});
