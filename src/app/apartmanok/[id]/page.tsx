import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RatingSummary, Stars } from "@/components/stars";
import { getCurrentUser, getToday } from "@/lib/auth";
import {
  getApartment,
  getApartmentReviews,
  getApartments,
  getBookedRanges,
  getReviewableBookings,
} from "@/lib/data";
import { formatRange } from "@/lib/dates";
import { capacityLabel, formatPrice } from "@/lib/format";
import { parseId } from "@/lib/validation";
import { BookingForm } from "./booking-form";
import { ReviewForm } from "./review-form";

export async function generateStaticParams() {
  const rows = await getApartments();
  return rows.map(({ apartment }) => ({ id: String(apartment.id) }));
}

async function loadApartment(params: Promise<{ id: string }>) {
  const { id } = await params;
  const numericId = parseId(id);
  if (numericId === null) notFound();
  const row = await getApartment(numericId);
  if (!row) notFound();
  return row;
}

export async function generateMetadata({
  params,
}: PageProps<"/apartmanok/[id]">): Promise<Metadata> {
  const { apartment } = await loadApartment(params);
  return { title: apartment.name, description: apartment.description };
}

export default async function ApartmentPage({
  params,
}: PageProps<"/apartmanok/[id]">) {
  const { apartment: a, avgRating, reviewCount } = await loadApartment(params);

  return (
    <div className="container-page py-8 sm:py-12">
      <Link
        href="/#apartmanok"
        className="inline-flex items-center gap-1.5 text-fir hover:underline"
      >
        <ArrowLeft aria-hidden className="h-4 w-4" /> Összes apartman
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
        <div>
          <h1 className="text-4xl font-bold text-fir sm:text-5xl">{a.name}</h1>
          <div className="mt-3">
            <RatingSummary avg={avgRating} count={reviewCount} />
          </div>

          <div className="relative mt-6 aspect-[16/10] overflow-hidden rounded-lg">
            <Image
              src={a.image}
              alt={a.name}
              fill
              priority
              sizes="(min-width: 1024px) 700px, 100vw"
              className="object-cover"
            />
          </div>

          <p className="mt-6 max-w-prose text-lg">{a.description}</p>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2 sm:flex sm:flex-wrap sm:gap-x-10">
            {[
              ["Alapterület", `${a.sizeM2} m²`],
              ["Szobák", a.rooms],
              ["Ágyak", a.beds],
              ["Férőhely", capacityLabel(a.maxAdults, a.maxChildren)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-stone">{label}</dt>
                <dd className="text-lg font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          <section id="ertekelesek" className="mt-14 scroll-mt-24">
            <h2 className="text-3xl font-bold text-fir">
              Vendégek értékelései
            </h2>
            <Suspense fallback={null}>
              <ReviewPanel apartmentId={a.id} />
            </Suspense>
            <ReviewList apartmentId={a.id} />
          </section>

          {/* Mobilon alul marad, amíg a vendég el nem ér a foglalási űrlapig:
              a sticky elem nem hagyja el a saját oszlopát. */}
          {a.isActive && (
            <div className="sticky bottom-0 z-20 -mx-4 mt-10 flex items-center justify-between gap-3 border-t border-line bg-paper px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:-mx-6 sm:px-6 lg:hidden">
              <p className="leading-tight">
                <span className="block font-serif text-xl font-bold whitespace-nowrap text-wood">
                  {formatPrice(a.pricePerNight)}
                </span>
                <span className="text-stone">/ éjszaka</span>
              </p>
              <a href="#foglalas" className="btn">
                Időpont választása
              </a>
            </div>
          )}
        </div>

        <aside id="foglalas" className="scroll-mt-20 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg border border-line bg-paper p-5 sm:p-6">
            <p>
              <span className="font-serif text-3xl font-bold text-wood">
                {formatPrice(a.pricePerNight)}
              </span>{" "}
              <span className="text-stone">/ éjszaka</span>
            </p>
            {a.isActive ? (
              <Suspense
                fallback={
                  <div className="mt-5 h-80 animate-pulse rounded-md bg-snow" />
                }
              >
                <BookingPanel
                  apartment={{
                    id: a.id,
                    pricePerNight: a.pricePerNight,
                    maxAdults: a.maxAdults,
                    maxChildren: a.maxChildren,
                  }}
                />
              </Suspense>
            ) : (
              <p className="mt-4 text-stone">
                Ez az apartman jelenleg nem foglalható.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

async function BookingPanel({
  apartment,
}: {
  apartment: {
    id: number;
    pricePerNight: number;
    maxAdults: number;
    maxChildren: number;
  };
}) {
  const user = await getCurrentUser();
  const today = await getToday();
  const booked = await getBookedRanges(apartment.id, today);

  if (!user) {
    const next = encodeURIComponent(`/apartmanok/${apartment.id}`);
    return (
      <div className="mt-5 space-y-3">
        <p className="text-stone">
          A foglaláshoz jelentkezz be, vagy hozz létre egy fiókot pár perc
          alatt.
        </p>
        <Link href={`/bejelentkezes?next=${next}`} className="btn w-full">
          Bejelentkezés a foglaláshoz
        </Link>
        <Link href={`/regisztracio?next=${next}`} className="btn-quiet w-full">
          Regisztráció
        </Link>
        <BookedList booked={booked} />
      </div>
    );
  }

  return (
    <div className="mt-5">
      <BookingForm apartment={apartment} today={today} booked={booked} />
      <BookedList booked={booked} />
    </div>
  );
}

function BookedList({
  booked,
}: {
  booked: { checkIn: string; checkOut: string }[];
}) {
  return (
    <div className="mt-6 border-t border-line pt-4">
      <h3 className="font-sans text-base font-semibold">Foglalt időszakok</h3>
      {booked.length === 0 ? (
        <p className="mt-1 text-stone">Jelenleg minden időpont szabad.</p>
      ) : (
        <ul className="mt-1 space-y-0.5 text-stone">
          {booked.map((b) => (
            <li key={b.checkIn}>
              {formatRange(b.checkIn, b.checkOut)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function ReviewPanel({ apartmentId }: { apartmentId: number }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const reviewable = await getReviewableBookings(
    user.id,
    apartmentId,
    await getToday(),
  );
  if (reviewable.length === 0) return null;
  return <ReviewForm bookings={reviewable} />;
}

async function ReviewList({ apartmentId }: { apartmentId: number }) {
  const reviews = await getApartmentReviews(apartmentId);
  if (reviews.length === 0) {
    return (
      <p className="mt-4 text-stone">
        Ezt az apartmant még senki nem értékelte. Értékelni a tartózkodás után
        lehet.
      </p>
    );
  }
  return (
    <ul className="mt-6 space-y-8">
      {reviews.map((r) => (
        <li key={r.id} className="border-t border-line pt-6">
          <Stars value={r.rating} />
          <p className="mt-2 font-serif text-xl font-bold">{r.title}</p>
          <p className="mt-1 max-w-prose">{r.body}</p>
          <p className="mt-2 text-stone">
            {r.author},{" "}
            {new Intl.DateTimeFormat("hu-HU", {
              year: "numeric",
              month: "long",
            }).format(r.createdAt)}
          </p>
        </li>
      ))}
    </ul>
  );
}
