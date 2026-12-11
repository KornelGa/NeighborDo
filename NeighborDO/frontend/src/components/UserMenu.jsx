import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";

const ROLE_LABEL = { seeker: "Segítséget keresek", helper: "Segítő" };

export default function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  // Kattintás a menün kívül bezárja
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!user) {
    return (
      <>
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
      </>
    );
  }

  const name = user.name || user.email.split("@")[0];
  const initial = name.charAt(0).toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3 hover:bg-slate-50"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-sm font-semibold text-white">
          {initial}
        </span>
        <span className="hidden text-sm font-medium text-slate-700 sm:block">
          {name}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
          <div className="border-b border-slate-100 px-4 py-2">
            <div className="truncate text-sm font-medium text-slate-900">
              {user.email}
            </div>
            <div className="text-xs text-slate-500">
              {ROLE_LABEL[user.role] || user.role}
            </div>
          </div>
          {user.role === "seeker" && (
            <>
              <Link
                to="/tasks/new"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Új feladat
              </Link>
              <Link
                to="/my-tasks"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Saját feladataim
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              logout();
              setOpen(false);
              navigate("/");
            }}
            className="w-full cursor-pointer px-4 py-2 text-left text-sm text-red-600 hover:bg-slate-50"
          >
            Kijelentkezés
          </button>
        </div>
      )}
    </div>
  );
}
