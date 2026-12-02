import "server-only";
import { and, asc, desc, eq, gt, lte, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { getToday, requireAdmin } from "./auth";

const { apartments, bookings, users } = schema;

/*
 * Minden lekérdezés maga ellenőrzi a jogosultságot: a layout védelme
 * önmagában nem elég, mert kliensoldali navigációnál nem fut le újra.
 */

export const BOOKING_FILTERS = {
  kozelgo: "Aktuális és közelgő",
  korabbi: "Korábbi",
  lemondott: "Lemondott",
} as const;
export type BookingFilter = keyof typeof BOOKING_FILTERS;

export async function getAdminBookings(filter: BookingFilter) {
  await requireAdmin();
  const today = await getToday();

  const confirmed = eq(bookings.status, "confirmed");
  const where: Record<BookingFilter, SQL | undefined> = {
    kozelgo: and(confirmed, gt(bookings.checkOut, today)),
    korabbi: and(confirmed, lte(bookings.checkOut, today)),
    lemondott: eq(bookings.status, "cancelled"),
  };

  return db
    .select({
      id: bookings.id,
      checkIn: bookings.checkIn,
      checkOut: bookings.checkOut,
      adults: bookings.adults,
      children: bookings.children,
      totalPrice: bookings.totalPrice,
      note: bookings.note,
      apartmentName: apartments.name,
      guestName: users.name,
      guestEmail: users.email,
      guestPhone: users.phone,
    })
    .from(bookings)
    .innerJoin(apartments, eq(apartments.id, bookings.apartmentId))
    .innerJoin(users, eq(users.id, bookings.userId))
    .where(where[filter])
    .orderBy(
      filter === "kozelgo" ? asc(bookings.checkIn) : desc(bookings.checkIn),
    );
}

export async function getAdminApartments() {
  await requireAdmin();
  return db.select().from(apartments).orderBy(asc(apartments.id));
}

export async function getAdminApartment(id: number) {
  await requireAdmin();
  const [row] = await db.select().from(apartments).where(eq(apartments.id, id));
  return row ?? null;
}
