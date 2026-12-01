"use client";

import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/validation";

export function SubmitButton({
  children,
  pendingText,
  className = "btn w-full",
}: {
  children: React.ReactNode;
  pendingText: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? pendingText : children}
    </button>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p
      role="alert"
      className="rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-danger"
    >
      {state.message}
    </p>
  );
}

type FieldProps = {
  name: string;
  label: string;
  state: FormState;
  hint?: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

export function Field({ name, label, state, hint, ...input }: FieldProps) {
  const errors = state.errors?.[name];
  const id = `f-${name}`;
  const describedBy = errors ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        name={name}
        className="field-input"
        aria-invalid={errors ? true : undefined}
        aria-describedby={describedBy}
        defaultValue={input.type === "password" ? undefined : state.values?.[name]}
        {...input}
      />
      {errors ? (
        <p id={`${id}-err`} className="field-error">
          {errors[0]}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-stone">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
