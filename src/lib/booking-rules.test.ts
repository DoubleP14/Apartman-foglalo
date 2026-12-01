import { describe, expect, it } from "vitest";
import { checkBookingRequest, findConflict } from "./booking-rules";
import { addDays, nightsBetween, rangesOverlap } from "./dates";

const apartment = { maxAdults: 3, maxChildren: 1, pricePerNight: 10_000 };
const today = "2026-06-10";

describe("rangesOverlap", () => {
  const existing = { checkIn: "2026-07-10", checkOut: "2026-07-15" };

  it.each([
    ["bent kezdődik", "2026-07-12", "2026-07-20", true],
    ["bent végződik", "2026-07-05", "2026-07-12", true],
    ["körbeöleli (a régi PHP ezt átengedte)", "2026-07-01", "2026-07-30", true],
    ["teljesen benne van", "2026-07-11", "2026-07-13", true],
    ["távozás napján érkezik", "2026-07-15", "2026-07-18", false],
    ["érkezés napján távozik", "2026-07-07", "2026-07-10", false],
    ["teljesen előtte", "2026-07-01", "2026-07-05", false],
  ])("%s", (_label, checkIn, checkOut, expected) => {
    expect(rangesOverlap({ checkIn, checkOut }, existing)).toBe(expected);
  });

  it("findConflict a ütköző foglalást adja vissza", () => {
    const list = [
      { id: 1, checkIn: "2026-06-01", checkOut: "2026-06-05" },
      { id: 2, checkIn: "2026-07-10", checkOut: "2026-07-15" },
    ];
    expect(
      findConflict({ checkIn: "2026-07-01", checkOut: "2026-07-30" }, list)?.id,
    ).toBe(2);
  });
});

describe("checkBookingRequest", () => {
  const base = {
    checkIn: "2026-07-01",
    checkOut: "2026-07-04",
    adults: 2,
    children: 1,
  };

  it("kiszámolja az éjszakákat és az árat", () => {
    expect(checkBookingRequest(base, apartment, today)).toEqual({
      ok: true,
      nights: 3,
      totalPrice: 30_000,
    });
  });

  it("elutasítja a múltbeli érkezést", () => {
    const r = checkBookingRequest(
      { ...base, checkIn: "2026-06-09" },
      apartment,
      today,
    );
    expect(r).toMatchObject({ ok: false, field: "checkIn" });
  });

  it("elutasítja, ha a távozás nem az érkezés után van", () => {
    const r = checkBookingRequest(
      { ...base, checkOut: base.checkIn },
      apartment,
      today,
    );
    expect(r).toMatchObject({ ok: false, field: "checkOut" });
  });

  it("ellenőrzi a férőhelyet", () => {
    expect(
      checkBookingRequest({ ...base, adults: 4 }, apartment, today),
    ).toMatchObject({ ok: false, field: "adults" });
    expect(
      checkBookingRequest({ ...base, children: 2 }, apartment, today),
    ).toMatchObject({ ok: false, field: "children" });
  });

  it("korlátozza a foglalás hosszát", () => {
    const r = checkBookingRequest(
      { ...base, checkOut: addDays(base.checkIn, 31) },
      apartment,
      today,
    );
    expect(r).toMatchObject({ ok: false, field: "checkOut" });
  });
});

describe("nightsBetween", () => {
  it("nem csúszik el az óraátállításnál", () => {
    expect(nightsBetween("2026-03-28", "2026-03-30")).toBe(2);
    expect(nightsBetween("2026-10-24", "2026-10-26")).toBe(2);
  });
});
