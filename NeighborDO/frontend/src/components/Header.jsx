import { Link } from "react-router";
import { Home, Search } from "lucide-react";
import UserMenu from "./UserMenu.jsx";

export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 text-white">
            <Home size={16} />
          </span>
          <span className="text-base font-semibold">NeighborDO</span>
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            to="/"
            aria-label="Keresés"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <Search size={16} />
          </Link>
          <UserMenu />
        </nav>
      </div>
    </header>
  );
}
