"use client";

import { Star } from "lucide-react";
import { useActionState, useState } from "react";
import { createReview } from "@/app/actions/review";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { formatRange } from "@/lib/dates";
import type { FormState } from "@/lib/validation";

type Props = {
  bookings: { id: number; checkIn: string; checkOut: string }[];
};

const ratingLabels = ["", "Gyenge", "Elmegy", "Jó", "Nagyon jó", "Kiváló"];

export function ReviewForm({ bookings }: Props) {
  const [state, action] = useActionState<FormState, FormData>(
    createReview,
    {},
  );
  const [rating, setRating] = useState(Number(state.values?.rating ?? 0));
  const ratingError = state.errors?.rating?.[0];

  return (
    <form
      action={action}
      className="mt-6 space-y-4 rounded-lg border border-line bg-paper p-5 sm:p-6"
      noValidate
    >
      <h3 className="text-xl font-bold">Milyen volt a tartózkodásod?</h3>
      <FormMessage state={state} />

      {bookings.length === 1 ? (
        <>
          <input type="hidden" name="bookingId" value={bookings[0].id} />
          <p className="text-stone">
            {formatRange(bookings[0].checkIn, bookings[0].checkOut)}
          </p>
        </>
      ) : (
        <div>
          <label htmlFor="bookingId" className="field-label">
            Melyik tartózkodásod értékeled?
          </label>
          <select
            // Lásd booking-form.tsx: hiba után is maradjon a választott érték.
            key={state.values?.bookingId}
            id="bookingId"
            name="bookingId"
            className="field-input"
            defaultValue={state.values?.bookingId}
          >
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {formatRange(b.checkIn, b.checkOut)}
              </option>
            ))}
          </select>
        </div>
      )}

      <fieldset>
        <legend className="field-label">Értékelés</legend>
        <div key={state.values?.rating} className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer p-0.5 text-larch">
              <input
                type="radio"
                name="rating"
                value={n}
                defaultChecked={rating === n}
                onChange={() => setRating(n)}
                className="peer sr-only"
              />
              <Star
                aria-hidden
                width={28}
                height={28}
                strokeWidth={1.5}
                fill={n <= rating ? "currentColor" : "none"}
                className="rounded-sm peer-focus-visible:outline-3 peer-focus-visible:outline-larch"
              />
              <span className="sr-only">{n} csillag</span>
            </label>
          ))}
          <span className="ml-2 text-stone" aria-live="polite">
            {ratingLabels[rating]}
          </span>
        </div>
        {ratingError && <p className="field-error">{ratingError}</p>}
      </fieldset>

      <Field name="title" label="Cím" maxLength={100} required state={state} />

      <div>
        <label htmlFor="f-body" className="field-label">
          Vélemény
        </label>
        <textarea
          id="f-body"
          name="body"
          rows={4}
          maxLength={2000}
          required
          defaultValue={state.values?.body}
          className="field-input"
          aria-invalid={state.errors?.body ? true : undefined}
        />
        {state.errors?.body && (
          <p className="field-error">{state.errors.body[0]}</p>
        )}
      </div>

      <SubmitButton pendingText="Küldés…" className="btn">
        Értékelés közzététele
      </SubmitButton>
    </form>
  );
}
