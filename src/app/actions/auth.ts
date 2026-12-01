"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { createSession, deleteSession, safeRedirectPath } from "@/lib/auth";
import {
  echoValues,
  fieldErrors,
  loginSchema,
  registerSchema,
  type FormState,
} from "@/lib/validation";

// Ha nincs ilyen felhasználó, ezzel a hash-sel is lefut az összehasonlítás,
// így a válaszidőből nem derül ki, létezik-e az e-mail cím.
const DUMMY_HASH = bcrypt.hashSync("nem-letezo-felhasznalo", 12);

export async function register(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = echoValues(formData, ["password", "passwordConfirm"]);
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values };
  }
  const { name, email, phone, password } = parsed.data;

  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, email))
    .limit(1);
  if (existing.length > 0) {
    return {
      errors: { email: ["Ezzel az e-mail címmel már regisztráltak."] },
      values,
    };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [user] = await db
    .insert(schema.users)
    .values({ name, email, phone, passwordHash })
    .returning({ id: schema.users.id });

  await createSession(user.id);
  redirect(safeRedirectPath(formData.get("next")));
}

export async function login(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = echoValues(formData, ["password"]);
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values };
  }
  const { email, password } = parsed.data;

  const [user] = await db
    .select({
      id: schema.users.id,
      passwordHash: schema.users.passwordHash,
    })
    .from(schema.users)
    .where(eq(schema.users.email, email))
    .limit(1);

  const valid = await bcrypt.compare(
    password,
    user?.passwordHash ?? DUMMY_HASH,
  );
  if (!user || !valid) {
    return { message: "Hibás e-mail cím vagy jelszó.", values };
  }

  await createSession(user.id);
  redirect(safeRedirectPath(formData.get("next")));
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
