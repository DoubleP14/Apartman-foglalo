# Fritz Apartments

Szállásfoglaló oldal a hermagori „Haus Bergblick” apartmanházhoz. A 2023-as
PHP + MySQL technikumi záródolgozatom modern újraírása.

## Funkciók

- Apartmanok listája árakkal, férőhellyel és átlagos értékeléssel
- Regisztráció és bejelentkezés (bcrypt jelszó-hash, adatbázisban tárolt munkamenet, httpOnly cookie)
- Foglalás élő árkalkulációval és foglalt időszakokkal
  - ütközésvizsgálat tranzakcióban, az apartman sorának zárolásával (két párhuzamos kérés sem foglalhatja le ugyanazt az időpontot)
  - férőhely, múltbeli dátum és maximális hossz ellenőrzése a szerveren
- Saját foglalások listája, lemondás az érkezés előtti napig
- Értékelés csak lezárult tartózkodás után, foglalásonként egyszer
- Admin felület (`/admin`): foglalások szűrése és lemondása a vendég elérhetőségével, apartmanok létrehozása, szerkesztése és elrejtése

## Technológia

| Terület       | Eszköz                                                       |
| ------------- | ------------------------------------------------------------ |
| Keretrendszer | Next.js 16 (App Router, Server Actions, Cache Components)    |
| Nyelv         | TypeScript                                                   |
| Adatbázis     | PostgreSQL 17 + Drizzle ORM, migrációkkal                    |
| Validáció     | Zod (ugyanaz a séma a szerveren)                             |
| Stílus        | Tailwind CSS 4                                               |
| Tesztek       | Vitest (foglalási szabályok)                                 |

## Indítás helyben

Kell hozzá: Node.js 20+, Docker Desktop.

```bash
npm install
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
                              # majd írj be egy saját SEED_DEMO_PASSWORD értéket
docker compose up -d          # PostgreSQL a 5433-as porton
npm run db:setup              # migrációk + demo adatok
npm run dev                   # http://localhost:3000
```

Demo fiókok (a jelszó az, amit a `.env` fájlban `SEED_DEMO_PASSWORD` néven megadtál):

- `tesztelek@teszt.hu`, `probamisi@teszt.hu` (vendég)
- `admin@fritz.test` (admin)

A `npm run db:seed` bármikor visszaállítja az adatbázist a kiinduló állapotra.

## Parancsok

| Parancs               | Mit csinál                                   |
| --------------------- | -------------------------------------------- |
| `npm run dev`         | fejlesztői szerver                           |
| `npm run build`       | éles build                                   |
| `npm test`            | unit tesztek                                 |
| `npm run typecheck`   | TypeScript ellenőrzés                        |
| `npm run db:generate` | új migráció a séma változásai alapján        |
| `npm run db:migrate`  | migrációk futtatása                          |
| `npm run db:studio`   | Drizzle Studio (adatbázis böngésző)          |

## Mi változott a PHP-s verzióhoz képest

| Régi                                              | Új                                                     |
| ------------------------------------------------- | ------------------------------------------------------ |
| SQL lekérdezések string-összefűzéssel (SQL injection) | paraméterezett lekérdezések Drizzle-lel            |
| jelszavak sima szövegként                         | bcrypt hash                                            |
| kimenet escape-elés nélkül (XSS)                  | React automatikus escape-elés                          |
| csak az érkezés napját vizsgálta ütközésre        | teljes intervallum-átfedés, tranzakcióban             |
| minden mező `varchar`, dátum unix timestampként   | típusos oszlopok, `date`, idegen kulcsok, CHECK-ek     |
| MyISAM                                            | PostgreSQL tranzakciókkal                              |

## Projekt felépítése

```
src/
  app/                 oldalak és szerver-műveletek (actions/)
  components/          közös UI elemek
  db/                  Drizzle séma és kapcsolat
  lib/                 auth, adatlekérések, dátumok, foglalási szabályok
drizzle/               SQL migrációk
scripts/               migrate és seed
```
