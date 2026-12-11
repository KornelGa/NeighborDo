import { useState } from "react";
import { useNavigate } from "react-router";
import Header from "../components/Header.jsx";
import { api } from "../api.js";
import { CATEGORIES, inputClass } from "../constants.js";

function Label({ htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">
      {children}
    </label>
  );
}

export default function NewTask() {
  const navigate = useNavigate();
  const [f, setF] = useState({
    title: "",
    category: CATEGORIES[0],
    location: "",
    price: "",
    duration: "",
    date: "",
    time: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const task = await api("/api/tasks", {
        method: "POST",
        body: { ...f, price: Number(f.price.replace(/\s/g, "")) },
      });
      navigate(`/tasks/${task.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold">Új feladat feladása</h1>
        <p className="mt-1 text-sm text-slate-500">
          Írd le, miben kérnél segítséget a szomszédaidtól.
        </p>

        <form
          onSubmit={submit}
          className="mt-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div>
            <Label htmlFor="title">Cím</Label>
            <input
              id="title"
              value={f.title}
              onChange={set("title")}
              maxLength={100}
              placeholder="Pl.: Kert rendbetétele"
              className={inputClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="category">Munkatípus</Label>
              <select
                id="category"
                value={f.category}
                onChange={set("category")}
                className={inputClass}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="location">Helyszín</Label>
              <input
                id="location"
                value={f.location}
                onChange={set("location")}
                maxLength={100}
                placeholder="Kerület, környék"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="price">Díjazás (Ft)</Label>
              <input
                id="price"
                inputMode="numeric"
                value={f.price}
                onChange={set("price")}
                placeholder="Pl.: 3500"
                className={inputClass}
              />
            </div>
            <div>
              <Label htmlFor="duration">Időtartam (nem kötelező)</Label>
              <input
                id="duration"
                value={f.duration}
                onChange={set("duration")}
                maxLength={30}
                placeholder="Pl.: 2 óra"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="date">Dátum (nem kötelező)</Label>
              <input id="date" type="date" value={f.date} onChange={set("date")} className={inputClass} />
            </div>
            <div>
              <Label htmlFor="time">Időpont (nem kötelező)</Label>
              <input id="time" type="time" value={f.time} onChange={set("time")} className={inputClass} />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Leírás</Label>
            <textarea
              id="description"
              rows={5}
              value={f.description}
              onChange={set("description")}
              maxLength={1000}
              placeholder="Részletek, elvárások, megjegyzések..."
              className={inputClass}
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full cursor-pointer rounded-lg bg-blue-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Mentés..." : "Feladat közzététele"}
          </button>
        </form>
      </main>
    </div>
  );
}
