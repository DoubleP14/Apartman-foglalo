import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";

export async function UserNav() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-3">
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
    <div className="flex items-center gap-4">
      {user.role === "admin" && (
        <Link href="/admin" className="font-semibold text-fir">
          Admin
        </Link>
      )}
      <Link href="/foglalasaim" className="font-semibold text-fir">
        Foglalásaim
      </Link>
      <span className="hidden text-stone md:inline">{user.name}</span>
      <form action={logout}>
        <button type="submit" className="btn-quiet py-1.5">
          Kijelentkezés
        </button>
      </form>
    </div>
  );
}
