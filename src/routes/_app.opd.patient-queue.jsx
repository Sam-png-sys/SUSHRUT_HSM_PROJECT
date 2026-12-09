import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Card, EmptyState } from "@/components/AppShell";

// Sample data. Replace with your API response later.
const SAMPLE = [
  { token: 1, name: "Aarav Sharma", uhid: "UHID-0001", doctor: "Dr. Mehta", room: "101", time: "09:00", status: "Completed" },
  { token: 2, name: "Priya Patil", uhid: "UHID-0002", doctor: "Dr. Mehta", room: "101", time: "09:15", status: "In Consultation" },
  { token: 3, name: "Rohan Deshmukh", uhid: "UHID-0003", doctor: "Dr. Khan", room: "102", time: "09:20", status: "Waiting" },
  { token: 4, name: "Sneha Kulkarni", uhid: "UHID-0004", doctor: "Dr. Mehta", room: "101", time: "09:30", status: "Waiting" },
  { token: 5, name: "Imran Shaikh", uhid: "UHID-0005", doctor: "Dr. Rao", room: "103", time: "09:45", status: "Waiting" },
  { token: 6, name: "Kavita Joshi", uhid: "UHID-0006", doctor: "Dr. Khan", room: "102", time: "10:00", status: "Waiting" },
];

const STATUSES = ["Waiting", "In Consultation", "Completed"];

const BADGE = {
  Waiting: "bg-warning/10 text-warning",
  "In Consultation": "bg-primary/10 text-primary",
  Completed: "bg-success/10 text-success",
};

function PatientQueue() {
  const [queue, setQueue] = useState(SAMPLE);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const q = search.trim().toLowerCase();
  const rows = queue.filter(
    (p) =>
      (filter === "All" || p.status === filter) &&
      `${p.name} ${p.uhid} ${p.doctor}`.toLowerCase().includes(q),
  );

  const setStatus = (token, status) =>
    setQueue((list) => list.map((p) => (p.token === token ? { ...p, status } : p)));

  // One patient per room at a time
  const roomBusy = (room) =>
    queue.some((p) => p.room === room && p.status === "In Consultation");

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      <PageHeader
        title="Patient Queue"
        breadcrumb="Patient Management · OPD"
        description="Live queue across all consulting rooms."
      />

      <div className="grid gap-4 sm:grid-cols-3 mb-4">
        {STATUSES.map((s) => (
          <div key={s} className="rounded-xl border bg-card p-4">
            <p className="text-sm text-muted-foreground">{s}</p>
            <p className="text-2xl font-semibold">{queue.filter((p) => p.status === s).length}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, UHID or doctor"
          className="flex-1 min-w-60 rounded-lg border bg-card px-3 py-2"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border bg-card px-3 py-2"
        >
          {["All", ...STATUSES].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <Card>
        {rows.length === 0 ? (
          <EmptyState title="No patients found" description="Try a different search or filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-muted-foreground">
                <tr>
                  {["Token", "Patient", "UHID", "Doctor", "Room", "Time", "Status", "Action"].map((h) => (
                    <th key={h} className="p-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.token} className="border-t">
                    <td className="p-3 font-semibold">{p.token}</td>
                    <td className="p-3">{p.name}</td>
                    <td className="p-3">{p.uhid}</td>
                    <td className="p-3">{p.doctor}</td>
                    <td className="p-3">{p.room}</td>
                    <td className="p-3">{p.time}</td>
                    <td className="p-3">
                      <span className={`rounded-full px-2 py-1 whitespace-nowrap ${BADGE[p.status]}`}>{p.status}</span>
                    </td>
                    <td className="p-3">
                      {p.status === "Waiting" && (
                        <button
                          onClick={() => setStatus(p.token, "In Consultation")}
                          disabled={roomBusy(p.room)}
                          className="rounded-lg bg-primary px-3 py-1 text-primary-foreground disabled:opacity-40"
                        >
                          Call
                        </button>
                      )}
                      {p.status === "In Consultation" && (
                        <button
                          onClick={() => setStatus(p.token, "Completed")}
                          className="rounded-lg border px-3 py-1 text-primary"
                        >
                          Complete
                        </button>
                      )}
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

export const Route = createFileRoute("/_app/opd/patient-queue")({
  head: () => ({ meta: [{ title: "Patient Queue · OPD" }] }),
  component: PatientQueue,
});