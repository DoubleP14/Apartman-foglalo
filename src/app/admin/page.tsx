import Link from "next/link";
import { Suspense } from "react";
import { adminCancelBooking } from "@/app/actions/admin";
import { CancelButton } from "@/components/cancel-button";
import {
  BOOKING_FILTERS,
  getAdminBookings,
  type BookingFilter,
} from "@/lib/admin-data";
import { formatRange, nightsBetween } from "@/lib/dates";
import { formatPrice, guestsLabel } from "@/lib/format";

export default function AdminBookingsPage({
  searchParams,
}: PageProps<"/admin">) {
  return (
    <>
      <h1 className="text-4xl font-bold text-fir">Foglalások</h1>
      <Suspense
        fallback={<div className="mt-6 h-48 animate-pulse rounded-lg bg-paper" />}
      >
        <Bookings searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Bookings({
  searchParams,
}: {
  searchParams: PageProps<"/admin">["searchParams"];
}) {
  const { szuro } = await searchParams;
  const filter: BookingFilter =
    typeof szuro === "string" && Object.hasOwn(BOOKING_FILTERS, szuro)
      ? (szuro as BookingFilter)
      : "kozelgo";
  const rows = await getAdminBookings(filter);

  return (
    <>
      <nav aria-label="Foglalások szűrése" className="mt-5 flex flex-wrap gap-2">
        {Object.entries(BOOKING_FILTERS).map(([key, label]) => (
          <Link
            key={key}
            href={`/admin?szuro=${key}`}
            aria-current={key === filter ? "page" : undefined}
            className="btn-quiet py-1.5 aria-[current=page]:border-fir aria-[current=page]:bg-fir-soft"
          >
            {label}
          </Link>
        ))}
      </nav>

      {filter === "kozelgo" && rows.length > 0 && (
        <p className="mt-4 text-stone">
          Lemondáskor a vendég nem kap automatikus értesítést, ezért hívd fel
          vagy írj neki.
        </p>
      )}

      {rows.length === 0 ? (
        <p className="mt-8 text-stone">Ebben a nézetben nincs foglalás.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {rows.map((b) => (
            <li
              key={b.id}
              className="grid gap-x-8 gap-y-3 py-5 md:grid-cols-[1.3fr_1fr_auto]"
            >
              <div>
                <p className="text-lg font-bold">
                  {formatRange(b.checkIn, b.checkOut)}
                </p>
                <p>{b.apartmentName}</p>
                <p className="text-stone">
                  {nightsBetween(b.checkIn, b.checkOut)} éjszaka,{" "}
                  {guestsLabel(b.adults, b.children)}
                </p>
                {b.note && <p className="mt-1 text-stone">„{b.note}”</p>}
              </div>
              <div className="break-words">
                <p className="font-semibold">{b.guestName}</p>
                <p>
                  <a
                    href={`tel:${b.guestPhone.replace(/[^+\d]/g, "")}`}
                    className="text-fir underline"
                  >
                    {b.guestPhone}
                  </a>
                </p>
                <p>
                  <a
                    href={`mailto:${b.guestEmail}`}
                    className="text-fir underline"
                  >
                    {b.guestEmail}
                  </a>
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 md:flex-col md:items-end">
                <p className="text-lg font-bold">{formatPrice(b.totalPrice)}</p>
                {filter === "kozelgo" && (
                  <CancelButton action={adminCancelBooking.bind(null, b.id)} />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
