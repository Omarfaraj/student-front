"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export function SuperAdminNav({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [runningCron, setRunningCron] = useState(false);
  const [cronMsg, setCronMsg] = useState<string | null>(null);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  async function handleRunReminders() {
    setRunningCron(true);
    setCronMsg(null);
    try {
      const res = await fetch("/api/cron/reminders");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Reminder run failed");
      setCronMsg(
        `Reminders dispatched across ${data.schoolsProcessed} school(s) (${data.totalParentsReminded} parent(s) notified).`,
      );
    } catch (err) {
      setCronMsg(err instanceof Error ? err.message : "Failed");
    } finally {
      setRunningCron(false);
    }
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-dot">S</span>
            <span>SchoolFlow • Super-Admin</span>
          </Link>
          <nav className="nav-links">
            <Link href="/schools" className={`nav-link ${pathname === "/schools" ? "active" : ""}`}>
              Tenant Schools
            </Link>
            <Link href="/billing" className={`nav-link ${pathname === "/billing" ? "active" : ""}`}>
              Per-Pupil Billing
            </Link>
            <Link href="/onboarding" className="nav-link">+ Onboard School</Link>
            <Link href="/dashboard" className="nav-link">School Portal</Link>
            <button
              type="button"
              className="btn btn-emerald"
              style={{ padding: "4px 9px", fontSize: 12 }}
              disabled={runningCron}
              onClick={() => void handleRunReminders()}
            >
              {runningCron ? "Sending..." : "Run Fee Reminders"}
            </button>
            <span className="badge badge-blue">{email}</span>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: "4px 9px", fontSize: 12 }}
              onClick={() => void handleLogout()}
            >
              Sign Out
            </button>
          </nav>
        </div>
      </header>
      {cronMsg && (
        <div className="container" style={{ paddingBottom: 0 }}>
          <div className="card" style={{ background: "var(--emerald-soft)", borderColor: "#6ee7b7", color: "#065f46" }}>
            {cronMsg}
          </div>
        </div>
      )}
    </>
  );
}
