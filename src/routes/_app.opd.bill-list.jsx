import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Card, EmptyState } from "@/components/AppShell";
import { Search, Calendar } from "lucide-react";
import { field, StatusBadge, Pager, Th } from "@/components/opd-shared";
import { makeBills, findPatient, calcBill, inr, fmtDate, isoDate } from "@/lib/opd-data";

export const Route = createFileRoute("/_app/opd/bill-list")({
  head: () => ({ meta: [{ title: "Bill List · OPD" }] }),
  component: BillList,
});

const PAGE_SIZE = 6;

function BillList() {
  const [bills] = useState(makeBills);
  const initial = { q: "", from: isoDate(-7), to: isoDate(0) };
  const [form, setForm] = useState(initial);
  const [applied, setApplied] = useState(initial);
  const [page, setPage] = useState(1);

  const q = applied.q.trim().toLowerCase();
  const rows = bills
    .map((b) => ({ ...b, patient: findPatient(b.uhid), ...calcBill(b.services, b.concession) }))
    .filter(
      (b) =>
        (!q || `${b.patient.name} ${b.uhid} ${b.patient.opdNo} ${b.billNo}`.toLowerCase().includes(q)) &&
        (!applied.from || b.date >= applied.from) &&
        (!applied.to || b.date <= applied.to),
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const visible = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const sum = (key) => rows.reduce((a, r) => a + (key === "concession" ? r.concession : r[key]), 0);

  const show = () => {
    setApplied(form);
    setPage(1);
  };
  const reset = () => {
    setForm(initial);
    setApplied(initial);
    setPage(1);
  };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      <PageHeader
        title="Bill List"
        breadcrumb="Patient Management · OPD · Billing"
        description="Search and review processed bills."
      />

      <Card className="p-5 mb-5">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_auto_auto] gap-3 items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              value={form.q}
              onChange={set("q")}
              onKeyDown={(e) => e.key === "Enter" && show()}
              placeholder="Search by patient name / UHID / OPD no. / bill no."
              className={`${field} pl-10`}
            />
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <input type="date" value={form.from} onChange={set("from")} className={`${field} pl-10`} />
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <input type="date" value={form.to} onChange={set("to")} className={`${field} pl-10`} />
          </div>
          <div className="flex gap-2">
            <button onClick={reset} className="px-4 py-2.5 bg-secondary ring-1 ring-border rounded-lg text-sm font-medium">Reset</button>
            <button onClick={show} className="px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Show</button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {[
          ["Bills", rows.length],
          ["Total billed", inr(sum("gross"))],
          ["Concession", inr(sum("concession"))],
          ["Net amount", inr(sum("net"))],
        ].map(([k, v]) => (
          <Card key={k} className="p-4">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{k}</p>
            <p className="text-xl font-semibold mt-1">{v}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex justify-between items-center p-4 border-b border-border">
          <h3 className="font-semibold text-sm">Bill listing</h3>
          <Pager page={safePage} pages={pages} setPage={setPage} />
        </div>
        {visible.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <Th>Bill No.</Th><Th>Date</Th><Th>Patient</Th><Th>UHID</Th><Th>OPD No.</Th><Th>Doctor</Th>
                  <Th right>Total</Th><Th right>Concession</Th><Th right>Net</Th><Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {visible.map((b) => (
                  <tr key={b.billNo} className="border-t border-border hover:bg-muted/60">
                    <td className="p-3 font-semibold">{b.billNo}</td>
                    <td className="p-3">{fmtDate(b.date)}</td>
                    <td className="p-3">{b.patient.name}</td>
                    <td className="p-3 font-mono text-xs">{b.uhid}</td>
                    <td className="p-3 font-mono text-xs">{b.patient.opdNo}</td>
                    <td className="p-3">{b.patient.doctor}</td>
                    <td className="p-3 text-right font-mono">{inr(b.gross)}</td>
                    <td className="p-3 text-right font-mono">{inr(b.concession)}</td>
                    <td className="p-3 text-right font-mono font-semibold">{inr(b.net)}</td>
                    <td className="p-3"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}