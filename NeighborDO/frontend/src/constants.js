export const CATEGORIES = [
  "Fűnyírás",
  "Kutyasétáltatás",
  "Bevásárlás",
  "Korrepetálás",
  "Egyéb",
];

export const STATUS_LABEL = {
  open: "Nyitott",
  assigned: "Vállalva",
  done: "Kész",
  cancelled: "Lemondva",
};

export const STATUS_STYLE = {
  open: "bg-emerald-50 text-emerald-600",
  assigned: "bg-blue-50 text-blue-600",
  done: "bg-slate-100 text-slate-600",
  cancelled: "bg-red-50 text-red-600",
};

export const formatPrice = (n) => `${Number(n).toLocaleString("hu-HU")} Ft`;

export const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-2 focus:outline-blue-500/30";
