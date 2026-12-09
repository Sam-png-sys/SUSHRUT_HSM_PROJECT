import { useState } from "react";
import { Search, User, ChevronLeft, ChevronRight } from "lucide-react";
import { searchPatients } from "@/lib/opd-data";

export const field =
  "w-full bg-background ring-1 ring-border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-primary/40";

const STATUS = {
  Paid: "bg-success/10 text-success",
  Pending: "bg-warning/10 text-warning",
  Refunded: "bg-primary/10 text-primary",
  "Partially Refunded": "bg-warning/10 text-warning",
};

export function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${STATUS[status] || "bg-secondary"}`}>
      {status}
    </span>
  );
}

// Search box with a dropdown of matching patients
export function PatientSearch({ onSelect, placeholder = "Search by patient name / UHID / OPD no.", big }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const results = searchPatients(q);

  const pick = (p) => {
    onSelect(p);
    setQ(p.name);
    setOpen(false);
  };

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => e.key === "Enter" && results[0] && pick(results[0])}
        placeholder={placeholder}
        className={`${field} pl-10 ${big ? "py-3" : ""}`}
      />
      {open && q.trim() && (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border bg-card shadow-lg">
          {results.length === 0 && <p className="px-3 py-3 text-sm text-muted-foreground">No patient found.</p>}
          {results.map((p) => (
            <button
              key={p.uhid}
              onMouseDown={() => pick(p)}
              className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-muted"
            >
              <span className="font-medium">{p.name}</span>
              <span className="text-xs text-muted-foreground">
                {p.uhid} · {p.opdNo} · {p.mobile}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Avatar + label/value grid
export function PatientMeta({ pairs, cols = "md:grid-cols-4" }) {
  const empty = pairs.every(([, v]) => v === "—");
  return (
    <div className="flex items-center gap-4">
      <div className="size-12 shrink-0 rounded-full bg-secondary ring-1 ring-border grid place-items-center">
        <User className={`size-5 ${empty ? "text-muted-foreground" : "text-primary"}`} />
      </div>
      <div className={`grid grid-cols-2 ${cols} gap-x-8 gap-y-2 flex-1 text-xs`}>
        {pairs.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <span className="text-muted-foreground">{k}</span>
            <span className="font-mono text-right">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Pager({ page, pages, setPage }) {
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="p-1 rounded hover:bg-muted disabled:opacity-30">
        <ChevronLeft className="size-3.5" />
      </button>
      <span>
        {page} / {pages}
      </span>
      <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="p-1 rounded hover:bg-muted disabled:opacity-30">
        <ChevronRight className="size-3.5" />
      </button>
    </div>
  );
}

export function Th({ children, right }) {
  return <th className={`p-3 font-medium ${right ? "text-right" : "text-left"}`}>{children}</th>;
}