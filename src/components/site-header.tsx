import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { UserNav } from "./user-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-snow/95 backdrop-blur">
      <div className="container-page flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/kepek/logo.png"
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 object-contain"
          />
          <span className="font-serif text-xl font-bold text-fir">
            Fritz Apartments
          </span>
        </Link>
        <nav
          aria-label="Fő navigáció"
          className="order-3 flex w-full gap-5 text-[0.98rem] sm:order-none sm:w-auto"
        >
          <Link href="/#apartmanok" className="hover:text-fir">
            Apartmanok
          </Link>
          <Link href="/#szolgaltatasok" className="hover:text-fir">
            Szolgáltatások
          </Link>
          <Link href="/#velemenyek" className="hover:text-fir">
            Vélemények
          </Link>
        </nav>
        <div className="ml-auto">
          <Suspense fallback={<div className="h-9 w-32" aria-hidden />}>
            <UserNav />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
