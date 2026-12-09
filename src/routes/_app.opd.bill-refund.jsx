import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Card, EmptyState } from "@/components/AppShell";
import { Calendar } from "lucide-react";
import { field, PatientSearch, PatientMeta, StatusBadge, Pager, Th } from "@/components/opd-shared";
import { makeBills, calcBill, lineNet, inr, fmtDate, isoDate } from "@/lib/opd-data";

export const Route = createFileRoute("/_app/opd/bill-refund")({
  head: () => ({ meta: [{ title: "Bill Refund · OPD" }] }),
  component: BillRefund,
});

const PAGE_SIZE = 4;

function BillRefund() {
  const [bills, setBills] = useState(makeBills);
  const [mode, setMode] = useState("bill");
  const [patient, setPatient] = useState(null);
  const [range, setRange] = useState({ from: isoDate(-30), to: isoDate(0) });
  const [searchKey, setSearchKey] = useState(0); // bumps PatientSearch to clear it on reset
  const [page, setPage] = useState(1);
  const [billNo, setBillNo] = useState(null);
  const [picked, setPicked] = useState([]); // service indexes (service-wise mode)
  const [msg, setMsg] = useState(null);

  const list = patient
    ? bills.filter((b) => b.uhid === patient.uhid && b.date >= range.from && b.date <= range.to)
    : [];
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const visible = list.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const bill = bills.find((b) => b.billNo === billNo);

  // Lines that will be refunded
  const refundable = bill ? bill.services.map((s, i) => ({ s, i })).filter((x) => !x.s.refunded) : [];
  const chosen = mode === "bill" ? refundable : refundable.filter((x) => picked.includes(x.i));
  const refundAmount = bill ? chosen.reduce((a, x) => a + lineNet(bill, x.s), 0) : 0;

  const reset = () => {
    setPatient(null);
    setBillNo(null);
    setPicked([]);
    setMsg(null);
    setPage(1);
    setSearchKey((k) => k + 1);
    setRange({ from: isoDate(-30), to: isoDate(0) });
  };

  const choosePatient = (p) => {
    setPatient(p);
    setBillNo(null);
    setPicked([]);
    setMsg(null);
    setPage(1);
  };

  const refund = () => {
    if (!bill || chosen.length === 0) return;
    const idx = chosen.map((x) => x.i);
    setBills((all) =>
      all.map((b) => {
        if (b.billNo !== bill.billNo) return b;
        const services = b.services.map((s, i) => (idx.includes(i) ? { ...s, refunded: true } : s));
        const status = services.every((s) => s.refunded) ? "Refunded" : "Partially Refunded";
        return { ...b, services, status };
      }),
    );
    setMsg(`Refunded ${inr(refundAmount)} against bill ${bill.billNo}.`);
    setPicked([]);
  };

  const toggle = (i) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      <PageHeader title="Bill Refund" breadcrumb="Patient Management · OPD · Billing" />

      <Card className="p-5 mb-5">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_auto_auto_auto] gap-3 items-center">
          <PatientSearch key={searchKey} onSelect={choosePatient} />
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <input type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} className={`${field} pl-10`} />
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <input type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} className={`${field} pl-10`} />
          </div>
          <div className="inline-flex p-1 bg-secondary rounded-lg">
            {[["bill", "Bill Wise"], ["service", "Service Wise"]].map(([k, label]) => (
              <button
                key={k}
                onClick={() => { setMode(k); setPicked([]); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${mode === k ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <button onClick={reset} className="px-4 py-2.5 bg-secondary ring-1 ring-border rounded-lg text-sm">Reset</button>
        </div>
      </Card>

      <Card className="p-5 mb-5">
        <PatientMeta
          pairs={[
            ["UHID", patient?.uhid ?? "—"],
            ["Contact", patient?.mobile ?? "—"],
            ["Doctor", patient?.doctor ?? "—"],
            ["Outstanding Amt", patient ? inr(patient.outstanding) : "—"],
          ]}
        />
      </Card>

      {msg && <div className="mb-5 rounded-lg bg-success/10 px-4 py-3 text-sm text-success">{msg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="p-5">
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-border">
            <h3 className="font-semibold text-sm">Bills</h3>
            <Pager page={safePage} pages={pages} setPage={setPage} />
          </div>
          {visible.length === 0 ? (
            <EmptyState
              title={patient ? "No bills in this range" : "No data available"}
              description={patient ? "Try widening the date range." : "Search for a patient to see their bills."}
            />
          ) : (
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr><Th></Th><Th>Bill No.</Th><Th>Date</Th><Th right>Net</Th><Th>Status</Th></tr>
              </thead>
              <tbody>
                {visible.map((b) => (
                  <tr
                    key={b.billNo}
                    onClick={() => { setBillNo(b.billNo); setPicked([]); setMsg(null); }}
                    className={`border-t border-border cursor-pointer hover:bg-muted/60 ${billNo === b.billNo ? "bg-primary/5" : ""}`}
                  >
                    <td className="p-3"><input type="radio" readOnly checked={billNo === b.billNo} /></td>
                    <td className="p-3 font-semibold">{b.billNo}</td>
                    <td className="p-3">{fmtDate(b.date)}</td>
                    <td className="p-3 text-right font-mono">{inr(calcBill(b.services, b.concession).net)}</td>
                    <td className="p-3"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <Card className="p-5 ring-warning/20">
          <div className="mb-4 pb-3 border-b border-border">
            <h3 className="font-semibold text-sm">Services{bill ? ` · ${bill.billNo}` : ""}</h3>
          </div>
          {!bill ? (
            <div className="grid place-items-center py-16 text-muted-foreground text-sm">Please select a bill to view services</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr><Th></Th><Th>Service</Th><Th right>Qty</Th><Th right>Refund value</Th><Th>State</Th></tr>
              </thead>
              <tbody>
                {bill.services.map((s, i) => (
                  <tr key={i} className="border-t border-border">
                    <td className="p-3">
                      <input
                        type="checkbox"
                        disabled={s.refunded || mode === "bill"}
                        checked={mode === "bill" ? !s.refunded : picked.includes(i)}
                        onChange={() => toggle(i)}
                      />
                    </td>
                    <td className="p-3">{s.name}</td>
                    <td className="p-3 text-right">{s.qty}</td>
                    <td className="p-3 text-right font-mono">{inr(lineNet(bill, s))}</td>
                    <td className="p-3">{s.refunded ? <StatusBadge status="Refunded" /> : <span className="text-xs text-muted-foreground">Billed</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      <div className="flex items-center justify-end gap-4">
        <span className="text-sm text-muted-foreground">
          Refund amount <b className="text-foreground">{inr(refundAmount)}</b>
        </span>
        <button onClick={reset} className="px-5 py-2.5 bg-secondary ring-1 ring-border rounded-lg text-sm font-medium">Reset</button>
        <button
          onClick={refund}
          disabled={chosen.length === 0}
          className="px-5 py-2.5 bg-warning/20 ring-1 ring-warning/30 text-warning rounded-lg text-sm font-medium hover:bg-warning/30 disabled:opacity-40"
        >
          Refund
        </button>
      </div>
    </div>
  );
}