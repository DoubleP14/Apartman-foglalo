import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAdminApartment } from "@/lib/admin-data";
import { parseId } from "@/lib/validation";
import { ApartmentForm } from "../apartment-form";

export default function EditApartmentPage({
  params,
}: PageProps<"/admin/apartmanok/[id]">) {
  return (
    <Suspense
      fallback={<div className="h-96 animate-pulse rounded-lg bg-fir-soft" />}
    >
      <EditApartment params={params} />
    </Suspense>
  );
}

async function EditApartment({
  params,
}: {
  params: PageProps<"/admin/apartmanok/[id]">["params"];
}) {
  const id = parseId((await params).id);
  if (id === null) notFound();
  const a = await getAdminApartment(id);
  if (!a) notFound();

  return (
    <>
      <h1 className="text-4xl font-bold text-fir">{a.name}</h1>
      <ApartmentForm
        id={a.id}
        initial={{
          name: a.name,
          image: a.image,
          sizeM2: String(a.sizeM2),
          pricePerNight: String(a.pricePerNight),
          rooms: String(a.rooms),
          beds: String(a.beds),
          maxAdults: String(a.maxAdults),
          maxChildren: String(a.maxChildren),
          description: a.description,
          ...(a.isActive ? { isActive: "on" } : {}),
        }}
      />
    </>
  );
}
