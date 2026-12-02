"use server";

import { and, eq, gt } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { toIsoDate } from "@/lib/dates";
import {
  apartmentSchema,
  echoValues,
  fieldErrors,
  type FormState,
} from "@/lib/validation";

const { apartments, bookings } = schema;

/** Az admin bármely, még le nem zárult foglalást lemondhat. */
export async function adminCancelBooking(bookingId: number) {
  await requireAdmin();
  await db
    .update(bookings)
    .set({ status: "cancelled" })
    .where(
      and(
        eq(bookings.id, bookingId),
        eq(bookings.status, "confirmed"),
        gt(bookings.checkOut, toIsoDate(new Date())),
      ),
    );
  refresh();
}

/** Új apartman (id = null) vagy meglévő módosítása. */
export async function saveApartment(
  id: number | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = apartmentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values: echoValues(formData) };
  }

  if (id === null) {
    await db.insert(apartments).values(parsed.data);
  } else {
    const updated = await db
      .update(apartments)
      .set(parsed.data)
      .where(eq(apartments.id, id))
      .returning({ id: apartments.id });
    if (updated.length === 0) notFound();
  }

  updateTag("apartments");
  redirect("/admin/apartmanok");
}
