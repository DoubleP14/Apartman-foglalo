import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { RatingSummary, Stars } from "@/components/stars";
import { getApartments, getLatestReviews } from "@/lib/data";
import { capacityLabel, formatPrice } from "@/lib/format";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Apartments />
      <Services />
      <Reviews />
    </>
  );
}

function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <Image
        src="/kepek/hatter.jpg"
        alt="A Haus Bergblick téli estén, kivilágított erkélyekkel"
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-fir-dark/85 via-fir-dark/55 to-transparent" />
      <div className="container-page flex min-h-[calc(100svh-4rem)] flex-col justify-end pt-32 pb-14 text-white">
        <h1 className="max-w-3xl text-5xl font-bold sm:text-7xl">
          Haus Bergblick
        </h1>
        <p className="mt-4 max-w-xl text-lg text-white/90">
          Apartmanok a karintiai Hermagorban, kilátással a Gail-völgy hegyeire.
          Kert, terasz, grillező, ingyenes wifi és saját parkoló, magyar
          házigazdákkal.
        </p>
        <div className="mt-8">
          <Link href="#apartmanok" className="btn-light px-6 py-3 text-lg">
            Apartmanok és árak
          </Link>
        </div>
      </div>
    </section>
  );
}

async function Apartments() {
  const rows = await getApartments();

  return (
    <section id="apartmanok" className="container-page scroll-mt-16 pt-20">
      <h2 className="text-4xl font-bold text-fir">Apartmanok</h2>
      <p className="mt-2 max-w-2xl text-stone">
        Az árak egy éjszakára, az egész apartmanra értendők, és tartalmazzák a
        svédasztalos reggelit.
      </p>

      <div className="mt-10 space-y-14">
        {rows.map(({ apartment: a, avgRating, reviewCount }, i) => (
          <article
            key={a.id}
            className="grid items-center gap-6 md:grid-cols-2 md:gap-12"
          >
            {/* A gomb ugyanide visz, ezért billentyűzettel elég egyszer megállni. */}
            <Link
              href={`/apartmanok/${a.id}`}
              tabIndex={-1}
              aria-hidden
              className={`group relative aspect-[4/3] overflow-hidden rounded-lg ${i % 2 ? "md:order-2" : ""}`}
            >
              <Image
                src={a.image}
                alt={a.name}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
            </Link>
            <div>
              <h3 className="text-3xl font-bold">{a.name}</h3>
              <div className="mt-2">
                <RatingSummary avg={avgRating} count={reviewCount} />
              </div>
              <p className="mt-4 max-w-prose">{a.description}</p>
              <dl className="mt-5 grid max-w-sm grid-cols-2 gap-x-6 gap-y-2">
                <dt className="text-stone">Alapterület</dt>
                <dd>{a.sizeM2} m²</dd>
                <dt className="text-stone">Ágyak</dt>
                <dd>{a.beds}</dd>
                <dt className="text-stone">Férőhely</dt>
                <dd>{capacityLabel(a.maxAdults, a.maxChildren)}</dd>
              </dl>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <p>
                  <span className="font-serif text-2xl font-bold text-wood">
                    {formatPrice(a.pricePerNight)}
                  </span>{" "}
                  <span className="text-stone">/ éjszaka</span>
                </p>
                <Link href={`/apartmanok/${a.id}`} className="btn">
                  Időpont választása
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

const inTheHouse = [
  [
    "Reggeli",
    "Svédasztalos, 7 és 11 óra között. Előzetes egyeztetéssel glutén- és laktózmentes étkezést is biztosítunk.",
  ],
  [
    "Az apartmanban",
    "Teljesen felszerelt konyha, kávéfőző, síkképernyős tévé, saját fürdőszoba zuhanyzóval és hajszárítóval.",
  ],
  [
    "Közös terek",
    "Társalgó konyhával, ahol nagyobb társaság is elfér. Vízforraló, tea és mikrohullámú sütő egész nap elérhető.",
  ],
  ["Sítároló", "A földszinten."],
  ["Takarítás", "Rendszeres és alapos."],
] as const;

const distances = [
  ["Terra Mystica bánya", 26],
  ["Villacher Alpenarena", 44],
  ["Klagenfurti repülőtér", 85],
] as const;

function Services() {
  return (
    <section
      id="szolgaltatasok"
      className="mt-24 scroll-mt-16 bg-fir-soft py-20"
    >
      <div className="container-page">
        <h2 className="text-4xl font-bold text-fir">Szolgáltatások</h2>
        <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <h3 className="text-2xl font-bold">A házban</h3>
            <dl className="mt-5 grid gap-x-8 sm:grid-cols-[9rem_1fr] sm:gap-y-4">
              {inTheHouse.map(([term, text]) => (
                <Fragment key={term}>
                  <dt className="font-semibold">{term}</dt>
                  <dd className="mb-4 max-w-prose sm:mb-0">{text}</dd>
                </Fragment>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="text-2xl font-bold">A környéken</h3>
            <p className="mt-5">
              Túrázni, síelni és kerékpározni is lehet, kerékpárt a háznál
              kölcsönözhetsz.
            </p>
            <dl className="mt-5 border-t border-fir/25">
              {distances.map(([place, km]) => (
                <div
                  key={place}
                  className="flex items-baseline justify-between gap-4 border-b border-fir/25 py-2.5"
                >
                  <dt>{place}</dt>
                  <dd className="font-serif text-xl font-bold whitespace-nowrap text-fir">
                    {km} km
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

async function Reviews() {
  const reviews = await getLatestReviews(6);
  if (reviews.length === 0) return null;

  return (
    // A negatív margó a lábléc felső margóját tünteti el, hogy a kép odáig érjen.
    <section
      id="velemenyek"
      className="relative isolate -mb-24 scroll-mt-16 overflow-hidden py-20"
    >
      <Image
        src="/kepek/vendeg-hatter.jpg"
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-ink/60" />
      <div className="container-page">
        <h2 className="text-4xl font-bold text-white">Rólunk mondták</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.id} className="flex flex-col rounded-lg bg-paper p-6 sm:p-7">
              <Stars value={r.rating} />
              <blockquote className="mt-3 flex-1">
                <p className="font-serif text-xl font-bold">{r.title}</p>
                <p className="mt-2 text-stone">{r.body}</p>
              </blockquote>
              <figcaption className="mt-4">
                <span className="font-semibold">{r.author}</span>
                <span className="text-stone">, {r.apartmentName}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
