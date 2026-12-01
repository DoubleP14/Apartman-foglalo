import { nightsBetween, rangesOverlap } from "./dates";

/** Üzleti szabályok a foglaláshoz. Tiszta függvények, hogy tesztelhetők legyenek. */

export const MAX_NIGHTS = 30;
export const MAX_DAYS_AHEAD = 365;

type Request = {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
};

type ApartmentLimits = {
  maxAdults: number;
  maxChildren: number;
  pricePerNight: number;
};

export type BookingCheck =
  | { ok: true; nights: number; totalPrice: number }
  | { ok: false; field: keyof Request | "form"; message: string };

export function checkBookingRequest(
  req: Request,
  apartment: ApartmentLimits,
  today: string,
): BookingCheck {
  if (req.checkIn < today) {
    return {
      ok: false,
      field: "checkIn",
      message: "Az érkezés nem lehet a múltban.",
    };
  }
  if (req.checkOut <= req.checkIn) {
    return {
      ok: false,
      field: "checkOut",
      message: "A távozás legyen később, mint az érkezés.",
    };
  }
  const nights = nightsBetween(req.checkIn, req.checkOut);
  if (nights > MAX_NIGHTS) {
    return {
      ok: false,
      field: "checkOut",
      message: `Egy foglalás legfeljebb ${MAX_NIGHTS} éjszakás lehet.`,
    };
  }
  if (nightsBetween(today, req.checkIn) > MAX_DAYS_AHEAD) {
    return {
      ok: false,
      field: "checkIn",
      message: "Legfeljebb egy évre előre lehet foglalni.",
    };
  }
  if (req.adults > apartment.maxAdults) {
    return {
      ok: false,
      field: "adults",
      message: `Ebben az apartmanban legfeljebb ${apartment.maxAdults} felnőtt fér el.`,
    };
  }
  if (req.children > apartment.maxChildren) {
    return {
      ok: false,
      field: "children",
      message:
        apartment.maxChildren === 0
          ? "Ez az apartman gyermekek számára nem alkalmas."
          : `Ebben az apartmanban legfeljebb ${apartment.maxChildren} gyermek fér el.`,
    };
  }
  return { ok: true, nights, totalPrice: nights * apartment.pricePerNight };
}

export function findConflict<T extends { checkIn: string; checkOut: string }>(
  req: { checkIn: string; checkOut: string },
  existing: T[],
): T | undefined {
  return existing.find((b) => rangesOverlap(req, b));
}
