import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, Card, EmptyState } from "@/components/AppShell";
import { ListOrdered } from "lucide-react";
import { field, PatientSearch, PatientMeta, StatusBadge, Pager, Th } from "@/components/opd-shared";
import { makeBills, calcBill, inr, fmtDate, AUTHORITIES } from "@/lib/opd-data";

export const Route = createFileRoute("/_app/opd/bill-concession")({
  head: () => ({ meta: [{ title: "Bill Concession · OPD" }] }),
  component: BillConcession,
});

const PAGE_SIZE = 5;
const blank = { type: "amount", value: "", authority: "", remark: "" };

function BillConcession() {
  const [bills, setBills] = useState(makeBills);
  const [patient, setPatient] = useState(null);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState(null);

  const rows = patient
    ? bills.filter((b) => b.uhid === patient.uhid).map((b) => ({ ...b, ...calcBill(b.services, b.concession) }))
    : [];
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const visible = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const bill = rows.find((b) => b.billNo === selected);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const value = Number(form.value) || 0;
  const amount = form.type === "percent" ? (bill ? (bill.gross * value) / 100 : 0) : value;

  const choosePatient = (p) => {
    setPatient(p);
    setPage(1);
    setSelected(null);
    setMsg(null);
  };

  const apply = () => {
    if (!bill) return;
    if (amount <= 0) return setMsg({ ok: false, text: "Enter a concession greater than zero." });
    if (amount > bill.gross) return setMsg({ ok: false, text: "Concession cannot exceed the bill amount." });
    if (!form.authority) return setMsg({ ok: false, text: "Select the concession authority." });
    setBills((list) =>
      list.map((b) => (b.billNo === bill.billNo ? { ...b, concession: Math.round(amount * 100) / 100 } : b)),
    );
    setMsg({ ok: true, text: `Concession of ${inr(amount)} applied to ${bill.billNo}.` });
    setSelected(null);
    setForm(blank);
  };

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      <PageHeader
        title="Bill Concession"
        breadcrumb="Patient Management · OPD · Billing"
        action={
          <Link to="/opd/bill-list" className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium flex items-center gap-2 hover:brightness-110">
            <ListOrdered className="size-4" /> Bill List
          </Link>
        }
      />

      <Card className="p-5 mb-5"><PatientSearch big onSelect={choosePatient} /></Card>

      <Card className="p-5 mb-5">
        <PatientMeta
          pairs={[
            ["Name", patient?.name ?? "—"],
            ["UHID", patient?.uhid ?? "—"],
            ["Gender", patient?.gender ?? "—"],
            ["Mobile", patient?.mobile ?? "—"],
          ]}
        />
      </Card>

      {msg && (
        <div className={`mb-5 rounded-lg px-4 py-3 text-sm ${msg.ok ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
          {msg.text}
        </div>
      )}

      {bill && (
        <Card className="p-5 mb-5">
          <h3 className="font-semibold mb-4">Apply concession · {bill.billNo}</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <select value={form.type} onChange={set("type")} className={field}>
              <option value="amount">Amount (₹)</option>
              <option value="percent">Percent (%)</option>
            </select>
            <input type="number" min="0" value={form.value} onChange={set("value")} placeholder="Value" className={field} />
            <select value={form.authority} onChange={set("authority")} className={field}>
              <option value="">Concession authority</option>
              {AUTHORITIES.map((a) => <option key={a}>{a}</option>)}
            </select>
            <input value={form.remark} onChange={set("remark")} placeholder="Remark" className={field} />
          </div>
          <div className="flex items-center justify-between mt-4 text-sm">
            <span className="text-muted-foreground">
              Bill {inr(bill.gross)} · Concession <b className="text-foreground">{inr(amount)}</b> · New net{" "}
              <b className="text-primary">{inr(Math.max(bill.gross - amount, 0))}</b>
            </span>
            <div className="flex gap-2">
              <button onClick={() => { setSelected(null); setForm(blank); }} className="px-4 py-2 bg-secondary ring-1 ring-border rounded-lg font-medium">Cancel</button>
              <button onClick={apply} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium">Apply</button>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="font-semibold">Bill Listing</h3>
          <Pager page={safePage} pages={pages} setPage={setPage} />
        </div>
        {visible.length === 0 ? (
          <EmptyState
            title={patient ? "No bills found" : "No data available"}
            description={patient ? "This patient has no bills." : "Search for a patient to see their bills."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr><Th>Bill No.</Th><Th>Date</Th><Th right>Total</Th><Th right>Concession</Th><Th right>Net</Th><Th>Status</Th><Th>Action</Th></tr>
              </thead>
              <tbody>
                {visible.map((b) => (
                  <tr key={b.billNo} className="border-t border-border">
                    <td className="p-3 font-semibold">{b.billNo}</td>
                    <td className="p-3">{fmtDate(b.date)}</td>
                    <td className="p-3 text-right font-mono">{inr(b.gross)}</td>
                    <td className="p-3 text-right font-mono">{inr(b.concession)}</td>
                    <td className="p-3 text-right font-mono font-semibold">{inr(b.net)}</td>
                    <td className="p-3"><StatusBadge status={b.status} /></td>
                    <td className="p-3">
                      <button
                        onClick={() => { setSelected(b.billNo); setMsg(null); }}
                        className="rounded-lg border px-3 py-1 text-xs font-medium text-primary hover:bg-muted"
                      >
                        Concession
                      </button>
                    </td>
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