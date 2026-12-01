"use server";

import { and, eq, lte } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { toIsoDate } from "@/lib/dates";
import {
  echoValues,
  fieldErrors,
  reviewSchema,
  type FormState,
} from "@/lib/validation";

const { bookings, reviews } = schema;

export async function createReview(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) {
    return { message: "Az értékeléshez be kell jelentkezned." };
  }

  const values = echoValues(formData);
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values };
  }
  const { bookingId, rating, title, body } = parsed.data;

  // Csak a saját, már lezárult foglalását értékelheti.
  const [booking] = await db
    .select({ id: bookings.id, apartmentId: bookings.apartmentId })
    .from(bookings)
    .where(
      and(
        eq(bookings.id, bookingId),
        eq(bookings.userId, user.id),
        eq(bookings.status, "confirmed"),
        lte(bookings.checkOut, toIsoDate(new Date())),
      ),
    )
    .limit(1);
  if (!booking) {
    return {
      message: "Csak olyan tartózkodást értékelhetsz, ami már véget ért.",
      values,
    };
  }

  const inserted = await db
    .insert(reviews)
    .values({
      userId: user.id,
      apartmentId: booking.apartmentId,
      bookingId: booking.id,
      rating,
      title,
      body,
    })
    .onConflictDoNothing({ target: reviews.bookingId })
    .returning({ id: reviews.id });
  if (inserted.length === 0) {
    return { message: "Ezt a tartózkodást már értékelted.", values };
  }

  updateTag("reviews");
  redirect(`/apartmanok/${booking.apartmentId}#ertekelesek`);
}
