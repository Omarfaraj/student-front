"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  BarChart3,
  CheckSquare,
  CreditCard,
  FileText,
  Inbox,
  LogOut,
  Megaphone,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { SchoolProvider, useSchool } from "@/components/SchoolContext";
import { hasPermission } from "@/lib/auth/rbac";

function SchoolShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, schools, selectedSchoolId, setSelectedSchoolId, overview, logout } = useSchool();

  const role = user?.role ?? "teacher";
  const isSuperAdmin = role === "super_admin";

  const navItems = [
    { href: "/dashboard", label: "Dashboard", shortLabel: "Home", icon: BarChart3, badge: 0, allowed: true },
    {
      href: "/admissions",
      label: "Admissions",
      shortLabel: "Admit",
      icon: UserCheck,
      badge: overview?.kpis.pendingApplicationCount ?? 0,
      allowed: hasPermission(role, "admissions:approve"),
    },
    {
      href: "/inbox",
      label: "WA Inbox",
      shortLabel: "Inbox",
      icon: Inbox,
      badge: 0,
      allowed: hasPermission(role, "admissions:approve"),
    },
    {
      href: "/pupils",
      label: "Pupils",
      shortLabel: "Pupils",
      icon: Users,
      badge: 0,
      allowed:
        hasPermission(role, "pupils:read_all") || hasPermission(role, "pupils:read_own_class"),
    },
    {
      href: "/attendance",
      label: "Attendance",
      shortLabel: "Roll Call",
      icon: CheckSquare,
      badge: 0,
      allowed: hasPermission(role, "attendance:mark"),
    },
    {
      href: "/fees",
      label: "Fees",
      shortLabel: "Fees",
      icon: CreditCard,
      badge: overview?.kpis.pendingPaymentCount ?? 0,
      allowed: hasPermission(role, "fees:view"),
    },
    {
      href: "/reports",
      label: "Reports",
      shortLabel: "Reports",
      icon: FileText,
      badge: 0,
      allowed: hasPermission(role, "attendance:mark"),
    },
    {
      href: "/broadcasts",
      label: "Broadcasts",
      shortLabel: "Alerts",
      icon: Megaphone,
      badge: 0,
      allowed: hasPermission(role, "broadcasts:send_school"),
    },
    {
      href: "/settings",
      label: "Settings",
      shortLabel: "Settings",
      icon: Settings,
      badge: 0,
      allowed: hasPermission(role, "school:settings"),
    },
  ].filter((item) => item.allowed);

  const primaryMobileTabs = navItems.slice(0, 4);
  const overflowBadgeCount = navItems.slice(4).reduce((sum, i) => sum + i.badge, 0);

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
                href={item.href as Route}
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
                href={`/s/${overview.school.joinCode}` as Route}
                className="btn btn-outline"
                style={{ fontSize: 12, padding: "6px 10px", minHeight: 34 }}
              >
                Public Micro-Site ↗
              </Link>
            )}
            {isSuperAdmin && (
              <Link
                href="/billing"
                className="btn btn-primary"
                style={{ fontSize: 12, padding: "6px 10px", minHeight: 34 }}
              >
                Super-Admin Billing
              </Link>
            )}
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="portal-main">
        <header className="portal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: 1 }}>
            <Link href="/" className="brand-dot" style={{ color: "#fff" }} aria-label="SchoolFlow Home">
              S
            </Link>
            {isSuperAdmin ? (
              <select
                aria-label="Active School Tenant"
                className="select"
                style={{ width: "auto", maxWidth: "100%", minWidth: 165, padding: "5px 10px", fontSize: 13, minHeight: 36 }}
                value={selectedSchoolId}
                onChange={(e) => setSelectedSchoolId(Number(e.target.value))}
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            ) : (
              overview && (
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: 14.5,
                      color: "var(--navy)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {overview.school.name}
                  </div>
                </div>
              )
            )}
            {overview && (
              <Link
                href={{ pathname: "/whatsapp-simulator", query: { code: overview.school.joinCode } }}
                className="btn btn-emerald desktop-only"
                style={{ padding: "5px 10px", fontSize: 12, minHeight: 34 }}
              >
                WhatsApp Sim
              </Link>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {user && (
              <>
                <span className="desktop-only" style={{ fontSize: 12.5, color: "var(--muted)" }}>
                  {user.fullName}
                </span>
                <span className="badge badge-blue">{user.role.replace("_", " ").toUpperCase()}</span>
              </>
            )}
            <button
              type="button"
              className="btn btn-outline desktop-only"
              style={{ padding: "5px 10px", fontSize: 12, minHeight: 34 }}
              onClick={() => void logout()}
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="portal-content">{children}</main>
      </div>

      {/* Native-Style Mobile Bottom Navigation Bar (4 Primary Tabs + More Sheet) */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        {primaryMobileTabs.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href as Route}
              className={`mob-tab ${pathname === item.href ? "active" : ""}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Icon size={20} />
              <span>{item.shortLabel}</span>
              {item.badge > 0 && <span className="mob-badge-dot">{item.badge}</span>}
            </Link>
          );
        })}
        <button
          type="button"
          className={`mob-tab ${mobileMenuOpen ? "active" : ""}`}
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          <span>More</span>
          {overflowBadgeCount > 0 && <span className="mob-badge-dot">{overflowBadgeCount}</span>}
        </button>
      </nav>

      {/* Mobile Slide-Up App Drawer ("More" Sheet) */}
      {mobileMenuOpen && (
        <div className="mobile-sheet-backdrop" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <strong style={{ fontSize: 16 }}>{overview?.school.name ?? "SchoolFlow"}</strong>
                {user && (
                  <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                    {user.fullName} • {user.role.replace("_", " ").toUpperCase()}
                  </div>
                )}
              </div>
              <button
                type="button"
                className="btn btn-outline"
                style={{ minHeight: 36, padding: "4px 8px" }}
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href as Route}
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      padding: "12px 12px",
                      borderRadius: 10,
                      border: active ? "1.5px solid var(--teal)" : "1px solid var(--border)",
                      background: active ? "#f0fdfa" : "#f8fafc",
                      color: active ? "var(--teal)" : "var(--navy)",
                      fontWeight: 600,
                      fontSize: 13.5,
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Icon size={17} />
                      {item.label}
                    </span>
                    {item.badge > 0 && <span className="badge badge-amber">{item.badge}</span>}
                  </Link>
                );
              })}
            </div>

            <div style={{ display: "grid", gap: 8, paddingTop: 8, borderTop: "1px solid var(--border)" }}>
              {overview && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <Link
                    href={`/s/${overview.school.joinCode}` as Route}
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn btn-outline"
                    style={{ fontSize: 13 }}
                  >
                    Public Micro-Site ↗
                  </Link>
                  <Link
                    href={{ pathname: "/whatsapp-simulator", query: { code: overview.school.joinCode } }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn btn-emerald"
                    style={{ fontSize: 13 }}
                  >
                    WhatsApp Sim
                  </Link>
                </div>
              )}
              {isSuperAdmin && (
                <Link
                  href="/billing"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-primary"
                >
                  Super-Admin Billing &amp; Schools
                </Link>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <Link
                  href="/privacy"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-outline"
                  style={{ fontSize: 12.5 }}
                >
                  <ShieldCheck size={15} /> Kenya DPA Privacy
                </Link>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ color: "var(--red)", borderColor: "#fecaca", fontSize: 12.5 }}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void logout();
                  }}
                >
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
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
