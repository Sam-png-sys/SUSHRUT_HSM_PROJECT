import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, Card, EmptyState } from "@/components/AppShell";
import { Receipt, ClipboardList, ListOrdered, HelpCircle, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { field, PatientSearch, Th } from "@/components/opd-shared";
import { PATIENTS, SERVICES, AUTHORITIES, calcBill, inr } from "@/lib/opd-data";

export const Route = createFileRoute("/_app/opd/bill")({
  head: () => ({ meta: [{ title: "OPD Billing" }] }),
  component: BillPage,
});

const emptyEntry = { query: "", service: null, qty: 1, doctor: "" };

function BillPage() {
  const [patient, setPatient] = useState(null);
  const [searchKey, setSearchKey] = useState(0);
  const [showVisits, setShowVisits] = useState(false);
  const [entry, setEntry] = useState(emptyEntry);
  const [openList, setOpenList] = useState(false);
  const [lines, setLines] = useState([]);
  const [pay, setPay] = useState({ concession: "", authority: "", note: "", mode: "Cash" });
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  const concession = Math.max(Number(pay.concession) || 0, 0);
  const totals = calcBill(lines, concession);
  const matches = SERVICES.filter((s) => s.name.toLowerCase().includes(entry.query.toLowerCase()));
  const lineTotal = entry.service ? entry.service.price * (Number(entry.qty) || 0) : 0;

  const choose = (p) => {
    setPatient(p);
    setEntry({ ...emptyEntry, doctor: p.doctor });
    setLines([]);
    setReceipt(null);
    setError("");
    setShowVisits(false);
  };

  const resetAll = () => {
    setPatient(null);
    setSearchKey((k) => k + 1);
    setEntry(emptyEntry);
    setLines([]);
    setPay({ concession: "", authority: "", note: "", mode: "Cash" });
    setReceipt(null);
    setError("");
  };

  const addService = () => {
    const qty = Number(entry.qty);
    if (!patient || !entry.service || qty < 1) return;
    setLines((l) => [...l, { ...entry.service, qty, doctor: entry.doctor || patient.doctor }]);
    setEntry({ ...emptyEntry, doctor: patient.doctor });
  };

  const payNow = () => {
    if (!patient) return setError("Select a patient first.");
    if (lines.length === 0) return setError("Add at least one service.");
    if (concession > totals.gross) return setError("Concession cannot exceed the billed amount.");
    if (concession > 0 && !pay.authority) return setError("Select the concession authority.");
    setError("");
    setReceipt({ billNo: `B-${Date.now().toString().slice(-6)}`, net: totals.net, mode: pay.mode });
  };

  const meta = [
    ["Doctor name", patient?.doctor ?? "—"],
    ["UHID", patient?.uhid ?? "—"],
    ["OPD No.", patient?.opdNo ?? "—"],
    ["Department", patient?.department ?? "—"],
    ["Tariff", patient?.tariff ?? "—"],
    ["Patient type", patient?.type ?? "—"],
    ["Company", patient?.company ?? "—"],
    ["Billing status", receipt ? "Billed" : (patient?.billingStatus ?? "—")],
    ["Age / Gender", patient ? `${patient.age} / ${patient.gender}` : "— / —"],
  ];

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      <PageHeader
        title="OPD Billing"
        breadcrumb="Patient Management · OPD"
        action={
          <div className="flex gap-2">
            <button
              onClick={() => setShowVisits((v) => !v)}
              className="px-4 py-2 bg-card ring-1 ring-border rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-muted"
            >
              <ClipboardList className="size-4" /> Visit Patients
            </button>
            <Link to="/opd/bill-list" className="px-4 py-2 bg-card ring-1 ring-border rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-muted">
              <ListOrdered className="size-4" /> Bill List
            </Link>
          </div>
        }
      />

      {showVisits && (
        <Card className="p-3 mb-5">
          <p className="px-2 pb-2 text-xs font-medium text-muted-foreground">Today's visits. Click a patient to bill.</p>
          <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-4">
            {PATIENTS.map((p) => (
              <button key={p.uhid} onClick={() => choose(p)} className="flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-muted">
                <span className="font-medium">{p.name}</span>
                <span className="text-xs text-muted-foreground">{p.visitTime}</span>
              </button>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-5 mb-5"><PatientSearch key={searchKey} big onSelect={choose} /></Card>

      <Card className="p-5 mb-6">
        <div className="flex items-center gap-4">
          <div className="size-14 shrink-0 rounded-full bg-secondary ring-1 ring-border grid place-items-center text-muted-foreground">
            {patient ? <span className="font-semibold text-primary">{patient.name.split(" ").map((w) => w[0]).join("")}</span> : <HelpCircle className="size-6" />}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-2 flex-1 text-xs">
            {meta.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <span className="text-muted-foreground">{k}</span>
                <span className="font-mono text-right">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add services */}
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center gap-2 mb-5">
            <Receipt className="size-4 text-primary" />
            <h3 className="font-semibold">Add Services</h3>
          </div>

          {!patient && (
            <div className="p-3 rounded-lg bg-warning/10 ring-1 ring-warning/20 text-warning text-xs mb-5">
              Please select a patient to search and add services.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
            <div className="relative">
              <input
                disabled={!patient}
                value={entry.query}
                onChange={(e) => { setEntry({ ...entry, query: e.target.value, service: null }); setOpenList(true); }}
                onFocus={() => setOpenList(true)}
                onBlur={() => setTimeout(() => setOpenList(false), 120)}
                placeholder="Search by service name"
                className={field}
              />
              {openList && patient && (
                <div className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border bg-card shadow-lg">
                  {matches.length === 0 && <p className="px-3 py-3 text-sm text-muted-foreground">No service found.</p>}
                  {matches.map((s) => (
                    <button
                      key={s.name}
                      onMouseDown={() => { setEntry({ ...entry, query: s.name, service: s }); setOpenList(false); }}
                      className="flex w-full justify-between px-3 py-2 text-left text-sm hover:bg-muted"
                    >
                      <span>{s.name}</span>
                      <span className="font-mono text-xs text-muted-foreground">{inr(s.price)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <input
              disabled={!patient}
              type="number"
              min="1"
              value={entry.qty}
              onChange={(e) => setEntry({ ...entry, qty: e.target.value })}
              placeholder="Quantity"
              className={field}
            />
          </div>
          <div className="grid grid-cols-3 gap-2 mb-3">
            <input readOnly value={entry.service ? inr(entry.service.price) : ""} placeholder="Price" className={`${field} bg-secondary`} />
            <input
              disabled={!patient}
              value={entry.doctor}
              onChange={(e) => setEntry({ ...entry, doctor: e.target.value })}
              placeholder="Doctor"
              className={field}
            />
            <input readOnly value={entry.service ? inr(lineTotal) : ""} placeholder="Total Amount" className={`${field} bg-secondary`} />
          </div>
          <button
            onClick={addService}
            disabled={!patient || !entry.service || Number(entry.qty) < 1}
            className="w-full py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-40"
          >
            <Plus className="size-4" /> Add Service
          </button>

          <div className="mt-6">
            {lines.length === 0 ? (
              <EmptyState description="No services added yet." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-xs text-muted-foreground">
                    <tr><Th>Service</Th><Th>Doctor</Th><Th right>Qty</Th><Th right>Price</Th><Th right>Tax</Th><Th right>Amount</Th><Th></Th></tr>
                  </thead>
                  <tbody>
                    {lines.map((l, i) => (
                      <tr key={i} className="border-t border-border">
                        <td className="p-3">{l.name}</td>
                        <td className="p-3">{l.doctor}</td>
                        <td className="p-3 text-right">{l.qty}</td>
                        <td className="p-3 text-right font-mono">{inr(l.price)}</td>
                        <td className="p-3 text-right text-xs text-muted-foreground">{l.tax}%</td>
                        <td className="p-3 text-right font-mono font-semibold">{inr(l.qty * l.price)}</td>
                        <td className="p-3 text-right">
                          <button onClick={() => setLines((x) => x.filter((_, j) => j !== i))} className="p-1 text-muted-foreground hover:text-warning">
                            <Trash2 className="size-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Card>

        {/* Payment */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-5">
            <Receipt className="size-4 text-primary" />
            <h3 className="font-semibold">Payment Details</h3>
          </div>

          {receipt ? (
            <div className="text-center py-6">
              <CheckCircle2 className="size-10 text-success mx-auto mb-3" />
              <p className="font-semibold">Payment received</p>
              <p className="text-sm text-muted-foreground mt-1">
                Bill {receipt.billNo} · {inr(receipt.net)} via {receipt.mode}
              </p>
              <button onClick={resetAll} className="mt-5 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium">
                New Bill
              </button>
            </div>
          ) : (
            <>
              <div className="bg-background ring-1 ring-border rounded-lg p-4 space-y-3 mb-5 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Total Billed Amount</span><span className="font-mono">{inr(totals.total)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Concession Amount</span><span className="font-mono">{inr(concession)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Tax Amount</span><span className="font-mono">{inr(totals.tax)}</span></div>
                <div className="flex justify-between items-center pt-2 border-t border-border">
                  <span className="text-muted-foreground">Apply Concession</span>
                  <input
                    type="number"
                    min="0"
                    value={pay.concession}
                    onChange={(e) => setPay({ ...pay, concession: e.target.value })}
                    className="w-24 bg-secondary rounded-md px-2 py-1 text-right text-xs font-mono outline-none"
                  />
                </div>
                <div className="flex justify-between text-base font-semibold pt-2 border-t border-border">
                  <span>Net Amount To Pay</span>
                  <span className="font-mono text-primary">{inr(totals.net)}</span>
                </div>
              </div>

              <select value={pay.authority} onChange={(e) => setPay({ ...pay, authority: e.target.value })} className={`${field} mb-3`}>
                <option value="">Concession authority</option>
                {AUTHORITIES.map((a) => <option key={a}>{a}</option>)}
              </select>
              <select value={pay.mode} onChange={(e) => setPay({ ...pay, mode: e.target.value })} className={`${field} mb-3`}>
                {["Cash", "UPI", "Card"].map((m) => <option key={m}>{m}</option>)}
              </select>
              <textarea
                value={pay.note}
                onChange={(e) => setPay({ ...pay, note: e.target.value })}
                placeholder="Billing Note / Concession Remark"
                rows={3}
                className={`${field} mb-4`}
              />

              {error && <p className="mb-3 text-xs text-warning">{error}</p>}

              <div className="grid grid-cols-2 gap-2">
                <button onClick={resetAll} className="py-2.5 bg-secondary ring-1 ring-border rounded-lg text-sm font-medium hover:bg-muted">Reset</button>
                <button onClick={payNow} className="py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:brightness-110">Pay</button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}