import { useEffect, useState } from "react";
import { Link } from "react-router";
import Header from "../components/Header.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api.js";
import { STATUS_LABEL, STATUS_STYLE, formatPrice } from "../constants.js";

const ACTIVE = ["open", "assigned"];

const FILTERS = [
  { key: "all", label: "Összes", test: () => true },
  { key: "active", label: "Aktív", test: (t) => ACTIVE.includes(t.status) },
  { key: "closed", label: "Lezárt", test: (t) => !ACTIVE.includes(t.status) },
];

function whenShort(t) {
  if (!t.date && !t.time) return "Egyeztetés szerint";
  const day = t.date
    ? new Date(`${t.date}T00:00:00`).toLocaleDateString("hu-HU", {
        month: "long",
        day: "numeric",
      })
    : null;
  return [day, t.time].filter(Boolean).join(", ");
}

function Stat({ label, value, hint }) {
  return (
    <div className="px-5 py-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      <p className="text-xs text-slate-400">{hint}</p>
    </div>
  );
}

function TaskCard({ t }) {
  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 font-semibold leading-snug">{t.title}</h3>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLE[t.status]}`}
        >
          {STATUS_LABEL[t.status]}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-600">
          {t.category}
        </span>
        <span>
          {[whenShort(t), t.duration, formatPrice(t.price)]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
      {t.description && (
        <p className="mt-2 line-clamp-1 text-sm text-slate-500">
          {t.description}
        </p>
      )}
      <Link
        to={`/tasks/${t.id}`}
        className="mt-4 block rounded-lg border border-slate-200 py-2 text-center text-sm font-medium text-slate-800 hover:bg-slate-50"
      >
        Megnyitás
      </Link>
    </li>
  );
}

export default function MyTasks() {
  const { user } = useAuth();
  const [result, setResult] = useState(null); // { tasks } | { error }
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    let off = false;
    api("/api/my/tasks")
      .then((tasks) => !off && setResult({ tasks }))
      .catch((e) => !off && setResult({ error: e.message }));
    return () => {
      off = true;
    };
  }, []);

  const name = user?.name || user?.email?.split("@")[0] || "";
  const tasks = result?.tasks ?? [];
  const count = (status) => tasks.filter((t) => t.status === status).length;
  const active = FILTERS.find((f) => f.key === filter);
  const visible = tasks.filter(active.test);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Szia, {name}!</h1>
            <p className="mt-1 text-sm text-slate-500">
              Kövesd itt a feladataidat és a szomszédsági jelentkezéseket.
            </p>
          </div>
          <Link
            to="/tasks/new"
            className="rounded-lg bg-blue-500 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-600"
          >
            Új feladat
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:grid-cols-4 sm:divide-x [&>*:nth-child(-n+2)]:border-b [&>*:nth-child(-n+2)]:border-slate-200 sm:[&>*:nth-child(-n+2)]:border-b-0">
          <Stat
            label="Aktív feladataim"
            value={count("open")}
            hint="nyitott, jelentkezőre vár"
          />
          <Stat label="Folyamatban" value={count("assigned")} hint="vállalva" />
          <Stat label="Kész" value={count("done")} hint="lezárt feladat" />
          <Stat
            label="Lemondva"
            value={count("cancelled")}
            hint="újranyitható"
          />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section>
            <h2 className="text-lg font-bold">Saját feladataim</h2>

            <div
              role="tablist"
              aria-label="Szűrés állapot szerint"
              className="mt-3 flex flex-wrap gap-2"
            >
              {FILTERS.map((f) => {
                const n = tasks.filter(f.test).length;
                const on = f.key === filter;
                return (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setFilter(f.key)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium ${
                      on
                        ? "bg-blue-500 text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {f.label} · {n}
                  </button>
                );
              })}
            </div>

            {!result && (
              <p className="mt-6 text-sm text-slate-500">Betöltés...</p>
            )}
            {result?.error && (
              <p className="mt-6 text-sm text-red-600">{result.error}</p>
            )}

            {result?.tasks && tasks.length === 0 && (
              <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <p className="text-sm font-medium text-slate-700">
                  Még nincs feladatod.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Add fel az elsőt, és a szomszédaid jelentkezhetnek rá.
                </p>
              </div>
            )}

            {tasks.length > 0 && visible.length === 0 && (
              <p className="mt-6 text-sm text-slate-500">
                Ebben a szűrőben nincs feladat.
              </p>
            )}

            {visible.length > 0 && (
              <ul className="mt-4 flex flex-col gap-4">
                {visible.map((t) => (
                  <TaskCard key={t.id} t={t} />
                ))}
              </ul>
            )}
          </section>

          <aside className="lg:sticky lg:top-6 lg:self-start">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-base font-semibold">
                Hasznos következő lépések
              </h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
                <li>
                  Add meg az időpontot és a díjat, így hamarabb jelentkeznek rá.
                </li>
                <li>Ha elkészült a munka, jelöld késznek a feladatot.</li>
                <li>
                  A már nem aktuális feladatot lemondhatod, és később
                  újranyithatod.
                </li>
              </ul>
              <Link
                to="/tasks/new"
                className="mt-5 block rounded-lg bg-blue-500 py-2.5 text-center text-sm font-semibold text-white hover:bg-blue-600"
              >
                Új feladat felvétele
              </Link>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
