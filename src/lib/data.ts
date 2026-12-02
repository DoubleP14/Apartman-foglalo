import "server-only";
import { and, asc, avg, count, desc, eq, gt, isNull, lte, sql } from "drizzle-orm";
import { cacheTag } from "next/cache";
import { db, schema } from "@/db";

const { apartments, bookings, reviews, users } = schema;

/*
 * Nyilvános adatok: `use cache`, így bekerülnek az előre renderelt oldalba.
 * Új értékelésnél az `updateTag("reviews")` frissíti őket.
 */

const ratingColumns = {
  avgRating: sql<number | null>`round(${avg(reviews.rating)}::numeric, 1)::float`,
  reviewCount: count(reviews.id),
};

export async function getApartments() {
  "use cache";
  cacheTag("apartments", "reviews");

  return db
    .select({ apartment: apartments, ...ratingColumns })
    .from(apartments)
    .leftJoin(reviews, eq(reviews.apartmentId, apartments.id))
    .where(eq(apartments.isActive, true))
    .groupBy(apartments.id)
    .orderBy(asc(apartments.id));
}

export async function getApartment(id: number) {
  "use cache";
  cacheTag("apartments", "reviews");

  const [row] = await db
    .select({ apartment: apartments, ...ratingColumns })
    .from(apartments)
    .leftJoin(reviews, eq(reviews.apartmentId, apartments.id))
    .where(eq(apartments.id, id))
    .groupBy(apartments.id);
  return row ?? null;
}

const reviewColumns = {
  id: reviews.id,
  rating: reviews.rating,
  title: reviews.title,
  body: reviews.body,
  createdAt: reviews.createdAt,
  author: users.name,
  apartmentId: reviews.apartmentId,
  apartmentName: apartments.name,
};

export async function getLatestReviews(limit = 6) {
  "use cache";
  cacheTag("reviews");

  return db
    .select(reviewColumns)
    .from(reviews)
    .innerJoin(users, eq(users.id, reviews.userId))
    .innerJoin(apartments, eq(apartments.id, reviews.apartmentId))
    .orderBy(desc(reviews.createdAt))
    .limit(limit);
}

export async function getApartmentReviews(apartmentId: number) {
  "use cache";
  cacheTag("reviews");

  return db
    .select(reviewColumns)
    .from(reviews)
    .innerJoin(users, eq(users.id, reviews.userId))
    .innerJoin(apartments, eq(apartments.id, reviews.apartmentId))
    .where(eq(reviews.apartmentId, apartmentId))
    .orderBy(desc(reviews.createdAt));
}

/*
 * Kérésfüggő adatok: ezek mindig frissek, nem cache-eljük őket.
 */

/** Foglalt időszakok mától kezdve (név és egyéb adat nélkül). */
export async function getBookedRanges(apartmentId: number, today: string) {
  return db
    .select({ checkIn: bookings.checkIn, checkOut: bookings.checkOut })
    .from(bookings)
    .where(
      and(
        eq(bookings.apartmentId, apartmentId),
        eq(bookings.status, "confirmed"),
        gt(bookings.checkOut, today),
      ),
    )
    .orderBy(asc(bookings.checkIn));
}

export async function getUserBookings(userId: number) {
  return db
    .select({
      id: bookings.id,
      checkIn: bookings.checkIn,
      checkOut: bookings.checkOut,
      adults: bookings.adults,
      children: bookings.children,
      totalPrice: bookings.totalPrice,
      note: bookings.note,
      status: bookings.status,
      apartmentId: apartments.id,
      apartmentName: apartments.name,
      apartmentImage: apartments.image,
      reviewId: reviews.id,
    })
    .from(bookings)
    .innerJoin(apartments, eq(apartments.id, bookings.apartmentId))
    .leftJoin(reviews, eq(reviews.bookingId, bookings.id))
    .where(eq(bookings.userId, userId))
    .orderBy(desc(bookings.checkIn));
}

/** A felhasználó lezárt, még nem értékelt foglalásai az adott apartmanban. */
export async function getReviewableBookings(
  userId: number,
  apartmentId: number,
  today: string,
) {
  return db
    .select({
      id: bookings.id,
      checkIn: bookings.checkIn,
      checkOut: bookings.checkOut,
    })
    .from(bookings)
    .leftJoin(reviews, eq(reviews.bookingId, bookings.id))
    .where(
      and(
        eq(bookings.userId, userId),
        eq(bookings.apartmentId, apartmentId),
        eq(bookings.status, "confirmed"),
        lte(bookings.checkOut, today),
        isNull(reviews.id),
      ),
    )
    .orderBy(desc(bookings.checkOut));
}
