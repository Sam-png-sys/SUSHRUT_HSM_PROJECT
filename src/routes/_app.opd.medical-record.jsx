import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, EmptyState } from "@/components/AppShell";

const PAGE_SIZE = 5;
const TABS = ["All", "In Queue", "Called", "On going"];

const isoDate = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
};

const DOCTORS = {
  "General Medicine": ["Dr. Mehta", "Dr. Khan"],
  Orthopedics: ["Dr. Rao"],
  Pediatrics: ["Dr. Iyer"],
  Gynecology: ["Dr. Nair"],
};

// Sample data. Replace with your API response later.
const SAMPLE = [
  { id: "OPD-1001", name: "Aarav Sharma", uhid: "UHID-0001", mobile: "9876500001", department: "General Medicine", doctor: "Dr. Mehta", date: isoDate(0), time: "09:00", status: "On going" },
  { id: "OPD-1002", name: "Priya Patil", uhid: "UHID-0002", mobile: "9876500002", department: "General Medicine", doctor: "Dr. Khan", date: isoDate(0), time: "09:15", status: "Called" },
  { id: "OPD-1003", name: "Rohan Deshmukh", uhid: "UHID-0003", mobile: "9876500003", department: "Orthopedics", doctor: "Dr. Rao", date: isoDate(0), time: "09:30", status: "In Queue" },
  { id: "OPD-1004", name: "Sneha Kulkarni", uhid: "UHID-0004", mobile: "9876500004", department: "Pediatrics", doctor: "Dr. Iyer", date: isoDate(0), time: "09:45", status: "In Queue" },
  { id: "OPD-1005", name: "Imran Shaikh", uhid: "UHID-0005", mobile: "9876500005", department: "General Medicine", doctor: "Dr. Mehta", date: isoDate(0), time: "10:00", status: "In Queue" },
  { id: "OPD-1006", name: "Kavita Joshi", uhid: "UHID-0006", mobile: "9876500006", department: "Gynecology", doctor: "Dr. Nair", date: isoDate(0), time: "10:15", status: "Called" },
  { id: "OPD-1007", name: "Vikram Chavan", uhid: "UHID-0007", mobile: "9876500007", department: "Orthopedics", doctor: "Dr. Rao", date: isoDate(0), time: "10:30", status: "In Queue" },
  { id: "OPD-0990", name: "Neha Bhosale", uhid: "UHID-0008", mobile: "9876500008", department: "Pediatrics", doctor: "Dr. Iyer", date: isoDate(-1), time: "11:00", status: "On going" },
  { id: "OPD-0991", name: "Sandeep More", uhid: "UHID-0009", mobile: "9876500009", department: "General Medicine", doctor: "Dr. Khan", date: isoDate(-1), time: "11:20", status: "Called" },
];

const BADGE = {
  "In Queue": "bg-warning/10 text-warning",
  Called: "bg-info/10 text-info",
  "On going": "bg-success/10 text-success",
};

const fmtDate = (iso) => iso.split("-").reverse().join("-");

function MedicalRecord() {
  const [records] = useState(SAMPLE);

  // Form values (change while typing)
  const [form, setForm] = useState({ search: "", department: "", doctor: "", date: isoDate(0) });
  // Applied filters (change only when Search is clicked)
  const [applied, setApplied] = useState(form);
  const [tab, setTab] = useState("All");
  const [page, setPage] = useState(1);

  const update = (key, value) =>
    setForm((f) => ({ ...f, [key]: value, ...(key === "department" ? { doctor: "" } : {}) }));

  const runSearch = () => {
    setApplied(form);
    setPage(1);
  };

  const reset = () => {
    const fresh = { search: "", department: "", doctor: "", date: isoDate(0) };
    setForm(fresh);
    setApplied(fresh);
    setTab("All");
    setPage(1);
  };

  const q = applied.search.trim().toLowerCase();
  const filtered = records.filter(
    (r) =>
      (!q || `${r.name} ${r.mobile} ${r.uhid}`.toLowerCase().includes(q)) &&
      (!applied.department || r.department === applied.department) &&
      (!applied.doctor || r.doctor === applied.doctor) &&
      (!applied.date || r.date === applied.date),
  );

  const count = (t) => (t === "All" ? filtered.length : filtered.filter((r) => r.status === t).length);
  const visible = tab === "All" ? filtered : filtered.filter((r) => r.status === tab);

  const totalPages = Math.ceil(visible.length / PAGE_SIZE);
  const safePage = Math.min(page, Math.max(totalPages, 1));
  const rows = visible.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const field = "rounded-lg border bg-card px-3 py-2.5 outline-none focus:ring-2 focus:ring-ring/30";
  const doctorOptions = form.department ? DOCTORS[form.department] : Object.values(DOCTORS).flat();

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      <PageHeader
        title="Medical Record"
        breadcrumb="Patient Management · OPD"
        description="Track patient progression through OPD stations."
      />

      {/* Filters */}
      <div className="rounded-xl border bg-card p-5 mb-5">
        <div className="flex flex-wrap gap-3">
          <input
            value={form.search}
            onChange={(e) => update("search", e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runSearch()}
            placeholder="Search by patient name, mobile no."
            className={`${field} flex-1 min-w-64`}
          />
          <select value={form.department} onChange={(e) => update("department", e.target.value)} className={field}>
            <option value="">Department</option>
            {Object.keys(DOCTORS).map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <select value={form.doctor} onChange={(e) => update("doctor", e.target.value)} className={field}>
            <option value="">Doctor</option>
            {doctorOptions.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <input type="date" value={form.date} onChange={(e) => update("date", e.target.value)} className={field} />
          <button onClick={runSearch} className="rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground">
            Search
          </button>
          <button onClick={reset} title="Reset" className="rounded-lg border bg-secondary px-3.5 py-2.5 text-primary">
            ↺
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-3 mb-5">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => {
              setTab(t);
              setPage(1);
            }}
            className={`rounded-lg border px-5 py-2.5 font-medium ${
              tab === t ? "bg-primary text-primary-foreground" : "bg-card"
            }`}
          >
            {t} <span className="opacity-70">({count(t)})</span>
          </button>
        ))}
      </div>

      {/* List */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-semibold text-lg">Medical record list</h2>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <button disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} className="px-2 disabled:opacity-30">
              ‹
            </button>
            <span>
              {safePage} / {totalPages}
            </span>
            <button
              disabled={safePage >= totalPages}
              onClick={() => setPage(safePage + 1)}
              className="px-2 disabled:opacity-30"
            >
              ›
            </button>
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyState title="No data available" description="There are no records to display at this time." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-muted-foreground">
                <tr>
                  {["OPD No.", "Patient", "UHID", "Mobile", "Department", "Doctor", "Date", "Time", "Status"].map((h) => (
                    <th key={h} className="p-3 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="p-3 font-semibold">{r.id}</td>
                    <td className="p-3">{r.name}</td>
                    <td className="p-3">{r.uhid}</td>
                    <td className="p-3">{r.mobile}</td>
                    <td className="p-3">{r.department}</td>
                    <td className="p-3">{r.doctor}</td>
                    <td className="p-3">{fmtDate(r.date)}</td>
                    <td className="p-3">{r.time}</td>
                    <td className="p-3">
                      <span className={`rounded-full px-2 py-1 whitespace-nowrap ${BADGE[r.status]}`}>{r.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export const Route = createFileRoute("/_app/opd/medical-record")({
  head: () => ({ meta: [{ title: "Medical Record · OPD" }] }),
  component: MedicalRecord,
});