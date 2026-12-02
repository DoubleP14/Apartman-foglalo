import { BedDouble, Bike, Sofa, Utensils } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { RatingSummary, Stars } from "@/components/stars";
import { getApartments, getLatestReviews } from "@/lib/data";
import { formatPrice } from "@/lib/format";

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
        <p className="text-lg text-white/85">Hermagor, Karintia</p>
        <h1 className="mt-1 max-w-3xl text-5xl font-bold sm:text-7xl">
          Haus Bergblick
        </h1>
        <p className="mt-4 max-w-xl text-lg text-white/90">
          Apartmanok kilátással a Gail-völgy hegyeire. Kert, terasz, grillező,
          ingyenes wifi és saját parkoló, magyar házigazdákkal.
        </p>
        <div className="mt-8">
          <Link href="#apartmanok" className="btn px-6 py-3 text-lg">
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
    <section id="apartmanok" className="container-page scroll-mt-20 pt-20">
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
            <div
              className={`group relative aspect-[4/3] overflow-hidden rounded-lg ${i % 2 ? "md:order-2" : ""}`}
            >
              <Image
                src={a.image}
                alt={a.name}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
            </div>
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
                <dd>
                  {a.maxAdults} felnőtt
                  {a.maxChildren > 0 ? ` + ${a.maxChildren} gyermek` : ""}
                </dd>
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

const services = [
  {
    icon: Utensils,
    title: "Reggeli és étkezés",
    text: "Svédasztalos reggeli 7 és 11 óra között. Előzetes egyeztetéssel glutén- és laktózmentes étkezést is biztosítunk. Vízforraló, tea és mikrohullámú sütő egész nap elérhető.",
  },
  {
    icon: Bike,
    title: "Túrázás, síelés, kerékpár",
    text: "Kerékpárt a háznál kölcsönözhetsz. A Terra Mystica bánya 26 km, a Villacher Alpenarena 44 km, a klagenfurti repülőtér 85 km.",
  },
  {
    icon: Sofa,
    title: "Felszereltség",
    text: "Minden apartmanban teljesen felszerelt konyha, kávéfőző, síkképernyős tévé, saját fürdőszoba zuhanyzóval és hajszárítóval.",
  },
  {
    icon: BedDouble,
    title: "Takarítás",
    text: "Rendszeres, alapos takarítás. A közös társalgóban konyha és hely nagyobb társaságnak is, a földszinten sítároló.",
  },
];

function Services() {
  return (
    <section
      id="szolgaltatasok"
      className="mt-24 scroll-mt-20 bg-fir-soft py-20"
    >
      <div className="container-page">
        <h2 className="text-4xl font-bold text-fir">Szolgáltatások</h2>
        <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {services.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4">
              <Icon
                aria-hidden
                className="mt-1 h-7 w-7 shrink-0 text-fir"
                strokeWidth={1.6}
              />
              <div>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-1.5 text-stone">{text}</p>
              </div>
            </div>
          ))}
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
            <figure key={r.id} className="flex flex-col bg-paper p-6 sm:p-7">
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
