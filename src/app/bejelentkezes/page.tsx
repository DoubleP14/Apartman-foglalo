import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth-card";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Bejelentkezés" };

export default function LoginPage() {
  return (
    <AuthCard
      title="Bejelentkezés"
      intro="Jelentkezz be a foglaláshoz és a korábbi tartózkodásaid értékeléséhez."
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
