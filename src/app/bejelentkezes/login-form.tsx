"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { login } from "@/app/actions/auth";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import type { FormState } from "@/lib/validation";

export function LoginForm() {
  const next = useSearchParams().get("next") ?? "/";
  const [state, action] = useActionState<FormState, FormData>(login, {});

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <FormMessage state={state} />
      <Field
        name="email"
        label="E-mail cím"
        type="email"
        autoComplete="email"
        required
        state={state}
      />
      <Field
        name="password"
        label="Jelszó"
        type="password"
        autoComplete="current-password"
        required
        state={state}
      />
      <SubmitButton pendingText="Bejelentkezés…">Bejelentkezés</SubmitButton>
      <p className="text-center text-stone">
        Még nincs fiókod?{" "}
        <Link
          href={`/regisztracio?next=${encodeURIComponent(next)}`}
          className="font-semibold text-fir underline underline-offset-2"
        >
          Regisztrálj
        </Link>
      </p>
    </form>
  );
}
