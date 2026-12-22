"use strict";
// Freelance Payday, Plain — arithmetic only, on numbers the user enters.
// No network, no storage, no upload. Money is handled in integer cents.

function toCents(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

function compute(input) {
  const months = [input.m1, input.m2, input.m3].map(toCents);
  const mustPay = toCents(input.mustPay);
  const cushionPct = Number(input.cushionPct);
  const bufferMonths = Number(input.bufferMonths);
  if (months.some((m) => m === null) || mustPay === null) {
    return { ok: false, error: "Enter all three months of income and your must-pay bills as numbers of 0 or more." };
  }
  if (!Number.isFinite(cushionPct) || cushionPct < 0 || cushionPct > 50) {
    return { ok: false, error: "Cushion must be between 0 and 50 percent." };
  }
  if (!Number.isFinite(bufferMonths) || bufferMonths < 0 || bufferMonths > 12) {
    return { ok: false, error: "Buffer target must be between 0 and 12 months." };
  }
  const lowest = Math.min(months[0], months[1], months[2]);
  const total = months[0] + months[1] + months[2];
  const average = Math.round(total / 3);
  const floor = Math.round(lowest * (1 - cushionPct / 100));
  const gap = floor - mustPay; // cents: floor minus must-pay bills
  const bufferTarget = mustPay * bufferMonths;
  let verdict;
  if (mustPay === 0) verdict = "NO MUST-PAYS ENTERED";
  else if (gap < 0) verdict = "FLOOR DOES NOT COVER MUST-PAYS";
  else if (gap < Math.round(mustPay * 0.1)) verdict = "COVERED, THIN";
  else verdict = "COVERED";
  return {
    ok: true,
    lowestCents: lowest,
    averageCents: average,
    floorCents: floor,
    mustPayCents: mustPay,
    gapCents: gap,
    bufferTargetCents: bufferTarget,
    verdict,
  };
}

function fmt(cents) {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return sign + "$" + Math.floor(abs / 100).toLocaleString("en-US") + "." + String(abs % 100).padStart(2, "0");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { compute, fmt, toCents };
}
