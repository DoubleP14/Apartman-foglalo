"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { saveApartment } from "@/app/actions/admin";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { APARTMENT_IMAGES, type FormState } from "@/lib/validation";

const numberFields = [
  ["pricePerNight", "Ár éjszakánként (Ft)"],
  ["sizeM2", "Alapterület (m²)"],
  ["rooms", "Szobák"],
  ["beds", "Ágyak"],
  ["maxAdults", "Felnőtt férőhely"],
  ["maxChildren", "Gyermek férőhely"],
] as const;

export function ApartmentForm({
  id,
  initial,
}: {
  id: number | null;
  initial: Record<string, string>;
}) {
  const [result, action] = useActionState<FormState, FormData>(
    saveApartment.bind(null, id),
    {},
  );
  // Hiba után a beküldött, első megnyitáskor a mentett értékek látszanak.
  const state: FormState = { ...result, values: result.values ?? initial };
  // A React beküldés után visszaállítja a rádiógombokat és a jelölőnégyzetet
  // az induló értékre; a key miatt a beküldött értékkel jönnek létre újra.
  const image = state.values?.image ?? APARTMENT_IMAGES[0];
  const isActive = state.values?.isActive === "on";
  const descriptionError = state.errors?.description?.[0];

  return (
    <form action={action} className="mt-6 max-w-2xl space-y-5" noValidate>
      <FormMessage state={state} />
      <Field name="name" label="Név" maxLength={100} required state={state} />

      <fieldset key={image}>
        <legend className="field-label">Kép</legend>
        <div className="grid grid-cols-3 gap-3">
          {APARTMENT_IMAGES.map((src, i) => (
            <label key={src} className="cursor-pointer">
              <input
                type="radio"
                name="image"
                value={src}
                defaultChecked={image === src}
                className="peer sr-only"
              />
              <Image
                src={src}
                alt={`${i + 1}. kép`}
                width={220}
                height={165}
                className="aspect-[4/3] w-full rounded-md border-4 border-transparent object-cover peer-checked:border-fir peer-focus-visible:outline-3 peer-focus-visible:outline-larch"
              />
            </label>
          ))}
        </div>
        {state.errors?.image && (
          <p className="field-error">{state.errors.image[0]}</p>
        )}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        {numberFields.map(([name, label]) => (
          <Field
            key={name}
            name={name}
            label={label}
            inputMode="numeric"
            required
            state={state}
          />
        ))}
      </div>

      <div>
        <label htmlFor="f-description" className="field-label">
          Leírás
        </label>
        <textarea
          id="f-description"
          name="description"
          rows={4}
          maxLength={2000}
          required
          defaultValue={state.values?.description}
          className="field-input"
          aria-invalid={descriptionError ? true : undefined}
          aria-describedby={descriptionError ? "f-description-err" : undefined}
        />
        {descriptionError && (
          <p id="f-description-err" className="field-error">
            {descriptionError}
          </p>
        )}
      </div>

      <label className="flex items-start gap-3">
        <input
          key={String(isActive)}
          type="checkbox"
          name="isActive"
          defaultChecked={isActive}
          className="mt-1.5 h-4 w-4 accent-fir"
        />
        <span>
          <span className="font-semibold">Foglalható</span>
          <span className="block text-stone">
            Kikapcsolva eltűnik a kezdőlapról. A meglévő foglalások megmaradnak.
          </span>
        </span>
      </label>

      <p className="text-stone">
        Az árváltozás csak az új foglalásokra vonatkozik.
      </p>
      <div className="flex gap-3">
        <SubmitButton pendingText="Mentés…" className="btn">
          Mentés
        </SubmitButton>
        <Link href="/admin/apartmanok" className="btn-quiet">
          Mégse
        </Link>
      </div>
    </form>
  );
}
