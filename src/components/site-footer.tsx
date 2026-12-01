import { Mail, MapPin, Phone } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-fir-dark text-white/85">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr]">
        <div className="max-w-md">
          <p className="font-serif text-2xl font-bold text-white">
            Fritz Apartments
          </p>
          <p className="mt-2">
            Haus Bergblick, Hermagor. Családias szálláshely a Gail-völgyben,
            magyar házigazdákkal.
          </p>
        </div>
        <address className="space-y-2 not-italic">
          <p className="flex gap-2.5">
            <MapPin aria-hidden className="mt-1 h-4 w-4 shrink-0" />
            Hermagor, Ausztria
          </p>
          <p className="flex gap-2.5">
            <Phone aria-hidden className="mt-1 h-4 w-4 shrink-0" />
            <a href="tel:+36200000000" className="hover:text-white">
              +36 20 000 0000
            </a>
          </p>
          <p className="flex gap-2.5">
            <Mail aria-hidden className="mt-1 h-4 w-4 shrink-0" />
            <a href="mailto:info@fritz.test" className="hover:text-white">
              info@fritz.test
            </a>
          </p>
        </address>
      </div>
    </footer>
  );
}
