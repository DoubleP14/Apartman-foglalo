import "dotenv/config";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import { db, schema } from "../src/db";
import { addDays, toIsoDate } from "../src/lib/dates";

/**
 * Feltölti az adatbázist a régi (PHP-s) záródolgozat adataival, plusz egy
 * admin felhasználóval. Minden futtatáskor törli és újraépíti a tartalmat.
 */
async function main() {
  const password = process.env.SEED_DEMO_PASSWORD;
  if (!password) {
    throw new Error(
      "Hiányzik a SEED_DEMO_PASSWORD. Másold le a .env.example fájlt .env néven, és adj meg benne egy saját jelszót.",
    );
  }

  await db.execute(
    sql`truncate table reviews, bookings, sessions, apartments, users restart identity cascade`,
  );

  const passwordHash = await bcrypt.hash(password, 12);

  const [elek, misi] = await db
    .insert(schema.users)
    .values([
      {
        name: "Teszt Elek",
        email: "tesztelek@teszt.hu",
        phone: "+36 20 555 9999",
        passwordHash,
      },
      {
        name: "Próba Mihály",
        email: "probamisi@teszt.hu",
        phone: "+36 30 333 4444",
        passwordHash,
      },
      {
        name: "Fritz Admin",
        email: "admin@fritz.test",
        phone: "+36 20 000 0000",
        passwordHash,
        role: "admin",
      },
    ])
    .returning();

  const [a1, a2, a3] = await db
    .insert(schema.apartments)
    .values([
      {
        name: "Egy hálószobás apartman",
        image: "/kepek/szoba1.jpg",
        sizeM2: 42,
        pricePerNight: 38935,
        rooms: 2,
        beds: 4,
        maxAdults: 3,
        maxChildren: 1,
        description:
          "Hálószoba 3 egyszemélyes ággyal, a nappaliban kanapéágy. Teljesen felszerelt konyha, saját fürdőszoba zuhanyzóval.",
      },
      {
        name: "Erkélyes apartman",
        image: "/kepek/szoba2.jpg",
        sizeM2: 26,
        pricePerNight: 32445,
        rooms: 1,
        beds: 1,
        maxAdults: 2,
        maxChildren: 0,
        description:
          "Egy nagy franciaágy, erkély és terasz, hangszigetelt szoba. Ideális választás pároknak.",
      },
      {
        name: "Két hálószobás apartman",
        image: "/kepek/szoba3.jpg",
        sizeM2: 62,
        pricePerNight: 47585,
        rooms: 2,
        beds: 5,
        maxAdults: 2,
        maxChildren: 1,
        description:
          "Első hálószoba 3 egyszemélyes ággyal, a második egy nagy franciaággyal. Tágas nappali, felszerelt konyha.",
      },
    ])
    .returning();

  const nights = (from: string, to: string) =>
    Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

  const past = await db
    .insert(schema.bookings)
    .values([
      {
        userId: elek.id,
        apartmentId: a1.id,
        checkIn: "2023-03-18",
        checkOut: "2023-03-21",
        adults: 2,
        children: 1,
        totalPrice: nights("2023-03-18", "2023-03-21") * a1.pricePerNight,
        note: "Délután 14 órakor érkeznénk.",
      },
      {
        userId: misi.id,
        apartmentId: a2.id,
        checkIn: "2023-03-21",
        checkOut: "2023-03-24",
        adults: 2,
        children: 0,
        totalPrice: nights("2023-03-21", "2023-03-24") * a2.pricePerNight,
        note: "Nem kérünk reggelit.",
      },
      {
        userId: elek.id,
        apartmentId: a3.id,
        checkIn: "2023-03-24",
        checkOut: "2023-03-27",
        adults: 2,
        children: 1,
        totalPrice: nights("2023-03-24", "2023-03-27") * a3.pricePerNight,
        note: "Tej- és laktózmentes reggelit szeretnénk.",
      },
    ])
    .returning();

  // Egy jövőbeli foglalás, hogy a foglalt időszakok listája ne legyen üres.
  const today = toIsoDate(new Date());
  await db.insert(schema.bookings).values({
    userId: misi.id,
    apartmentId: a1.id,
    checkIn: addDays(today, 10),
    checkOut: addDays(today, 14),
    adults: 2,
    children: 0,
    totalPrice: 4 * a1.pricePerNight,
  });

  await db.insert(schema.reviews).values([
    {
      userId: elek.id,
      apartmentId: a1.id,
      bookingId: past[0].id,
      rating: 5,
      title: "Imádtuk",
      body: "A szállás csendes, békés környezetben található, a teraszról gyönyörű panoráma nyílik a környező hegyekre. A földszinten sítároló és közösségi helyiség is van. A házigazdák nagyon kedvesek, még kirándulási tippeket is adtak. Biztosan visszatérünk!",
      createdAt: new Date("2023-03-22T10:00:00Z"),
    },
    {
      userId: misi.id,
      apartmentId: a2.id,
      bookingId: past[1].id,
      rating: 4,
      title: "Kényelmes szálláshely",
      body: "Barátságos, mindenben segítő magyar szállásadók, gyönyörű környezet, kifogástalan szállás. Túrázásra, fürdésre, pihenésre egyaránt jó kiindulópont. Étterem, üzlet pár perc sétára.",
      createdAt: new Date("2023-03-25T10:00:00Z"),
    },
    {
      userId: elek.id,
      apartmentId: a3.id,
      bookingId: past[2].id,
      rating: 5,
      title: "Szép környék",
      body: "Tágas, modern, tiszta, jól felszerelt apartman kényelmes bútorokkal és terasszal. Boltok 3 percre, a sífelvonó 10 perc autóval. Welcome drinkkel és rétessel fogadtak az első este.",
      createdAt: new Date("2023-03-28T10:00:00Z"),
    },
  ]);

  console.log("Seed kész: 3 felhasználó, 3 apartman, 4 foglalás, 3 értékelés.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
