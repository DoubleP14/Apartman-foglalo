import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth-card";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Regisztráció" };

export default function RegisterPage() {
  return (
    <AuthCard
      title="Regisztráció"
      intro="Egy fiókkal foglalhatsz, lemondhatod a foglalásaidat, és értékelheted a tartózkodásodat."
    >
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthCard>
  );
}
