import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";

/** `stacked`: egymás alatti elrendezés az oldalsó menühöz. */
export async function UserNav({ stacked = false }: { stacked?: boolean }) {
  const layout = stacked
    ? "flex flex-col items-start gap-4"
    : "flex items-center gap-4";
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className={layout}>
        <Link href="/bejelentkezes" className="font-semibold text-fir">
          Bejelentkezés
        </Link>
        <Link href="/regisztracio" className="btn-quiet py-1.5">
          Regisztráció
        </Link>
      </div>
    );
  }

  return (
    <div className={layout}>
      {user.role === "admin" && (
        <Link href="/admin" className="font-semibold text-fir">
          Admin
        </Link>
      )}
      <Link href="/foglalasaim" className="font-semibold text-fir">
        Foglalásaim
      </Link>
      <span className="max-w-40 truncate text-stone">{user.name}</span>
      <form action={logout}>
        <button type="submit" className="btn-quiet py-1.5">
          Kijelentkezés
        </button>
      </form>
    </div>
  );
}
