"use client";

import { useActionState, useState } from "react";
import { createBooking } from "@/app/actions/booking";
import { FormMessage, SubmitButton } from "@/components/form";
import { findConflict } from "@/lib/booking-rules";
import { addDays, formatRange, nightsBetween } from "@/lib/dates";
import { formatPrice } from "@/lib/format";
import type { FormState } from "@/lib/validation";

type Props = {
  apartment: {
    id: number;
    pricePerNight: number;
    maxAdults: number;
    maxChildren: number;
  };
  today: string;
  booked: { checkIn: string; checkOut: string }[];
};

export function BookingForm({ apartment, today, booked }: Props) {
  const [state, action] = useActionState<FormState, FormData>(
    createBooking,
    {},
  );
  const [checkIn, setCheckIn] = useState(state.values?.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(state.values?.checkOut ?? "");
  // Ha a vendég a hiba után módosítja a dátumokat, a régi szerverüzenet eltűnik.
  const [dismissed, setDismissed] = useState<FormState | null>(null);
  const shown: FormState = dismissed === state ? {} : state;

  const nights =
    checkIn && checkOut && checkOut > checkIn
      ? nightsBetween(checkIn, checkOut)
      : 0;
  const conflict =
    nights > 0 ? findConflict({ checkIn, checkOut }, booked) : undefined;

  const err = (name: string) => shown.errors?.[name]?.[0];

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="apartmentId" value={apartment.id} />
      <FormMessage state={shown} />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="checkIn" className="field-label">
            Érkezés
          </label>
          <input
            id="checkIn"
            name="checkIn"
            type="date"
            min={today}
            required
            value={checkIn}
            onChange={(e) => {
              const v = e.target.value;
              setDismissed(state);
              setCheckIn(v);
              if (v && (!checkOut || checkOut <= v)) setCheckOut(addDays(v, 1));
            }}
            className="field-input"
            aria-invalid={err("checkIn") ? true : undefined}
            aria-describedby={err("checkIn") ? "checkIn-err" : undefined}
          />
          {err("checkIn") && (
            <p id="checkIn-err" className="field-error">
              {err("checkIn")}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="checkOut" className="field-label">
            Távozás
          </label>
          <input
            id="checkOut"
            name="checkOut"
            type="date"
            min={checkIn ? addDays(checkIn, 1) : addDays(today, 1)}
            required
            value={checkOut}
            onChange={(e) => {
              setDismissed(state);
              setCheckOut(e.target.value);
            }}
            className="field-input"
            aria-invalid={err("checkOut") ? true : undefined}
            aria-describedby={err("checkOut") ? "checkOut-err" : undefined}
          />
          {err("checkOut") && (
            <p id="checkOut-err" className="field-error">
              {err("checkOut")}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <GuestSelect
          name="adults"
          label="Felnőttek"
          min={1}
          max={apartment.maxAdults}
          defaultValue={state.values?.adults ?? "2"}
          error={err("adults")}
        />
        {apartment.maxChildren > 0 ? (
          <GuestSelect
            name="children"
            label="Gyermekek"
            min={0}
            max={apartment.maxChildren}
            defaultValue={state.values?.children ?? "0"}
            error={err("children")}
          />
        ) : (
          <input type="hidden" name="children" value="0" />
        )}
      </div>

      <div>
        <label htmlFor="note" className="field-label">
          Megjegyzés <span className="font-normal text-stone">(nem kötelező)</span>
        </label>
        <textarea
          id="note"
          name="note"
          rows={2}
          maxLength={500}
          defaultValue={state.values?.note}
          placeholder="Pl. érkezés ideje, étkezési igények"
          className="field-input"
        />
      </div>

      {conflict ? (
        // Beküldés után a szerver üzenete már kiírja ugyanezt az űrlap tetején.
        !shown.message && (
          <p
            role="status"
            className="rounded-md bg-danger-soft px-3 py-2 text-danger"
          >
            Ez az időszak ütközik egy foglalással (
            {formatRange(conflict.checkIn, conflict.checkOut)}).
          </p>
        )
      ) : nights > 0 ? (
        <div role="status" className="rounded-md bg-fir-soft px-3 py-2.5">
          <div className="flex justify-between text-stone">
            <span>
              {formatPrice(apartment.pricePerNight)} × {nights} éjszaka
            </span>
          </div>
          <div className="mt-1 flex justify-between text-lg font-bold">
            <span>Összesen</span>
            <span>{formatPrice(apartment.pricePerNight * nights)}</span>
          </div>
        </div>
      ) : null}

      <SubmitButton pendingText="Foglalás folyamatban…">
        Foglalás
      </SubmitButton>
      <p className="text-center text-sm text-stone">
        Fizetés a helyszínen. Az érkezés előtti napig díjmentesen lemondhatod.
      </p>
    </form>
  );
}

function GuestSelect({
  name,
  label,
  min,
  max,
  defaultValue,
  error,
}: {
  name: string;
  label: string;
  min: number;
  max: number;
  defaultValue: string;
  error?: string;
}) {
  const options = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const safeDefault = Math.min(Math.max(Number(defaultValue) || min, min), max);
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <select
        // A React beküldés után az induló értékre állítja vissza a selectet; a
        // key miatt újra létrejön a beküldött értékkel, így nem vész el.
        key={safeDefault}
        id={name}
        name={name}
        defaultValue={String(safeDefault)}
        className="field-input"
        aria-invalid={error ? true : undefined}
      >
        {options.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
