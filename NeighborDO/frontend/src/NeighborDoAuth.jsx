import { useState } from "react";
import {
  Mail,
  Lock,
  ArrowRight,
  Home,
  Users,
  HeartHandshake,
  ShieldCheck,
  Hammer,
} from "lucide-react";

import { useNavigate } from "react-router";
import { useAuth } from "./context/AuthContext.jsx";

const BLUE = "#3b82f6";

async function post(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Hiba történt.");
  return data;
}

function Msg({ error, ok }) {
  if (!error && !ok) return null;
  return (
    <p
      className={`text-xs mb-2 ${error ? "text-red-600" : "text-emerald-600"}`}
    >
      {error || ok}
    </p>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2 mb-6">
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center text-white"
        style={{ background: BLUE }}
      >
        <Home size={16} />
      </div>
      <span className="font-semibold text-slate-900">NeighborDO</span>
    </div>
  );
}

function Field({
  label,
  icon: Icon = Mail,
  type = "text",
  placeholder,
  value,
  onChange,
}) {
  return (
    <label className="block mb-3">
      <span className="block text-xs font-semibold text-slate-800 mb-1">
        {label}
      </span>
      <span className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-blue-300">
        <Icon size={14} className="text-slate-400" />
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full text-sm outline-none bg-transparent placeholder:text-slate-400"
        />
      </span>
    </label>
  );
}

function PrimaryButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center justify-center gap-2 text-white text-sm font-medium rounded-lg py-2.5 hover:opacity-90 transition"
      style={{ background: BLUE }}
    >
      {children} <ArrowRight size={14} />
    </button>
  );
}

function GhostButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg py-2.5 mt-2 hover:bg-slate-50 transition"
    >
      {children}
    </button>
  );
}

function Terms() {
  return (
    <p className="flex gap-2 text-[11px] leading-snug text-slate-500 mt-4">
      <ShieldCheck size={14} className="shrink-0 text-emerald-500 mt-0.5" />
      <span>
        A folytatással elfogadod az Általános Szerződési Feltételeket és az
        Adatkezelési Tájékoztatót.
      </span>
    </p>
  );
}

function Login({ goRegister }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState({});

  const submit = async () => {
    setMsg({});
    try {
      const data = await post("/api/login", { email, password: pw });

      // Bejelentkezett felhasználó mentése (a navbar ez alapján vált)
      login(data.user, data.token);

      // Átirányítás a Home oldalra (a Vissza gomb nem viszi vissza a loginra)
      navigate("/", { replace: true });
    } catch (e) {
      setMsg({ error: e.message });
    }
  };
  return (
    <>
      <h1 className="text-3xl font-bold text-slate-900">Bejelentkezés</h1>
      <p className="text-sm text-slate-500 mt-2 mb-5 max-w-sm">
        Lépj be a fiókodba, hogy segítséget kérhess a szomszédaidtól vagy
        segíthess nekik.
      </p>
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
        <Field
          label="E-mail cím"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="pelda@email.hu"
        />
        <Field
          label="Jelszó"
          icon={Lock}
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="••••••••"
        />
        <Msg {...msg} />
        <PrimaryButton onClick={submit}>Bejelentkezés</PrimaryButton>
        <GhostButton onClick={goRegister}>Regisztrálj</GhostButton>
        <Terms />
      </div>
    </>
  );
}

function Register({ goLogin }) {
  const [role, setRole] = useState("seeker");
  const [f, setF] = useState({ name: "", email: "", pw: "", pw2: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const [msg, setMsg] = useState({});
  const submit = async () => {
    if (f.pw !== f.pw2) return setMsg({ error: "A két jelszó nem egyezik." });
    try {
      await post("/api/register", {
        name: f.name,
        email: f.email,
        password: f.pw,
        role,
      });
      setMsg({ ok: "Sikeres regisztráció! Most már bejelentkezhetsz." });
    } catch (e) {
      setMsg({ error: e.message });
    }
  };
  const roles = [
    {
      id: "seeker",
      title: "Segítséget keresek",
      sub: "Feladatot adok fel",
      icon: Users,
    },
    {
      id: "helper",
      title: "Segíteni szeretnék",
      sub: "Feladatot vállalok",
      icon: Hammer,
    },
  ];
  return (
    <>
      <h1 className="text-3xl font-bold text-slate-900">Regisztráció</h1>
      <p className="text-sm text-slate-500 mt-2 mb-5 max-w-sm">
        Hozd létre a fiókodat, és találj segítséget vagy segíts a környékeden
        élőknek.
      </p>
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
        <span className="block text-xs font-semibold text-slate-800 mb-1">
          Szerepkör
        </span>
        <div className="grid grid-cols-2 gap-2 mb-3">
          {roles.map(({ id, title, sub, icon: Icon }) => {
            const active = role === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setRole(id)}
                className={`text-left rounded-lg p-3 border transition ${
                  active
                    ? "text-white border-transparent"
                    : "bg-white text-slate-800 border-slate-200"
                }`}
                style={active ? { background: BLUE } : undefined}
              >
                <Icon size={14} />
                <div className="text-xs font-semibold mt-1">{title}</div>
                <div
                  className={`text-[11px] ${active ? "text-blue-100" : "text-slate-500"}`}
                >
                  {sub}
                </div>
              </button>
            );
          })}
        </div>
        <Field
          label="Név"
          icon={Users}
          value={f.name}
          onChange={set("name")}
          placeholder="Pl.: Kovács Anna"
        />
        <Field
          label="E-mail cím"
          value={f.email}
          onChange={set("email")}
          placeholder="pelda@email.hu"
        />
        <Field
          label="Jelszó"
          icon={Lock}
          type="password"
          value={f.pw}
          onChange={set("pw")}
          placeholder="Legalább 8 karakter"
        />
        <Field
          label="Jelszó megerősítése"
          icon={Lock}
          type="password"
          value={f.pw2}
          onChange={set("pw2")}
          placeholder="Jelszó újra"
        />
        <Msg {...msg} />
        <PrimaryButton onClick={submit}>Regisztráció</PrimaryButton>
        <GhostButton onClick={goLogin}>Már van fiókom</GhostButton>
        <Terms />
      </div>
    </>
  );
}

function Benefits() {
  const items = [
    {
      icon: Users,
      title: "Helyi közösség",
      text: "Segítség a közvetlen szomszédaidtól.",
    },
    {
      icon: HeartHandshake,
      title: "Egyszerű segítség",
      text: "Kérj vagy vállalj feladatot pár kattintással.",
    },
    {
      icon: ShieldCheck,
      title: "Biztonságos",
      text: "Ellenőrzött profilok és értékelések.",
    },
  ];
  return (
    <div className="flex flex-col items-center">
      {
        <img
          src="/assets/family.png"
          alt="Szomszédok együtt kertészkednek"
          className="w-72 h-72 rounded-full object-cover"
        />
      }

      <h2 className="mt-6 text-sm font-semibold text-slate-900">
        Miért jó a NeighborDO?
      </h2>
      <div className="grid grid-cols-3 gap-2 mt-3 max-w-sm">
        {items.map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="bg-white border border-slate-200 rounded-lg p-2.5"
          >
            <Icon size={14} style={{ color: BLUE }} />
            <div className="text-[11px] font-semibold text-slate-900 mt-1">
              {title}
            </div>
            <div className="text-[10px] text-slate-500 leading-snug">
              {text}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function NeighborDoAuth({ initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6">
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-10 items-center">
        <div className="max-w-md w-full mx-auto">
          <Logo />
          {mode === "login" ? (
            <Login goRegister={() => setMode("register")} />
          ) : (
            <Register goLogin={() => setMode("login")} />
          )}
        </div>
        <Benefits />
      </div>
    </div>
  );
}
