"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SchoolProvider, useSchool } from "@/components/SchoolContext";
import { hasPermission } from "@/lib/auth/rbac";

function SchoolShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, schools, selectedSchoolId, setSelectedSchoolId, overview, logout } = useSchool();

  const role = user?.role ?? "teacher";
  const isSuperAdmin = role === "super_admin";

  const navItems = [
    { href: "/dashboard", label: "Dashboard", allowed: true },
    {
      href: "/admissions",
      label: `Admissions${overview && overview.kpis.pendingApplicationCount > 0 ? ` (${overview.kpis.pendingApplicationCount})` : ""}`,
      allowed: hasPermission(role, "admissions:approve"),
    },
    {
      href: "/pupils",
      label: "Pupils",
      allowed:
        hasPermission(role, "pupils:read_all") || hasPermission(role, "pupils:read_own_class"),
    },
    {
      href: "/attendance",
      label: "Attendance",
      allowed: hasPermission(role, "attendance:mark"),
    },
    {
      href: "/reports",
      label: "Reports",
      allowed: hasPermission(role, "attendance:mark"),
    },
    {
      href: "/fees",
      label: `Fees${overview && overview.kpis.pendingPaymentCount > 0 ? ` (${overview.kpis.pendingPaymentCount})` : ""}`,
      allowed: hasPermission(role, "fees:view"),
    },
    {
      href: "/broadcasts",
      label: "Broadcasts",
      allowed: hasPermission(role, "broadcasts:send_school"),
    },
    {
      href: "/settings",
      label: "Settings & Staff",
      allowed: hasPermission(role, "school:settings"),
    },
  ].filter((item) => item.allowed);

  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <Link href="/" className="brand">
              <span className="brand-dot">S</span>
              <span>SchoolFlow</span>
            </Link>

            {isSuperAdmin ? (
              <select
                aria-label="Active School Tenant"
                className="select"
                style={{ width: "auto", minWidth: 205, padding: "5px 10px", fontSize: 13 }}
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
                <span className="badge badge-green" style={{ fontSize: 12 }}>
                  {overview.school.name}
                </span>
              )
            )}
          </div>

          <nav className="nav-links">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href as "/dashboard"}
                className={`nav-link ${pathname === item.href ? "active" : ""}`}
              >
                {item.label}
              </Link>
            ))}

            {isSuperAdmin && (
              <Link href="/billing" className="nav-link" style={{ color: "#99f6e4", fontWeight: 600 }}>
                Super-Admin
              </Link>
            )}

            {user && (
              <span className="badge badge-blue" style={{ marginLeft: 4 }}>
                {user.role.replace("_", " ").toUpperCase()}
              </span>
            )}

            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: "4px 9px", fontSize: 12 }}
              onClick={() => void logout()}
            >
              Sign Out
            </button>
          </nav>
        </div>
      </header>
      <main className="container">{children}</main>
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
