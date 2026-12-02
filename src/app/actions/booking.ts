"use server";

import { and, eq, gt, lt } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { checkBookingRequest } from "@/lib/booking-rules";
import { formatRange, toIsoDate } from "@/lib/dates";
import {
  bookingSchema,
  echoValues,
  fieldErrors,
  type FormState,
} from "@/lib/validation";

const { apartments, bookings } = schema;

class BookingError extends Error {
  constructor(
    message: string,
    public field: string = "form",
  ) {
    super(message);
  }
}

export async function createBooking(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) {
    return { message: "A foglaláshoz be kell jelentkezned." };
  }

  const values = echoValues(formData);
  const parsed = bookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values };
  }
  const req = parsed.data;
  const today = toIsoDate(new Date());

  let bookingId: number;
  try {
    bookingId = await db.transaction(async (tx) => {
      // Az apartman sorának zárolása: ugyanarra az apartmanra egyszerre csak
      // egy foglalás futhat át, így két párhuzamos kérés sem foglalhatja le
      // ugyanazt az időpontot.
      const [apartment] = await tx
        .select()
        .from(apartments)
        .where(eq(apartments.id, req.apartmentId))
        .for("update");
      if (!apartment) throw new BookingError("Nincs ilyen apartman.");
      if (!apartment.isActive) {
        throw new BookingError("Ez az apartman jelenleg nem foglalható.");
      }

      const check = checkBookingRequest(req, apartment, today);
      if (!check.ok) throw new BookingError(check.message, check.field);

      const [conflict] = await tx
        .select({ checkIn: bookings.checkIn, checkOut: bookings.checkOut })
        .from(bookings)
        .where(
          and(
            eq(bookings.apartmentId, apartment.id),
            eq(bookings.status, "confirmed"),
            lt(bookings.checkIn, req.checkOut),
            gt(bookings.checkOut, req.checkIn),
          ),
        )
        .limit(1);
      if (conflict) {
        throw new BookingError(
          `Ez az időszak ütközik egy meglévő foglalással (${formatRange(conflict.checkIn, conflict.checkOut)}).`,
        );
      }

      const [created] = await tx
        .insert(bookings)
        .values({
          userId: user.id,
          apartmentId: apartment.id,
          checkIn: req.checkIn,
          checkOut: req.checkOut,
          adults: req.adults,
          children: req.children,
          note: req.note || null,
          totalPrice: check.totalPrice,
        })
        .returning({ id: bookings.id });
      return created.id;
    });
  } catch (err) {
    if (err instanceof BookingError) {
      return err.field === "form"
        ? { message: err.message, values }
        : { errors: { [err.field]: [err.message] }, values };
    }
    throw err;
  }

  redirect(`/foglalasaim?uj=${bookingId}`);
}

export async function cancelBooking(bookingId: number) {
  const user = await getCurrentUser();
  if (!user) redirect("/bejelentkezes?next=/foglalasaim");

  const today = toIsoDate(new Date());
  // Csak a saját, még meg nem kezdett foglalását mondhatja le.
  await db
    .update(bookings)
    .set({ status: "cancelled" })
    .where(
      and(
        eq(bookings.id, bookingId),
        eq(bookings.userId, user.id),
        eq(bookings.status, "confirmed"),
        gt(bookings.checkIn, today),
      ),
    );

  refresh();
}
