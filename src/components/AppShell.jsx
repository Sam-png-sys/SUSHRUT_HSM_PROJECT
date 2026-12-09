import { Link, useRouterState } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  LayoutDashboard, Stethoscope, Scissors, FlaskConical, Boxes,
  FileText, ShieldCheck, Settings2, Calculator, Bell, Search, Maximize2,
  BedDouble, ChevronDown, ChevronRight, LogOut, CalendarDays, UserPlus,
  ListChecks, FileHeart, Receipt, ListOrdered, RotateCcw, BadgePercent,
  Wallet, Building2, Activity, Home, UserCheck, Monitor, FileSignature,
  Hospital, HeartPulse, DoorOpen, User as UserIcon,
  PanelLeftClose, PanelLeftOpen,
} from "lucide-react";

const NAV = [
  {
    section: "Core Systems",
    items: [
      { label: "Command Deck", icon: LayoutDashboard, to: "/dashboard" },
      {
        label: "OPD", icon: Home, children: [
          { label: "Appointments", to: "/opd/appointments", icon: CalendarDays },
          { label: "Patient Registration", to: "/opd/patient-registration", icon: UserPlus },
          { label: "Patient Queue", to: "/opd/patient-queue", icon: ListChecks },
          { label: "Medical Record", to: "/opd/medical-record", icon: FileHeart },
          { label: "Bill", to: "/opd/bill", icon: Receipt },
          { label: "Bill List", to: "/opd/bill-list", icon: ListOrdered },
          { label: "Bill-Refund", to: "/opd/bill-refund", icon: RotateCcw },
          { label: "Bill Concession", to: "/opd/bill-concession", icon: BadgePercent },
        ],
      },
      {
        label: "Bill Settlement", icon: Wallet, children: [
          { label: "Patient", to: "/opd/bill-settlement", icon: UserIcon },
          { label: "Company", to: "/opd/bill-settlement", icon: Building2 },
        ],
      },
      {
        label: "IPD", icon: BedDouble, children: [
          { label: "Admission", to: "/ipd/admission", icon: UserCheck },
          { label: "Admission List", to: "/ipd/admission-list", icon: ListOrdered },
          { label: "IPD Charge", to: "/ipd/charge", icon: Receipt },
          { label: "Token Display", to: "/ipd/token-display", icon: Monitor },
          { label: "ERE", to: "/ipd/ere", icon: FileSignature },
        ],
      },
      {
        label: "Ward Management", icon: Hospital, children: [
          { label: "General Ward", to: "/ipd/ward/general", icon: BedDouble },
          { label: "ICU", to: "/ipd/ward/icu", icon: HeartPulse },
          { label: "Private Rooms", to: "/ipd/ward/private", icon: DoorOpen },
        ],
      },
      { label: "Nursing", icon: Stethoscope, to: "/nursing" },
      { label: "OT Details", icon: Scissors, to: "/ot" },
    ],
  },
  {
    section: "Administrative",
    items: [
      { label: "Investigations", icon: FlaskConical, to: "/investigations" },
      { label: "Inventory", icon: Boxes, to: "/inventory" },
      { label: "MRD", icon: FileText, to: "/mrd" },
      { label: "NABH", icon: ShieldCheck, to: "/nabh" },
      { label: "Administration", icon: Settings2, to: "/administration" },
      { label: "Tally Interface", icon: Calculator, to: "/tally" },
    ],
  },
];

const hover = "hover:bg-sidebar-accent hover:text-foreground";

function NavGroup({ item, pathname, collapsed, open, onToggle }) {
  const Icon = item.icon;

  // Single link (no children)
  if (!item.children) {
    const active = pathname === item.to;
    return (
      <Link
        to={item.to}
        title={collapsed ? item.label : undefined}
        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
          collapsed ? "justify-center" : ""
        } ${active ? "bg-primary/10 text-primary" : `text-muted-foreground ${hover}`}`}
      >
        <Icon className="size-4 shrink-0" />
        {!collapsed && <span className="truncate">{item.label}</span>}
        {!collapsed && active && <span className="ml-auto size-1.5 rounded-full bg-primary pulse-dot" />}
      </Link>
    );
  }

  const childActive = item.children.some((c) => pathname === c.to);

  return (
    <div>
      <button
        onClick={onToggle}
        title={collapsed ? item.label : undefined}
        aria-expanded={open}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
          collapsed ? "justify-center" : ""
        } ${childActive ? "text-primary" : `text-muted-foreground ${hover}`}`}
      >
        <Icon className="size-4 shrink-0" />
        {!collapsed && <span className="truncate">{item.label}</span>}
        {!collapsed && (
          <ChevronDown className={`ml-auto size-3.5 transition-transform ${open ? "rotate-0" : "-rotate-90"}`} />
        )}
      </button>

      {/* Animated open/close */}
      {!collapsed && (
        <div
          className={`grid transition-[grid-template-rows] duration-200 ease-out ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <div className="mt-1 ml-3 pl-3 border-l border-border space-y-0.5">
              {item.children.map((c) => {
                const active = pathname === c.to;
                const CIcon = c.icon;
                return (
                  <Link
                    key={c.label}
                    to={c.to}
                    tabIndex={open ? 0 : -1}
                    className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-all ${
                      active ? "bg-primary/10 text-primary font-medium" : `text-muted-foreground ${hover}`
                    }`}
                  >
                    <CIcon className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{c.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AppShell({ children }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState([]);

  // Restore saved sidebar state after mount (avoids SSR mismatch)
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem("sidebar-collapsed") === "1");
    } catch {}
  }, []);

  // Open the group that contains the current page
  useEffect(() => {
    const active = NAV.flatMap((s) => s.items)
      .filter((i) => i.children?.some((c) => pathname === c.to))
      .map((i) => i.label);
    if (active.length) setOpenGroups((prev) => Array.from(new Set([...prev, ...active])));
  }, [pathname]);

  const toggleSidebar = () =>
    setCollapsed((v) => {
      try {
        localStorage.setItem("sidebar-collapsed", v ? "0" : "1");
      } catch {}
      return !v;
    });

  const toggleGroup = (label) => {
    if (collapsed) {
      // Clicking a group icon on the slim sidebar expands it and opens that group
      setCollapsed(false);
      setOpenGroups((prev) => (prev.includes(label) ? prev : [...prev, label]));
      return;
    }
    setOpenGroups((prev) => (prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]));
  };

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Sidebar */}
      <aside
        className={`${
          collapsed ? "w-[72px]" : "w-64"
        } border-r border-border flex flex-col shrink-0 bg-sidebar sticky top-0 h-screen transition-[width] duration-200`}
      >
        <div className={`p-5 flex items-center ${collapsed ? "justify-center px-3" : "justify-between"}`}>
          {!collapsed && (
            <Link to="/dashboard" className="flex items-center gap-2.5 group min-w-0">
              <div className="size-9 bg-primary rounded-lg flex items-center justify-center glow-emerald transition-transform group-hover:scale-105">
                <Activity className="size-5 text-primary-foreground" strokeWidth={2.5} />
              </div>
              <div>
                <div className="text-base font-semibold tracking-tight leading-none">DIGICORE</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mt-1">
                  HMIS · v2.6
                </div>
              </div>
            </Link>
          )}
          <button
            onClick={toggleSidebar}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`p-2 rounded-lg text-muted-foreground ${hover}`}
          >
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-5 overflow-y-auto overflow-x-hidden pb-4">
          {NAV.map((section) => (
            <div key={section.section}>
              {!collapsed && (
                <div className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground/60 px-3 mb-2">
                  {section.section}
                </div>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <NavGroup
                    key={item.label}
                    item={item}
                    pathname={pathname}
                    collapsed={collapsed}
                    open={openGroups.includes(item.label)}
                    onToggle={() => toggleGroup(item.label)}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-border">
          <div className={`flex items-center gap-3 p-2 rounded-lg ${collapsed ? "flex-col" : ""}`}>
            <div className="size-9 shrink-0 rounded-full bg-secondary ring-1 ring-border grid place-items-center text-xs font-semibold">
              JV
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">Dr. SAM</p>
                <p className="text-[11px] text-muted-foreground truncate">Chief Administrator</p>
              </div>
            )}
            <Link to="/auth" title="Log out" className={`p-1.5 text-muted-foreground rounded-md ${hover}`}>
              <LogOut className="size-4" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-background/70 backdrop-blur-md sticky top-0 z-10">
          <div className="max-w-md w-full">
            <div className="relative flex items-center">
              <Search className="absolute left-3 size-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search records, patients, doctors…"
                className="w-full bg-card ring-1 ring-border rounded-full py-2 pl-10 pr-4 text-sm placeholder:text-muted-foreground/60 focus:ring-primary/40 transition-all outline-none"
              />
              <kbd className="absolute right-3 hidden md:flex items-center gap-1 text-[10px] font-mono text-muted-foreground/60 px-1.5 py-0.5 rounded border border-border">
                ⌘K
              </kbd>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className={`p-2 text-muted-foreground rounded-lg transition-colors ${hover}`}>
              <BedDouble className="size-4" />
            </button>
            <button className={`p-2 text-muted-foreground rounded-lg transition-colors ${hover}`}>
              <Maximize2 className="size-4" />
            </button>
            <button className={`relative p-2 text-muted-foreground rounded-lg transition-colors ${hover}`}>
              <Bell className="size-4" />
              <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-warning pulse-dot" />
            </button>
            <Link
              to="/opd/patient-registration"
              className="ml-2 px-4 py-1.5 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:brightness-110 transition-all"
            >
              + Register Patient
            </Link>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
}

export function PageHeader({ title, description, action, breadcrumb }) {
  return (
    <header className="mb-8 flex items-end justify-between gap-6 flex-wrap animate-rise">
      <div>
        {breadcrumb && (
          <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-2">
            <span>{breadcrumb}</span>
            <ChevronRight className="size-3" />
            <span className="text-foreground">{title}</span>
          </div>
        )}
        <h1 className="text-3xl font-semibold tracking-tight leading-tight text-balance">{title}</h1>
        {description && <p className="text-muted-foreground mt-1.5 text-sm max-w-xl">{description}</p>}
      </div>
      {action}
    </header>
  );
}

export function Card({ children, className = "", glow }) {
  const glowClass =
    glow === "emerald" ? "border-b-2 border-b-primary"
    : glow === "cyan" ? "border-b-2 border-b-accent"
    : glow === "amber" ? "border-b-2 border-b-warning"
    : "";
  return <div className={`bg-card ring-1 ring-border rounded-xl ${glowClass} ${className}`}>{children}</div>;
}

export function EmptyState({
  title = "No data available",
  description = "There are no records to display at this time.",
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="size-14 rounded-2xl bg-primary/5 ring-1 ring-primary/10 grid place-items-center mb-4">
        <Activity className="size-6 text-primary/70" />
      </div>
      <p className="text-base font-semibold text-foreground">{title}</p>
      <p className="text-sm text-muted-foreground mt-1">{description}</p>
    </div>
  );
}