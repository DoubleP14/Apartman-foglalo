import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-4xl font-bold text-fir">Ez az oldal nem létezik</h1>
      <p className="mt-3 text-stone">
        Lehet, hogy elírtad a címet, vagy az oldal már nem elérhető.
      </p>
      <Link href="/" className="btn mt-6">
        Vissza a kezdőlapra
      </Link>
    </div>
  );
}
