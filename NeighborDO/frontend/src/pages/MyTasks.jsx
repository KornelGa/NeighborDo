import { useEffect, useState } from "react";
import { Link } from "react-router";
import Header from "../components/Header.jsx";
import { api } from "../api.js";
import { STATUS_LABEL, STATUS_STYLE, formatPrice } from "../constants.js";

export default function MyTasks() {
  const [result, setResult] = useState(null); // { tasks } | { error }

  useEffect(() => {
    let off = false;
    api("/api/my/tasks")
      .then((tasks) => !off && setResult({ tasks }))
      .catch((e) => !off && setResult({ error: e.message }));
    return () => {
      off = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Saját feladataim</h1>
          <Link
            to="/tasks/new"
            className="rounded-lg bg-blue-500 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-600"
          >
            Új feladat
          </Link>
        </div>

        {!result && <p className="mt-6 text-sm text-slate-500">Betöltés...</p>}
        {result?.error && <p className="mt-6 text-sm text-red-600">{result.error}</p>}

        {result?.tasks?.length === 0 && (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-700">Még nincs feladatod.</p>
            <p className="mt-1 text-sm text-slate-500">
              Add fel az elsőt, és a szomszédaid jelentkezhetnek rá.
            </p>
          </div>
        )}

        {result?.tasks?.length > 0 && (
          <ul className="mt-6 flex flex-col gap-3">
            {result.tasks.map((t) => (
              <li key={t.id}>
                <Link
                  to={`/tasks/${t.id}`}
                  className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-blue-300"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{t.title}</div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {t.category} · {t.location} · {formatPrice(t.price)}
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLE[t.status]}`}>
                    {STATUS_LABEL[t.status]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
