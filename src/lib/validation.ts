import { z } from "zod";
import { isIsoDate } from "./dates";

const trimmed = (max: number) => z.string().trim().max(max);

export const registerSchema = z
  .object({
    name: trimmed(100).min(2, "Add meg a teljes neved."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email("Érvénytelen e-mail cím.")),
    phone: trimmed(30).regex(
      /^\+?[0-9 ()-]{7,}$/,
      "Érvénytelen telefonszám (pl. +36 20 123 4567).",
    ),
    password: z
      .string()
      .min(8, "A jelszó legalább 8 karakter legyen.")
      .max(128, "A jelszó legfeljebb 128 karakter lehet."),
    passwordConfirm: z.string(),
  })
  .refine((v) => v.password === v.passwordConfirm, {
    path: ["passwordConfirm"],
    message: "A két jelszó nem egyezik.",
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, "Add meg az e-mail címed."),
  password: z.string().min(1, "Add meg a jelszavad."),
});

const isoDate = z
  .string()
  .refine(isIsoDate, "Válassz érvényes dátumot.");

export const bookingSchema = z.object({
  apartmentId: z.coerce.number().int().positive(),
  checkIn: isoDate,
  checkOut: isoDate,
  adults: z.coerce
    .number({ error: "Add meg a felnőttek számát." })
    .int()
    .min(1, "Legalább egy felnőtt szükséges.")
    .max(20),
  children: z.coerce
    .number({ error: "Add meg a gyermekek számát." })
    .int()
    .min(0)
    .max(20),
  note: trimmed(500).optional(),
});

export const reviewSchema = z.object({
  bookingId: z.coerce.number().int().positive(),
  rating: z.coerce
    .number({ error: "Válassz 1 és 5 csillag között." })
    .int()
    .min(1, "Válassz 1 és 5 csillag között.")
    .max(5, "Válassz 1 és 5 csillag között."),
  title: trimmed(100).min(2, "Adj egy rövid címet az értékelésnek."),
  body: trimmed(2000).min(10, "Írj legalább pár mondatot."),
});

/** A form state, amit a szerver-műveletek visszaadnak a kliensnek. */
export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
};

export function fieldErrors(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as Record<
    string,
    string[] | undefined
  >;
}

/** A beküldött mezők visszaadása, hogy hiba esetén ne vesszen el a beírt adat. */
export function echoValues(formData: FormData, omit: string[] = []) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("$ACTION") || omit.includes(key)) continue;
    if (typeof value === "string") values[key] = value;
  }
  return values;
}
