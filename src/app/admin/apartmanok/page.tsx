import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getAdminApartments } from "@/lib/admin-data";
import { formatPrice } from "@/lib/format";

export default function AdminApartmentsPage() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold text-fir">Apartmanok</h1>
        <Link href="/admin/apartmanok/uj" className="btn">
          Új apartman
        </Link>
      </div>
      <Suspense
        fallback={<div className="mt-6 h-48 animate-pulse rounded-lg bg-paper" />}
      >
        <ApartmentRows />
      </Suspense>
    </>
  );
}

async function ApartmentRows() {
  const rows = await getAdminApartments();
  return (
    <ul className="mt-6 divide-y divide-line border-y border-line">
      {rows.map((a) => (
        <li key={a.id} className="flex flex-wrap items-center gap-4 py-4">
          <Image
            src={a.image}
            alt=""
            width={96}
            height={72}
            className="h-18 w-24 rounded-md object-cover"
          />
          <div className="min-w-40 flex-1">
            <p className="text-lg font-bold">{a.name}</p>
            <p className="text-stone">
              {formatPrice(a.pricePerNight)} / éjszaka
            </p>
            {!a.isActive && <p className="text-danger">Nem foglalható</p>}
          </div>
          <Link href={`/admin/apartmanok/${a.id}`} className="btn-quiet">
            Szerkesztés
          </Link>
        </li>
      ))}
    </ul>
  );
}
