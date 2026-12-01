"use client";

import { useState, useTransition } from "react";
import { cancelBooking } from "@/app/actions/booking";

export function CancelButton({ bookingId }: { bookingId: number }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button
        type="button"
        className="btn-quiet text-danger hover:border-danger"
        onClick={() => setConfirming(true)}
      >
        Lemondás
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Lemondás megerősítése">
      <button
        type="button"
        className="btn bg-danger hover:bg-danger/90"
        disabled={pending}
        onClick={() => startTransition(() => cancelBooking(bookingId))}
      >
        {pending ? "Lemondás…" : "Biztosan lemondom"}
      </button>
      <button
        type="button"
        className="btn-quiet"
        disabled={pending}
        onClick={() => setConfirming(false)}
      >
        Mégse
      </button>
    </div>
  );
}
