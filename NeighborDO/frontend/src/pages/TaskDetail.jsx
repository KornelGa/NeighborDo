import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Header from "../components/Header.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api.js";
import { STATUS_LABEL, STATUS_STYLE, formatPrice } from "../constants.js";

export default function TaskDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  // a lekérés eredménye az id-hoz kötve: ha az id változik, újra "töltés" állapot
  const [state, setState] = useState({ id: null, task: null, error: "" });
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let off = false;
    api(`/api/tasks/${id}`)
      .then((task) => !off && setState({ id, task, error: "" }))
      .catch((e) => !off && setState({ id, task: null, error: e.message }));
    return () => {
      off = true;
    };
  }, [id]);

  const loading = state.id !== id;
  const { task, error } = state;
  const isOwner = user && task && task.owner.id === user.id;

  async function setStatus(status) {
    setActionError("");
    try {
      const updated = await api(`/api/tasks/${id}`, { method: "PATCH", body: { status } });
      setState({ id, task: updated, error: "" });
    } catch (e) {
      setActionError(e.message);
    }
  }

  async function remove() {
    if (!window.confirm("Biztosan törlöd ezt a feladatot?")) return;
    setActionError("");
    try {
      await api(`/api/tasks/${id}`, { method: "DELETE" });
      navigate("/my-tasks", { replace: true });
    } catch (e) {
      setActionError(e.message);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <Link to="/" className="text-sm font-medium text-blue-600 hover:underline">
          ← Vissza a feladatokhoz
        </Link>

        {loading && <p className="mt-6 text-sm text-slate-500">Betöltés...</p>}
        {!loading && error && (
          <p className="mt-6 text-sm text-red-600">{error}</p>
        )}

        {!loading && task && (
          <article className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-600">
                {task.category}
              </span>
              {task.duration && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600">
                  {task.duration}
                </span>
              )}
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLE[task.status]}`}>
                {STATUS_LABEL[task.status]}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold leading-snug">{task.title}</h1>
            {task.description && (
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {task.description}
              </p>
            )}

            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-xs text-slate-400">Helyszín</dt>
                <dd className="mt-0.5 font-semibold">{task.location}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Díjazás</dt>
                <dd className="mt-0.5 font-semibold">{formatPrice(task.price)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Időpont</dt>
                <dd className="mt-0.5 font-semibold">
                  {task.date || task.time
                    ? [task.date, task.time].filter(Boolean).join(" ")
                    : "Egyeztetés szerint"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Feladó</dt>
                <dd className="mt-0.5 font-semibold">{task.owner.name}</dd>
              </div>
            </dl>

            {actionError && <p className="mt-4 text-sm text-red-600">{actionError}</p>}

            {isOwner && (
              <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                {task.status === "open" && (
                  <>
                    <button
                      type="button"
                      onClick={() => setStatus("done")}
                      className="cursor-pointer rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
                    >
                      Kész
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus("cancelled")}
                      className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Lemondom
                    </button>
                  </>
                )}
                {task.status === "cancelled" && (
                  <button
                    type="button"
                    onClick={() => setStatus("open")}
                    className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Újranyitás
                  </button>
                )}
                <button
                  type="button"
                  onClick={remove}
                  className="ml-auto cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Törlés
                </button>
              </div>
            )}

            {!isOwner && user?.role === "helper" && task.status === "open" && (
              <div className="mt-6 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled
                  className="w-full cursor-not-allowed rounded-lg bg-blue-500 py-3 text-sm font-semibold text-white opacity-60"
                >
                  Jelentkezem (hamarosan)
                </button>
              </div>
            )}
          </article>
        )}
      </main>
    </div>
  );
}
