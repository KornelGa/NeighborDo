import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ChevronRight, MessageCircle } from "lucide-react";
import Header from "../components/Header.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api.js";
import { STATUS_LABEL, STATUS_STYLE, formatPrice } from "../constants.js";

const FLEXIBLE = "Rugalmas, egyeztetés szerint";

function whenText(task) {
  if (!task.date && !task.time) return FLEXIBLE;
  const day = task.date
    ? new Date(`${task.date}T00:00:00`).toLocaleDateString("hu-HU", {
        month: "long",
        day: "numeric",
      })
    : null;
  return [day, task.time].filter(Boolean).join(", ");
}

// az SQLite CURRENT_TIMESTAMP UTC-ben, "YYYY-MM-DD HH:MM:SS" formában jön
function memberSince(since) {
  if (!since) return null;
  const d = new Date(`${since.replace(" ", "T")}Z`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("hu-HU", { year: "numeric", month: "long" });
}

function Card({ title, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      {title && <h2 className="text-base font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

function Fact({ label, children }) {
  return (
    <div>
      <dt className="text-xs text-slate-400">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold">{children}</dd>
    </div>
  );
}

const outlineBtn =
  "w-full cursor-pointer rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50";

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
      const updated = await api(`/api/tasks/${id}`, {
        method: "PATCH",
        body: { status },
      });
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

  const since = task && memberSince(task.owner.since);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {loading && <p className="text-sm text-slate-500">Betöltés...</p>}
        {!loading && error && (
          <>
            <Link
              to="/"
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              ← Vissza a feladatokhoz
            </Link>
            <p className="mt-6 text-sm text-red-600">{error}</p>
          </>
        )}

        {!loading && task && (
          <>
            <nav
              aria-label="Navigációs út"
              className="flex flex-wrap items-center gap-1 text-xs text-slate-500"
            >
              <Link to="/" className="hover:text-blue-600 hover:underline">
                Feladatok
              </Link>
              <ChevronRight size={12} aria-hidden="true" />
              <span>{task.location}</span>
              <ChevronRight size={12} aria-hidden="true" />
              <span className="text-slate-700">Feladat részletei</span>
            </nav>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-600">
                {task.category}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLE[task.status]}`}
              >
                {STATUS_LABEL[task.status]}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold leading-snug sm:text-3xl">
              {task.title}
            </h1>

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
              {/* bal oszlop */}
              <div className="flex flex-col gap-4">
                <Card title="Feladat részletei">
                  <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                    <Fact label="Időtartam">
                      {task.duration
                        ? `Kb. ${task.duration}`
                        : "Egyeztetés szerint"}
                    </Fact>
                    <Fact label="Időpont">{whenText(task)}</Fact>
                    <Fact label="Helyszín">{task.location}</Fact>
                    <Fact label="Díjazás">
                      {formatPrice(task.price)} összesen
                    </Fact>
                  </dl>
                </Card>

                <Card title="A feladatról">
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {task.description ||
                      "A feladó nem adott meg részletesebb leírást."}
                  </p>
                </Card>
              </div>

              {/* jobb oszlop */}
              <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
                <Card>
                  <p className="text-xs text-slate-500">
                    A feladó javasolt díjazása
                  </p>
                  <p className="mt-1 text-3xl font-bold">
                    {formatPrice(task.price)}
                  </p>
                  <p className="text-xs text-slate-500">a teljes feladatért</p>

                  <dl className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4">
                    <Fact label="Mikor">{whenText(task)}</Fact>
                    <Fact label="Hol">{task.location}</Fact>
                  </dl>

                  {actionError && (
                    <p className="mt-4 text-sm text-red-600">{actionError}</p>
                  )}

                  <div className="mt-5 flex flex-col gap-2">
                    {isOwner && task.status === "open" && (
                      <>
                        <button
                          type="button"
                          onClick={() => setStatus("done")}
                          className="w-full cursor-pointer rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-600"
                        >
                          Kész
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatus("cancelled")}
                          className={outlineBtn}
                        >
                          Lemondom
                        </button>
                      </>
                    )}
                    {isOwner && task.status === "cancelled" && (
                      <button
                        type="button"
                        onClick={() => setStatus("open")}
                        className={outlineBtn}
                      >
                        Újranyitás
                      </button>
                    )}
                    {isOwner && (
                      <button
                        type="button"
                        onClick={remove}
                        className="w-full cursor-pointer rounded-lg px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        Törlés
                      </button>
                    )}

                    {!isOwner && task.status !== "open" && (
                      <p className="text-center text-sm text-slate-500">
                        Erre a feladatra már nem lehet jelentkezni.
                      </p>
                    )}

                    {!isOwner && task.status === "open" && !user && (
                      <Link
                        to="/login"
                        className="w-full rounded-lg bg-blue-500 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-blue-600"
                      >
                        Jelentkezz be a jelentkezéshez
                      </Link>
                    )}

                    {!isOwner &&
                      task.status === "open" &&
                      user?.role === "helper" && (
                        <>
                          <button
                            type="button"
                            disabled
                            className="w-full cursor-not-allowed rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white opacity-60"
                          >
                            Jelentkezem
                          </button>
                          <p className="text-center text-xs text-slate-500">
                            A jelentkezés hamarosan elérhető lesz.
                          </p>
                        </>
                      )}
                  </div>
                </Card>

                <Card title="A feladat kiírója">
                  <div className="mt-4 flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-base font-semibold text-blue-600"
                    >
                      {task.owner.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {task.owner.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {since ? `Tag ${since} óta` : "NeighborDO-tag"}
                      </p>
                    </div>
                  </div>
                  {!isOwner && (
                    <button
                      type="button"
                      disabled
                      title="Az üzenetküldés hamarosan elérhető"
                      className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 opacity-60"
                    >
                      <MessageCircle size={16} aria-hidden="true" />
                      Üzenet írása
                    </button>
                  )}
                </Card>
              </aside>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
