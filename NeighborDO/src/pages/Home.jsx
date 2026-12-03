import { useState } from "react";
import { Link } from "react-router";


const CATEGORIES = [
  "Fűnyírás",
  "Kutyasétáltatás",
  "Bevásárlás",
  "Korrepetálás",
  "Egyéb",
];

const FEATURED_JOBS: Job[] = [
  {
    id: 1,
    category: "Fűnyírás",
    duration: "2 óra",
    title: "Kert rendbetétele Zuglóban",
    description:
      "Fűnyírás, sövényvágás és a kerti hulladék elpakolása egy családi ház udvarán.",
    location: "Zugló",
    price: "4 500 Ft",
  },
  {
    id: 2,
    category: "Kutyasétáltatás",
    duration: "45 perc",
    title: "Esti kutyasétáltatás a Városliget környékén",
    description:
      "Egy idős hölgy kutyáját kell sétáltatni, a lakás előtt lesz az átvétel.",
    location: "Városliget",
    price: "2 500 Ft",
  },
  {
    id: 3,
    category: "Bevásárlás",
    duration: "1 óra",
    title: "Heti bevásárlás a XIII. kerületben",
    description:
      "A listán szereplő élelmiszerek és háztartási termékek beszerzése, majd a lakásba történő elpakolás.",
    location: "XIII. kerület",
    price: "3 000 Ft",
  },
];

const NEIGHBORHOOD_JOBS: Job[] = [
  {
    id: 4,
    category: "Korrepetálás",
    duration: "1,5 óra",
    title: "Matematika korrepetálás egy általános iskolásnak",
    description:
      "Heti rendszerességgel, online vagy személyesen, az alapok megerősítésére fókuszálva.",
    location: "Pasarét",
    price: "5 000 Ft",
  },
  {
    id: 5,
    category: "Egyéb",
    duration: "2 óra",
    title: "Csomagok átvétele és elpakolása",
    description:
      "Hétköznap délután, a postaládában érkező csomagok átvétele és a lakásba történő elhelyezése.",
    location: "Újlipótváros",
    price: "2 800 Ft",
  },
  {
    id: 6,
    category: "Fűnyírás",
    duration: "3 óra",
    title: "Kerti munkák a családi ház udvarán",
    description:
      "Fűnyírás, gyomlálás és kerti hulladék elszállítása egy kisebb udvaron.",
    location: "Rákospalota",
    price: "4 200 Ft",
  },
  {
    id: 7,
    category: "Kutyasétáltatás",
    duration: "30 perc",
    title: "Reggeli kutyasétáltatás a Margit-szigeten",
    description:
      "A munkakezdés előtt egy rövidebb sétára van szükség egy kis termetű kutyának.",
    location: "Margit-sziget",
    price: "2 000 Ft",
  },
  {
    id: 8,
    category: "Bevásárlás",
    duration: "1,5 óra",
    title: "Havi bevásárlás egy idős hölgynek",
    description:
      "A heti listáról történő vásárlás, majd a lakásba történő elpakolás.",
    location: "Óbuda",
    price: "3 500 Ft",
  },
  {
    id: 9,
    category: "Egyéb",
    duration: "3 óra",
    title: "Lakás takarítása és rendrakás",
    description:
      "Általános takarítás, porolás, főzés utáni rendrakás és konyhai munkák.",
    location: "Józsefváros",
    price: "5 500 Ft",
  },
];

/* ---------- Ikonok ---------- */

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const SearchIcon = () => (
  <Icon>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </Icon>
);

const PinIcon = () => (
  <Icon>
    <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </Icon>
);

const ArrowIcon = () => (
  <Icon>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </Icon>
);

const HomeIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m3 11 9-8 9 8" />
    <path d="M5 10v10h14V10" />
  </svg>
);

const CheckIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-3.5 w-3.5 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12 3 3 5-6" />
  </svg>
);

/* ---------- Kisebb komponensek ---------- */

function JobCard({ job }: { job: Job }) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-600">
          {job.category}
        </span>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600">
          {job.duration}
        </span>
      </div>

      <div>
        <h3 className="text-base font-semibold leading-snug text-slate-900">
          {job.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
          {job.description}
        </p>
      </div>

      <dl className="mt-1 flex justify-between border-t border-slate-100 pt-3 text-xs">
        <div>
          <dt className="text-slate-400">Helyszín</dt>
          <dd className="mt-0.5 font-semibold text-slate-800">
            {job.location}
          </dd>
        </div>
        <div className="text-right">
          <dt className="text-slate-400">Díjazás</dt>
          <dd className="mt-0.5 font-semibold text-slate-800">
            {job.price}
          </dd>
        </div>
      </dl>

      <button
        type="button"
        className="w-full cursor-pointer rounded-lg bg-blue-500 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
      >
        Megnézem
      </button>
    </article>
  );
}

function SectionHeader({
  title,
  linkText,
}: {
  title: string;
  linkText: string;
}) {
  return (
    <div className="mb-4 flex items-baseline justify-between">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <a
        href="#"
        className="text-sm font-medium text-blue-600 hover:underline"
      >
        {linkText}
      </a>
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-2 focus:outline-blue-500/30";

/* ---------- Oldal ---------- */

export default function Home() {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [price, setPrice] = useState("");

  // A keresés indításakor mentett szűrő (csak ezután szűrjük a listát)
  const [applied, setApplied] = useState<{
    category: string;
    location: string;
  } | null>(null);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    setApplied({ category, location: location.trim().toLowerCase() });
  }

  const visibleJobs = applied
    ? NEIGHBORHOOD_JOBS.filter(
        (job) =>
          job.category === applied.category &&
          job.location.toLowerCase().includes(applied.location),
      )
    : NEIGHBORHOOD_JOBS;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Fejléc */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 text-white">
              <HomeIcon />
            </span>
            <span className="text-base font-semibold">NeighborDO</span>
          </Link>

          <nav className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Keresés"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              <SearchIcon />
            </button>
            <Link
              to="/login"
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Bejelentkezés
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-blue-500 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-600"
            >
              Regisztráció
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* Hero */}
        <section className="grid gap-8 py-8 lg:grid-cols-[1fr_380px] lg:items-end">
          <div className="max-w-md lg:pb-4">
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
              Keresd meg a szomszédságban a neked való munkát
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">
              Válaszd ki a munkatípust, a helyszínt és az időpontot, majd
              böngészd a fiktív mintafeladatokat. A keresési eredmények a
              szomszédságban élő segítségkérők fiktív mintafeladatait
              jelenítik meg.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:row-start-1 lg:col-start-2"
          >
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">
                Munkatípus
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => {
                  const active = c === category;
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategory(c)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "border-blue-500 bg-blue-500 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label htmlFor="location" className="mb-2 block text-sm font-semibold">
                Helyszín
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-blue-500">
                  <PinIcon />
                </span>
                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Írd be a környéket, utcát vagy kerületet"
                  className={`${inputClass} pl-9`}
                />
              </div>
            </div>

            <div>
              <span className="mb-2 block text-sm font-semibold">Időpont</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="date" className="sr-only">
                    Dátum
                  </label>
                  <input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="time" className="sr-only">
                    Időpont
                  </label>
                  <input
                    id="time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="price" className="mb-2 block text-sm font-semibold">
                Felajánlott díjazás
              </label>
              <div className="relative">
                <input
                  id="price"
                  type="text"
                  inputMode="numeric"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Pl.: 2 500 Ft / óra"
                  className={`${inputClass} pr-10`}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  Ft
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
              >
                Keresés indítása
                <ArrowIcon />
              </button>
              <button
                type="button"
                className="w-full cursor-pointer rounded-lg border border-slate-200 bg-slate-50 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Mentés későbbre
              </button>
            </div>

            <p className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-500">
              <span className="mt-px text-emerald-500">
                <CheckIcon />
              </span>
              A keresési eredmények a szomszédságban élő segítségkérők fiktív
              mintafeladatait jelenítik meg.
            </p>
          </form>
        </section>

        {/* Kiemelt feladatok */}
        <section className="mt-4">
          <SectionHeader title="Kiemelt feladatok" linkText="További munkák" />
          <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURED_JOBS.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </section>

        {/* Munkák a szomszédságban */}
        <section className="mt-10">
          <SectionHeader
            title="Munkák a szomszédságban"
            linkText="Összes munka"
          />
          {visibleJobs.length > 0 ? (
            <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
              {visibleJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                Nincs találat erre a keresésre.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Próbálj másik munkatípust vagy helyszínt megadni.
              </p>
              <button
                type="button"
                onClick={() => setApplied(null)}
                className="mt-4 cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Szűrők törlése
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}