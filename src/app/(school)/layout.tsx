"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  BarChart3,
  CheckSquare,
  CreditCard,
  FileText,
  Inbox,
  Megaphone,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserCheck,
  Users,
} from "lucide-react";
import { SchoolProvider, useSchool } from "@/components/SchoolContext";
import { hasPermission } from "@/lib/auth/rbac";

function SchoolShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { user, schools, selectedSchoolId, setSelectedSchoolId, overview, logout } = useSchool();

  const role = user?.role ?? "teacher";
  const isSuperAdmin = role === "super_admin";

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: BarChart3, badge: 0, allowed: true },
    {
      href: "/admissions",
      label: "Admissions",
      icon: UserCheck,
      badge: overview?.kpis.pendingApplicationCount ?? 0,
      allowed: hasPermission(role, "admissions:approve"),
    },
    {
      href: "/inbox",
      label: "WA Inbox",
      icon: Inbox,
      badge: 0,
      allowed: hasPermission(role, "admissions:approve"),
    },
    {
      href: "/pupils",
      label: "Pupils",
      icon: Users,
      badge: 0,
      allowed:
        hasPermission(role, "pupils:read_all") || hasPermission(role, "pupils:read_own_class"),
    },
    {
      href: "/attendance",
      label: "Attendance",
      icon: CheckSquare,
      badge: 0,
      allowed: hasPermission(role, "attendance:mark"),
    },
    {
      href: "/reports",
      label: "Reports",
      icon: FileText,
      badge: 0,
      allowed: hasPermission(role, "attendance:mark"),
    },
    {
      href: "/fees",
      label: "Fees",
      icon: CreditCard,
      badge: overview?.kpis.pendingPaymentCount ?? 0,
      allowed: hasPermission(role, "fees:view"),
    },
    {
      href: "/broadcasts",
      label: "Broadcasts",
      icon: Megaphone,
      badge: 0,
      allowed: hasPermission(role, "broadcasts:send_school"),
    },
    {
      href: "/settings",
      label: "Settings",
      icon: Settings,
      badge: 0,
      allowed: hasPermission(role, "school:settings"),
    },
  ].filter((item) => item.allowed);

  return (
    <div className="portal-shell">
      {/* Desktop Collapsible Sidebar */}
      <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="sidebar-head">
          <Link href="/" className="brand" style={{ overflow: "hidden" }}>
            <span className="brand-dot">S</span>
            {!collapsed && <span>SchoolFlow</span>}
          </Link>
          <button
            type="button"
            aria-label="Toggle Sidebar"
            onClick={() => setCollapsed((c) => !c)}
            style={{
              background: "transparent",
              border: 0,
              color: "#94a3b8",
              cursor: "pointer",
              padding: 4,
            }}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>

        {!collapsed && overview && (
          <div
            style={{
              margin: "12px 10px 4px",
              padding: "9px 10px",
              borderRadius: 8,
              background: "rgba(255,255,255,0.06)",
              fontSize: 12,
            }}
          >
            <div style={{ fontWeight: 700, color: "#5eead4" }}>{overview.school.name}</div>
            <div style={{ color: "#94a3b8", marginTop: 2 }}>
              {overview.school.currentTermName} • {overview.school.planTier.toUpperCase()}
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href as "/dashboard"}
                className={`side-link ${pathname === item.href ? "active" : ""}`}
                title={item.label}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Icon size={17} />
                  {!collapsed && <span>{item.label}</span>}
                </span>
                {!collapsed && item.badge > 0 && (
                  <span className="badge badge-amber">{item.badge}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {!collapsed && (
          <div style={{ padding: 12, borderTop: "1px solid rgba(255,255,255,0.08)", display: "grid", gap: 6 }}>
            {overview && (
              <Link
                href={`/s/${overview.school.joinCode}` as "/"}
                className="btn btn-outline"
                style={{ fontSize: 12, padding: "6px 10px" }}
              >
                Public Micro-Site ↗
              </Link>
            )}
            {isSuperAdmin && (
              <Link href="/billing" className="btn btn-primary" style={{ fontSize: 12, padding: "6px 10px" }}>
                Super-Admin Billing
              </Link>
            )}
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="portal-main">
        <header className="portal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {isSuperAdmin ? (
              <select
                aria-label="Active School Tenant"
                className="select"
                style={{ width: "auto", minWidth: 220, padding: "5px 10px", fontSize: 13 }}
                value={selectedSchoolId}
                onChange={(e) => setSelectedSchoolId(Number(e.target.value))}
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (JOIN-{s.joinCode})
                  </option>
                ))}
              </select>
            ) : (
              overview && (
                <strong style={{ fontSize: 15, color: "var(--navy)" }}>{overview.school.name}</strong>
              )
            )}
            {overview && (
              <Link
                href={`/whatsapp-simulator?code=${overview.school.joinCode}`}
                className="btn btn-emerald"
                style={{ padding: "5px 10px", fontSize: 12 }}
              >
                WhatsApp Sim
              </Link>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {user && (
              <>
                <span style={{ fontSize: 12.5, color: "var(--muted)" }}>{user.fullName}</span>
                <span className="badge badge-blue">{user.role.replace("_", " ").toUpperCase()}</span>
              </>
            )}
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: "5px 10px", fontSize: 12 }}
              onClick={() => void logout()}
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="portal-content">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href as "/dashboard"}
              className={`mob-tab ${pathname === item.href ? "active" : ""}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default function SchoolPortalLayout({ children }: { children: ReactNode }) {
  return (
    <SchoolProvider>
      <SchoolShell>{children}</SchoolShell>
    </SchoolProvider>
  );
}
