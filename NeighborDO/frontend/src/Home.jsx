import { useEffect, useState } from "react";
import { Link } from "react-router";
import Header from "./components/Header.jsx";
import { api } from "./api.js";
import { CATEGORIES, formatPrice, inputClass } from "./constants.js";

/* ---------- Ikonok ---------- */

function Icon({ children }) {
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

function JobCard({ job }) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-600">
          {job.category}
        </span>
        {job.duration && (
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600">
            {job.duration}
          </span>
        )}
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
            {formatPrice(job.price)}
          </dd>
        </div>
      </dl>

      <Link
        to={`/tasks/${job.id}`}
        className="w-full cursor-pointer rounded-lg bg-blue-500 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
      >
        Megnézem
      </Link>
    </article>
  );
}

function SectionHeader({ title, linkText }) {
  return (
    <div className="mb-4 flex items-baseline justify-between">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <a href="#" className="text-sm font-medium text-blue-600 hover:underline">
        {linkText}
      </a>
    </div>
  );
}

/* ---------- Oldal ---------- */

export default function Home() {
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [price, setPrice] = useState("");

  // A keresés indításakor mentett szűrők (ezekkel kérdezi a szerver a listát)
  const [applied, setApplied] = useState({});

  const [featured, setFeatured] = useState([]);
  const [result, setResult] = useState({ key: null, data: [], error: false });

  const key = new URLSearchParams(applied).toString();
  const loading = result.key !== key;
  const filtering = key !== "";

  useEffect(() => {
    let off = false;
    api("/api/tasks?limit=3")
      .then((d) => !off && setFeatured(d))
      .catch(() => {});
    return () => {
      off = true;
    };
  }, []);

  useEffect(() => {
    let off = false;
    api(`/api/tasks?${key}`)
      .then((data) => !off && setResult({ key, data, error: false }))
      .catch(() => !off && setResult({ key, data: [], error: true }));
    return () => {
      off = true;
    };
  }, [key]);

  function handleSearch(e) {
    e.preventDefault();
    const f = {};
    if (category) f.category = category;
    if (location.trim()) f.location = location.trim();
    const min = price.replace(/\D/g, "");
    if (min) f.minPrice = min;
    setApplied(f);
  }

  // Szűrés nélkül a kiemeltek nem szerepelnek még egyszer a listában
  const featuredIds = new Set(featured.map((j) => j.id));
  const visibleJobs = filtering
    ? result.data
    : result.data.filter((j) => !featuredIds.has(j.id));

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header />

      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* Hero */}
        <section className="grid gap-8 py-8 lg:grid-cols-[1fr_380px] lg:items-end">
          <div className="max-w-md lg:pb-4">
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
              Keresd meg a szomszédságban a neked való munkát
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">
              Válaszd ki a munkatípust, a helyszínt és az időpontot, majd
              böngészd a szomszédságodban feladott munkákat.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:row-start-1 lg:col-start-2"
          >
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Munkatípus</legend>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => {
                  const active = c === category;
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategory(active ? "" : c)}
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
              <label
                htmlFor="location"
                className="mb-2 block text-sm font-semibold"
              >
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
              <label
                htmlFor="price"
                className="mb-2 block text-sm font-semibold"
              >
                Minimális díjazás
              </label>
              <div className="relative">
                <input
                  id="price"
                  type="text"
                  inputMode="numeric"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Pl.: 2500"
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
              A találatok a szomszédságban élők által feladott nyitott
              munkákat mutatják.
            </p>
          </form>
        </section>

        {/* Kiemelt feladatok */}
        <section className="mt-4">
          <SectionHeader title="Kiemelt feladatok" linkText="További munkák" />
          <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((job) => (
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
          {loading ? (
            <p className="text-sm text-slate-500">Betöltés...</p>
          ) : result.error ? (
            <p className="text-sm text-red-600">
              A feladatok betöltése nem sikerült. Fut a backend?
            </p>
          ) : visibleJobs.length > 0 ? (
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
                onClick={() => {
                  setApplied({});
                  setCategory("");
                  setLocation("");
                  setPrice("");
                }}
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
