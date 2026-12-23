"use client";

import Link from "next/link";
import { useSchool } from "@/components/SchoolContext";
import { hasPermission } from "@/lib/auth/rbac";

export default function SchoolDashboardPage() {
  const { user, overview, loading } = useSchool();

  if (loading || !overview) {
    return <div className="card">Loading school dashboard...</div>;
  }

  const { school, kpis, usage } = overview;
  const role = user?.role ?? "teacher";

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24 }}>{school.name}</h1>
          <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
            {school.currentTermName} • WhatsApp Code: <code>JOIN-{school.joinCode}</code> • Plan:{" "}
            <strong>{school.planTier.toUpperCase()}</strong> ({school.currency}{" "}
            {school.ratePerPupil.toFixed(2)}/active pupil/mo)
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <a
            href={`/api/pdfs/qr-poster/${school.id}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline"
          >
            Download Gate QR Poster PDF
          </a>
          <Link href={`/whatsapp-simulator?code=${school.joinCode}`} className="btn btn-emerald">
            Test Parent WhatsApp Chat
          </Link>
        </div>
      </div>

      <section className="grid-4">
        <div className="card">
          <div className="kpi-label">Active Enrolled Pupils</div>
          <div className="kpi-value">{kpis.activePupilCount}</div>
          <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
            Billable headcount (applicants excluded)
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Pending WhatsApp Admissions</div>
          <div className="kpi-value" style={{ color: kpis.pendingApplicationCount > 0 ? "var(--amber)" : "var(--emerald)" }}>
            {kpis.pendingApplicationCount}
          </div>
          {hasPermission(role, "admissions:approve") ? (
            <Link href="/admissions" style={{ fontSize: 12.5, color: "var(--teal)", fontWeight: 600 }}>
              Open Approval Queue →
            </Link>
          ) : (
            <span style={{ fontSize: 12, color: "var(--muted)" }}>Managed by Admissions</span>
          )}
        </div>
        <div className="card">
          <div className="kpi-label">Fees Collected ({school.currency})</div>
          <div className="kpi-value" style={{ color: "var(--emerald)" }}>
            {school.currency} {kpis.totalCollected.toFixed(0)}
          </div>
          <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
            Outstanding: {school.currency} {kpis.totalOutstanding.toFixed(0)} • {kpis.pendingPaymentCount} slip(s) to verify
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Today&apos;s Attendance</div>
          <div className="kpi-value">{kpis.attendancePct}%</div>
          {hasPermission(role, "attendance:mark") ? (
            <Link href="/attendance" style={{ fontSize: 12.5, color: "var(--teal)", fontWeight: 600 }}>
              Mark 30-Sec Roll Call →
            </Link>
          ) : (
            <span style={{ fontSize: 12, color: "var(--muted)" }}>Updated daily by teachers</span>
          )}
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Quick Actions</h3>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {hasPermission(role, "admissions:approve") && (
              <Link href="/admissions" className="btn btn-primary">
                Review Admissions ({kpis.pendingApplicationCount})
              </Link>
            )}
            {hasPermission(role, "fees:view") && (
              <Link href="/fees" className="btn btn-emerald">
                Verify Fee Slips ({kpis.pendingPaymentCount})
              </Link>
            )}
            {hasPermission(role, "attendance:mark") && (
              <Link href="/reports" className="btn btn-outline">
                Term Report Cards
              </Link>
            )}
            {hasPermission(role, "broadcasts:send_school") && (
              <Link href="/broadcasts" className="btn btn-outline">
                Send Parent Broadcast
              </Link>
            )}
            {hasPermission(role, "pupils:create_walkin") && (
              <Link href="/pupils" className="btn btn-outline">
                Add Walk-In Pupil
              </Link>
            )}
            {hasPermission(role, "exports:download") && (
              <a href={`/api/pupils/export?schoolId=${school.id}`} className="btn btn-outline">
                Export Roster CSV
              </a>
            )}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>School Subscription &amp; Automation Usage</h3>
          <p style={{ margin: "0 0 8px", fontSize: 13.5, color: "var(--muted)" }}>
            Estimated {school.billingCycle} invoice (based strictly on {kpis.activePupilCount} active
            pupil(s), min ${school.minMonthlyFee}/mo):{" "}
            <strong style={{ color: "var(--navy)" }}>${kpis.currentSubscriptionDue.toFixed(2)}</strong>
          </p>
          <div style={{ display: "flex", gap: 14, fontSize: 13 }}>
            <span>WhatsApp Notices Sent: <strong>{usage.waTemplatesSent}</strong></span>
            <span>AI Doc/Slip Scans: <strong>{usage.aiExtractionsCount}</strong></span>
          </div>
        </div>
      </section>
    </div>
  );
}
