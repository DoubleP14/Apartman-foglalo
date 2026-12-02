import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { cancelBooking } from "@/app/actions/booking";
import { CancelButton } from "@/components/cancel-button";
import { getToday, requireUser } from "@/lib/auth";
import { getUserBookings } from "@/lib/data";
import { formatRange, nightsBetween } from "@/lib/dates";
import { formatPrice, guestsLabel } from "@/lib/format";

export const metadata: Metadata = { title: "Foglalásaim" };

export default function MyBookingsPage({
  searchParams,
}: PageProps<"/foglalasaim">) {
  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-4xl font-bold text-fir">Foglalásaim</h1>
      <Suspense
        fallback={<div className="mt-8 h-48 animate-pulse rounded-lg bg-paper" />}
      >
        <BookingList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function BookingList({
  searchParams,
}: {
  searchParams: PageProps<"/foglalasaim">["searchParams"];
}) {
  const user = await requireUser("/foglalasaim");
  const { uj } = await searchParams;
  const newId = Number(uj);
  const bookings = await getUserBookings(user.id);
  const today = await getToday();

  const upcoming = bookings.filter(
    (b) => b.status === "confirmed" && b.checkOut > today,
  );
  const past = bookings.filter(
    (b) => b.status === "confirmed" && b.checkOut <= today,
  );
  const cancelled = bookings.filter((b) => b.status === "cancelled");

  if (bookings.length === 0) {
    return (
      <div className="mt-8">
        <p className="text-stone">Még nincs foglalásod.</p>
        <Link href="/#apartmanok" className="btn mt-4">
          Apartmanok böngészése
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-12">
      {upcoming.some((b) => b.id === newId) && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-md bg-fir-soft px-4 py-3 font-semibold text-fir"
        >
          <CheckCircle2 aria-hidden className="h-5 w-5" />
          Foglalásod rögzítettük. Hamarosan jelentkezünk a részletekkel.
        </p>
      )}

      <BookingGroup title="Közelgő" items={upcoming} today={today} highlight={newId} />
      <BookingGroup title="Korábbi tartózkodások" items={past} today={today} />
      <BookingGroup title="Lemondott" items={cancelled} today={today} />
    </div>
  );
}

type BookingRow = Awaited<ReturnType<typeof getUserBookings>>[number];

function BookingGroup({
  title,
  items,
  today,
  highlight,
}: {
  title: string;
  items: BookingRow[];
  today: string;
  highlight?: number;
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="text-2xl font-bold">{title}</h2>
      <ul className="mt-4 space-y-4">
        {items.map((b) => {
          const nights = nightsBetween(b.checkIn, b.checkOut);
          const canCancel = b.status === "confirmed" && b.checkIn > today;
          const canReview =
            b.status === "confirmed" && b.checkOut <= today && !b.reviewId;
          return (
            <li
              key={b.id}
              className={`flex flex-col gap-4 rounded-lg border bg-paper p-4 sm:flex-row ${b.id === highlight ? "border-fir" : "border-line"} ${b.status === "cancelled" ? "opacity-70" : ""}`}
            >
              <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-md sm:w-40">
                <Image
                  src={b.apartmentImage}
                  alt=""
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1">
                <Link
                  href={`/apartmanok/${b.apartmentId}`}
                  className="font-serif text-xl font-bold hover:underline"
                >
                  {b.apartmentName}
                </Link>
                <p className="mt-1">{formatRange(b.checkIn, b.checkOut)}</p>
                <p className="text-stone">
                  {nights} éjszaka, {guestsLabel(b.adults, b.children)}
                </p>
                {b.note && <p className="mt-1 text-stone">„{b.note}”</p>}
              </div>
              <div className="flex flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                <p className="text-lg font-bold">{formatPrice(b.totalPrice)}</p>
                {canCancel && <CancelButton action={cancelBooking.bind(null, b.id)} />}
                {canReview && (
                  <Link
                    href={`/apartmanok/${b.apartmentId}#ertekelesek`}
                    className="btn-quiet"
                  >
                    Értékelés írása
                  </Link>
                )}
                {b.reviewId && <span className="text-stone">Értékelted</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
