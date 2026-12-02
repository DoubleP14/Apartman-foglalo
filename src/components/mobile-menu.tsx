"use client";

import { Menu, X } from "lucide-react";
import { useRef } from "react";

/**
 * Jobbról beúszó menü. A natív <dialog> adja a fókuszkezelést, az Esc-et és
 * azt, hogy a háttér ne legyen kattintható.
 */
export function MobileMenu({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  return (
    <div className="ml-auto lg:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
        className="btn-quiet py-1.5"
      >
        <Menu aria-hidden className="h-5 w-5" /> Menü
      </button>
      <dialog
        ref={ref}
        aria-label="Menü"
        onClick={(e) => {
          // Háttérre, linkre vagy gombra kattintva bezárul.
          const target = e.target as Element;
          if (target === ref.current || target.closest("a, button")) {
            ref.current?.close();
          }
        }}
        className="m-0 ml-auto h-dvh max-h-none w-80 max-w-[85vw] bg-snow text-ink transition-transform duration-300 backdrop:bg-ink/60 starting:open:translate-x-full"
      >
        <div className="flex min-h-full flex-col gap-6 p-5">
          <button
            type="button"
            aria-label="Menü bezárása"
            className="-m-2 self-end p-2 text-fir"
          >
            <X aria-hidden className="h-6 w-6" />
          </button>
          {children}
        </div>
      </dialog>
    </div>
  );
}
