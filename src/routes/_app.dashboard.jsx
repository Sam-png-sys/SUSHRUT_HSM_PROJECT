import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/AppShell";
import {
  Users, CalendarCheck2, BedDouble, Pill, DollarSign, Clock,
  ArrowUpRight, ArrowDownRight, Minus, AlertTriangle, UserPlus, CalendarPlus,
  Hospital, ChevronRight, Activity as ActivityIcon, Stethoscope, CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "DIGICORE HMS" }] }),
  component: Dashboard,
});

/* ---------- Sample data (replace with API data later) ---------- */

const C = { blue: "#0369a1", sky: "#38bdf8", pale: "#7dd3fc", amber: "#d97706" };

const KPIS = [
  { label: "Active Patients", value: "1,248", delta: "+12.4%", dir: "up", good: true, icon: Users, spark: [30, 34, 33, 38, 40, 44, 48] },
  { label: "Appointments", value: "42", delta: "Steady", dir: "flat", good: true, icon: CalendarCheck2, spark: [40, 41, 39, 42, 42, 41, 42] },
  { label: "Bed Occupancy", value: "78%", delta: "-3%", dir: "down", good: true, icon: BedDouble, spark: [84, 83, 82, 81, 80, 79, 78] },
  { label: "Pharmacy Orders", value: "48", delta: "+8%", dir: "up", good: true, icon: Pill, spark: [36, 40, 38, 44, 42, 46, 48] },
  { label: "Avg Wait Time", value: "14m", delta: "-3m", dir: "down", good: true, icon: Clock, spark: [20, 19, 18, 17, 16, 15, 14] },
  { label: "Revenue Today", value: "$24,860", delta: "+15%", dir: "up", good: true, icon: DollarSign, spark: [18, 20, 19, 22, 21, 23, 25] },
];

const FLOW = {
  "24h": {
    labels: ["12a", "2a", "4a", "6a", "8a", "10a", "12p", "2p", "4p", "6p", "8p", "10p"],
    adm: [20, 28, 24, 32, 38, 30, 42, 48, 36, 44, 52, 46],
    dis: [12, 18, 22, 16, 24, 28, 20, 26, 32, 28, 24, 30],
    er: [6, 9, 7, 12, 10, 14, 18, 16, 22, 19, 24, 28],
  },
  "7d": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    adm: [210, 240, 228, 262, 250, 190, 176],
    dis: [180, 205, 214, 230, 238, 170, 160],
    er: [64, 72, 70, 88, 80, 96, 84],
  },
  "30d": {
    labels: Array.from({ length: 10 }, (_, i) => `D-${27 - i * 3}`),
    adm: [880, 920, 905, 960, 1010, 980, 1040, 1020, 1075, 1110],
    dis: [820, 860, 880, 910, 940, 930, 990, 985, 1020, 1050],
    er: [280, 300, 310, 295, 330, 340, 360, 350, 372, 390],
  },
};

const WARDS = [
  { name: "General Ward", used: 60, total: 80, color: C.blue },
  { name: "ICU", used: 18, total: 20, color: C.sky },
  { name: "Private Rooms", used: 26, total: 40, color: C.pale },
  { name: "Emergency", used: 20, total: 20, color: C.amber },
];

const DEPTS = [
  { name: "Emergency Room", pct: 94, patients: 18 },
  { name: "Cardiology", pct: 88, patients: 42 },
  { name: "Orthopedics", pct: 72, patients: 29 },
  { name: "Oncology", pct: 64, patients: 31 },
  { name: "Neurology", pct: 55, patients: 22 },
  { name: "Pediatrics", pct: 42, patients: 38 },
];

const APPTS = [
  { name: "Marcus Chen", time: "10:30 AM", doctor: "Dr. Sagar Dabhade", type: "Pre-op Consultation", status: "Urgent" },
  { name: "Elena Rodriguez", time: "11:15 AM", doctor: "Dr. Nayan", type: "Post-op Review", status: "Confirmed" },
  { name: "David Okoro", time: "12:00 PM", doctor: "Dr. Sam", type: "General Diagnostic", status: "Confirmed" },
  { name: "Hanna Schmidt", time: "01:45 PM", doctor: "Dr. Siddharth", type: "Neurology Urgent", status: "Urgent" },
  { name: "Jeevan Sasane", time: "02:20 PM", doctor: "Dr. XYZ", type: "Orthopedic Follow-up", status: "Pending" },
];

const ACTIVITY = [
  { time: "2m ago", text: "Bed #B-204 marked available", type: "ok" },
  { time: "8m ago", text: "Patient Jeevan Sasane registered", type: "info" },
  { time: "15m ago", text: "Pharmacy order PO-8821 dispatched", type: "info" },
  { time: "22m ago", text: "ER capacity exceeded 90%", type: "warn" },
  { time: "45m ago", text: "Lab result ready for Anita Patel", type: "ok" },
];

const STATUS_STYLE = {
  Urgent: "bg-warning/10 text-warning",
  Confirmed: "bg-success/10 text-success",
  Pending: "bg-secondary text-secondary-foreground",
};

/* ---------- Small helpers ---------- */

const initials = (name) => name.split(" ").map((p) => p[0]).slice(0, 2).join("");

// Smooth line path through points
function smooth(pts) {
  return pts
    .map((p, i) => {
      if (i === 0) return `M ${p[0]} ${p[1]}`;
      const q = pts[i - 1];
      const mx = (q[0] + p[0]) / 2;
      return `C ${mx} ${q[1]}, ${mx} ${p[1]}, ${p[0]} ${p[1]}`;
    })
    .join(" ");
}

function Sparkline({ data, color }) {
  const w = 80, h = 28;
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - 2 - ((v - min) / (max - min || 1)) * (h - 4)}`)
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-20 h-7">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SectionTitle({ title, subtitle, right }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-5">
      <div>
        <h3 className="text-base font-semibold tracking-tight">{title}</h3>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

/* ---------- Patient flow chart with hover tooltip ---------- */

function FlowChart({ range }) {
  const [hover, setHover] = useState(null);
  const d = FLOW[range];
  const W = 640, H = 230, L = 36, R = 12, T = 12, B = 28;
  const max = Math.ceil((Math.max(...d.adm, ...d.dis, ...d.er) * 1.15) / 10) * 10;
  const x = (i) => L + (i / (d.labels.length - 1)) * (W - L - R);
  const y = (v) => T + (1 - v / max) * (H - T - B);
  const pts = (arr) => arr.map((v, i) => [x(i), y(v)]);
  const line = (arr) => smooth(pts(arr));
  const area = (arr) => `${line(arr)} L ${x(arr.length - 1)} ${H - B} L ${x(0)} ${H - B} Z`;

  const series = [
    { key: "adm", name: "Admissions", color: C.blue },
    { key: "dis", name: "Discharges", color: C.sky },
    { key: "er", name: "ER intake", color: C.amber },
  ];

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - L) / (W - L - R)) * (d.labels.length - 1));
    setHover(Math.max(0, Math.min(d.labels.length - 1, i)));
  };

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="gAdm" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={C.blue} stopOpacity="0.25" />
            <stop offset="100%" stopColor={C.blue} stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const gy = T + t * (H - T - B);
          return (
            <g key={t}>
              <line x1={L} x2={W - R} y1={gy} y2={gy} stroke="#bae6fd" strokeDasharray="3 4" opacity="0.7" />
              <text x={L - 8} y={gy + 3} textAnchor="end" fontSize="10" fill="#64748b">
                {Math.round(max * (1 - t))}
              </text>
            </g>
          );
        })}

        {d.labels.map((lb, i) => (
          <text key={lb} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="#64748b">
            {lb}
          </text>
        ))}

        <path d={area(d.adm)} fill="url(#gAdm)" />
        {series.map((s) => (
          <path
            key={s.key}
            d={line(d[s.key])}
            fill="none"
            stroke={s.color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={s.key === "er" ? "5 4" : undefined}
          />
        ))}

        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="#0369a1" opacity="0.35" />
            {series.map((s) => (
              <circle key={s.key} cx={x(hover)} cy={y(d[s.key][hover])} r="4.5" fill="#fff" stroke={s.color} strokeWidth="2.5" />
            ))}
          </g>
        )}
      </svg>

      {hover !== null && (
        <div
          className="pointer-events-none absolute top-2 rounded-lg border bg-card px-3 py-2 text-xs shadow-lg"
          style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${hover > d.labels.length / 2 ? "-110%" : "10%"})` }}
        >
          <div className="font-semibold mb-1">{d.labels[hover]}</div>
          {series.map((s) => (
            <div key={s.key} className="flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ background: s.color }} />
              <span className="text-muted-foreground">{s.name}</span>
              <span className="ml-auto pl-4 font-medium">{d[s.key][hover]}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-5 text-[11px] text-muted-foreground mt-2 pl-9">
        {series.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Bed occupancy donut ---------- */

function BedDonut() {
  const used = WARDS.reduce((a, w) => a + w.used, 0);
  const total = WARDS.reduce((a, w) => a + w.total, 0);
  const r = 54, circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div>
      <div className="relative mx-auto size-40">
        <svg viewBox="0 0 140 140" className="size-full -rotate-90">
          <circle cx="70" cy="70" r={r} fill="none" stroke="#e0f2fe" strokeWidth="16" />
          {WARDS.map((w) => {
            const len = (w.used / total) * circ;
            const el = (
              <circle
                key={w.name}
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke={w.color}
                strokeWidth="16"
                strokeDasharray={`${len - 2} ${circ - len + 2}`}
                strokeDashoffset={-offset}
              />
            );
            offset += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="text-3xl font-semibold tracking-tight">{Math.round((used / total) * 100)}%</div>
            <div className="text-[11px] text-muted-foreground">{used}/{total} beds</div>
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {WARDS.map((w) => (
          <div key={w.name}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full" style={{ background: w.color }} />
                {w.name}
              </span>
              <span className="text-muted-foreground">
                {w.used}/{w.total} · <span className="font-medium text-foreground">{Math.round((w.used / w.total) * 100)}%</span>
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${(w.used / w.total) * 100}%`, background: w.color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Page ---------- */

function Dashboard() {
  const [range, setRange] = useState("24h");
  const [filter, setFilter] = useState("All");
  const [greeting, setGreeting] = useState("Welcome back");
  const [today, setToday] = useState("");
  const [alertOpen, setAlertOpen] = useState(true);

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
    setToday(new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
  }, []);

  const appts = filter === "All" ? APPTS : APPTS.filter((a) => a.status === filter);
  const barColor = (p) => (p >= 90 ? C.amber : p >= 70 ? C.blue : C.sky);

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-white via-sky-50 to-sky-100 p-7">
        <div className="absolute -right-16 -top-16 size-64 rounded-full bg-sky-200/50 blur-2xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">{today || "Command Deck"}</p>
            <h1 className="text-3xl font-semibold tracking-tight mt-1">{greeting}, Dr. Sam</h1>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-xl">
              Real-time facility telemetry and clinical activity across all primary departments.
            </p>
            <div className="flex flex-wrap gap-2 mt-5">
              <Link to="/opd/patient-registration" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:brightness-110">
                <UserPlus className="size-4" /> Register Patient
              </Link>
              <Link to="/opd/appointments" className="inline-flex items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-medium hover:bg-muted">
                <CalendarPlus className="size-4" /> Appointments
              </Link>
              <Link to="/ipd/admission" className="inline-flex items-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-medium hover:bg-muted">
                <Hospital className="size-4" /> Admit Patient
              </Link>
            </div>
          </div>
          <div className="rounded-xl border bg-card/80 px-4 py-3 backdrop-blur">
            <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">System Status</div>
            <div className="flex items-center gap-2 mt-1 text-sm font-medium">
              <span className="size-2 rounded-full bg-success pulse-dot" /> All services operational
            </div>
          </div>
        </div>
      </section>

      {/* Alert */}
      {alertOpen && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
          <AlertTriangle className="size-4 text-warning shrink-0" />
          <p className="flex-1">
            <span className="font-medium">ER capacity at 94%.</span>{" "}
            <span className="text-muted-foreground">Consider diverting non-critical arrivals to General Medicine.</span>
          </p>
          <button onClick={() => setAlertOpen(false)} className="text-xs font-medium text-warning hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* KPIs */}
      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {KPIS.map((k, i) => {
          const Icon = k.icon;
          const Arrow = k.dir === "up" ? ArrowUpRight : k.dir === "down" ? ArrowDownRight : Minus;
          return (
            <Card key={k.label} className="p-4 animate-rise hover:shadow-md hover:-translate-y-0.5 transition-all" >
              <div style={{ animationDelay: `${i * 50}ms` }}>
                <div className="flex items-center justify-between">
                  <div className="size-9 rounded-lg bg-primary/10 text-primary grid place-items-center">
                    <Icon className="size-4" />
                  </div>
                  <Sparkline data={k.spark} color={C.blue} />
                </div>
                <p className="mt-4 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{k.label}</p>
                <p className="text-2xl font-semibold tracking-tight mt-0.5">{k.value}</p>
                <p className={`mt-1 flex items-center gap-1 text-[11px] font-medium ${k.good ? "text-success" : "text-warning"}`}>
                  <Arrow className="size-3" /> {k.delta} <span className="text-muted-foreground font-normal">vs yesterday</span>
                </p>
              </div>
            </Card>
          );
        })}
      </section>

      {/* Flow + beds */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6">
          <SectionTitle
            title="Patient Flow"
            subtitle="Admissions, discharges and ER intake. Hover the chart for exact numbers."
            right={
              <div className="flex rounded-lg bg-secondary p-0.5 text-xs font-medium">
                {Object.keys(FLOW).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`rounded-md px-3 py-1.5 transition-colors ${
                      range === r ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            }
          />
          <FlowChart range={range} />
        </Card>

        <Card className="p-6">
          <SectionTitle title="Bed Occupancy" subtitle="Live capacity by ward" />
          <BedDonut />
        </Card>
      </section>

      {/* Departments, appointments, activity */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <SectionTitle
            title="Departmental Load"
            subtitle="Sorted by utilisation"
            right={
              <Link to="/dashboard" className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                Details <ChevronRight className="size-3" />
              </Link>
            }
          />
          <div className="space-y-4">
            {DEPTS.map((d) => (
              <div key={d.name}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium flex items-center gap-2">
                    {d.name}
                    {d.pct >= 90 && (
                      <span className="rounded bg-warning/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-warning">
                        Critical
                      </span>
                    )}
                  </span>
                  <span className="text-muted-foreground">
                    <span className="font-medium text-foreground">{d.pct}%</span> · {d.patients} pts
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${d.pct}%`, background: barColor(d.pct) }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle
            title="Today's Appointments"
            subtitle={`${appts.length} shown`}
            right={
              <Link to="/opd/appointments" className="text-xs font-medium text-primary hover:underline">
                View all
              </Link>
            }
          />
          <div className="flex flex-wrap gap-1.5 mb-4">
            {["All", "Urgent", "Confirmed", "Pending"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                  filter === f ? "bg-primary text-primary-foreground border-primary" : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="space-y-1">
            {appts.map((a) => (
              <div key={a.name} className="flex items-center gap-3 rounded-lg p-2.5 hover:bg-muted transition-colors">
                <div className="size-9 shrink-0 rounded-full bg-secondary text-secondary-foreground grid place-items-center text-xs font-semibold">
                  {initials(a.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{a.name}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{a.type} · {a.doctor}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-medium">{a.time}</p>
                  <span className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-medium ${STATUS_STYLE[a.status]}`}>
                    {a.status}
                  </span>
                </div>
              </div>
            ))}
            {appts.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No appointments in this category.</p>}
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle title="Activity Stream" subtitle="Latest events" right={<span className="mt-1 size-2 rounded-full bg-success pulse-dot" />} />
          <ol className="relative space-y-5 border-l border-border ml-3">
            {ACTIVITY.map((a, i) => {
              const Icon = a.type === "warn" ? AlertTriangle : a.type === "ok" ? CheckCircle2 : Stethoscope;
              const tone =
                a.type === "warn" ? "bg-warning/10 text-warning" : a.type === "ok" ? "bg-success/10 text-success" : "bg-primary/10 text-primary";
              return (
                <li key={i} className="pl-6 relative">
                  <span className={`absolute -left-3.5 top-0 size-7 rounded-full grid place-items-center ring-4 ring-card ${tone}`}>
                    <Icon className="size-3.5" />
                  </span>
                  <p className="text-sm">{a.text}</p>
                  <p className="text-[10px] font-mono text-muted-foreground mt-0.5">{a.time}</p>
                </li>
              );
            })}
          </ol>
        </Card>
      </section>
    </div>
  );
}