"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { register } from "@/app/actions/auth";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import type { FormState } from "@/lib/validation";

export function RegisterForm() {
  const next = useSearchParams().get("next") ?? "/";
  const [state, action] = useActionState<FormState, FormData>(register, {});

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <FormMessage state={state} />
      <Field
        name="name"
        label="Teljes név"
        autoComplete="name"
        required
        state={state}
      />
      <Field
        name="email"
        label="E-mail cím"
        type="email"
        autoComplete="email"
        required
        state={state}
      />
      <Field
        name="phone"
        label="Telefonszám"
        type="tel"
        autoComplete="tel"
        placeholder="+36 20 123 4567"
        hint="Ezen érünk el, ha kérdés van a foglalásoddal kapcsolatban."
        required
        state={state}
      />
      <Field
        name="password"
        label="Jelszó"
        type="password"
        autoComplete="new-password"
        hint="Legalább 8 karakter."
        required
        state={state}
      />
      <Field
        name="passwordConfirm"
        label="Jelszó még egyszer"
        type="password"
        autoComplete="new-password"
        required
        state={state}
      />
      <SubmitButton pendingText="Fiók létrehozása…">
        Fiók létrehozása
      </SubmitButton>
      <p className="text-center text-stone">
        Van már fiókod?{" "}
        <Link
          href={`/bejelentkezes?next=${encodeURIComponent(next)}`}
          className="font-semibold text-fir underline underline-offset-2"
        >
          Jelentkezz be
        </Link>
      </p>
    </form>
  );
}
