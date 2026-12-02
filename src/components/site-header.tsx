import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { MobileMenu } from "./mobile-menu";
import { UserNav } from "./user-nav";

const links = [
  ["/#apartmanok", "Apartmanok"],
  ["/#szolgaltatasok", "Szolgáltatások"],
  ["/#velemenyek", "Vélemények"],
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-snow/95 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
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
          className="hidden gap-5 text-[0.98rem] lg:flex"
        >
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="hover:text-fir">
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden lg:block">
          <Suspense fallback={<div className="h-9 w-32" aria-hidden />}>
            <UserNav />
          </Suspense>
        </div>

        <MobileMenu>
          <nav aria-label="Mobil navigáció" className="flex flex-col text-lg">
            {links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="border-b border-line py-3"
              >
                {label}
              </Link>
            ))}
          </nav>
          <Suspense fallback={null}>
            <UserNav stacked />
          </Suspense>
        </MobileMenu>
      </div>
    </header>
  );
}
