"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useSchool } from "@/components/SchoolContext";
import { hasPermission, type Permission } from "@/lib/auth/rbac";

export function RoleGuard({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}) {
  const { user, loading } = useSchool();
  if (loading || !user) return <>{children}</>;

  if (!hasPermission(user.role, permission)) {
    return (
      <div className="card" style={{ display: "grid", gap: 10, maxWidth: 560 }}>
        <span className="badge badge-amber" style={{ width: "fit-content" }}>
          Role Access Restricted
        </span>
        <h2 style={{ margin: 0 }}>Your role ({user.role.toUpperCase()}) cannot access this screen.</h2>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5 }}>
          SchoolFlow enforces strict role-based permissions so each staff member only manages their
          assigned duties. Ask your School Principal / Owner if you need additional access.
        </p>
        <div>
          <Link href="/dashboard" className="btn btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
