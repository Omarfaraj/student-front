"use client";

import Link from "next/link";
import { useSchool } from "@/components/SchoolContext";
import { hasPermission } from "@/lib/auth/rbac";

export default function SchoolDashboardPage() {
  const { user, overview, loading } = useSchool();

  if (loading || !overview) {
    return <div className="card">Loading school dashboard...</div>;
  }

  const { school, classes, pupils, invoices, kpis, usage } = overview;
  const role = user?.role ?? "teacher";
  const collectionPct =
    kpis.totalInvoiced > 0 ? Math.round((kpis.totalCollected / kpis.totalInvoiced) * 100) : 0;

  // Compute live per-class enrollment & fee collection bars
  const classStats = classes.map((cls) => {
    const classPupils = pupils.filter((p) => p.status === "active" && p.classId === cls.id);
    const pupilIds = new Set(classPupils.map((p) => p.id));
    const classInvoices = invoices.filter((i) => pupilIds.has(i.pupilId));
    const invoiced = classInvoices.reduce((s, i) => s + i.totalDue, 0);
    const collected = classInvoices.reduce((s, i) => s + i.amountPaid, 0);
    return {
      cls,
      enrolled: classPupils.length,
      fillPct: Math.min(100, Math.round((classPupils.length / Math.max(1, cls.capacity)) * 100)),
      invoiced,
      collected,
      feePct: invoiced > 0 ? Math.round((collected / invoiced) * 100) : 0,
    };
  });

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24 }}>{school.name}</h1>
          <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
            {school.currentTermName} • Public Page: <code>/s/{school.joinCode}</code> • WA:{" "}
            <code>JOIN-{school.joinCode}</code>
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href={`/s/${school.joinCode}` as "/"} className="btn btn-outline">
            Public Admissions Page ↗
          </Link>
          <a href={`/api/pdfs/qr-poster/${school.id}`} target="_blank" rel="noreferrer" className="btn btn-outline">
            Gate QR Poster PDF
          </a>
          <Link href={`/whatsapp-simulator?code=${school.joinCode}`} className="btn btn-emerald">
            Test Parent WhatsApp
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid-4">
        <div className="card">
          <div className="kpi-label">Active Enrolled Pupils</div>
          <div className="kpi-value">{kpis.activePupilCount}</div>
          <div style={{ fontSize: 12.5, color: "var(--muted)" }}>Billable headcount (applicants free)</div>
        </div>
        <div className="card">
          <div className="kpi-label">Pending Admissions</div>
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
          <div className="kpi-label">Fees Collected ({collectionPct}%)</div>
          <div className="kpi-value" style={{ color: "var(--emerald)" }}>
            {school.currency} {kpis.totalCollected.toFixed(0)}
          </div>
          <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
            Outstanding: {school.currency} {kpis.totalOutstanding.toFixed(0)} • {kpis.pendingPaymentCount} slip(s) pending
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Today&apos;s Attendance</div>
          <div className="kpi-value">{kpis.attendancePct}%</div>
          {hasPermission(role, "attendance:mark") ? (
            <Link href="/attendance" style={{ fontSize: 12.5, color: "var(--teal)", fontWeight: 600 }}>
              30-Sec Roll Call →
            </Link>
          ) : (
            <span style={{ fontSize: 12, color: "var(--muted)" }}>Updated daily by teachers</span>
          )}
        </div>
      </section>

      {/* Option 2 Visual Charts */}
      <section className="grid-2">
        <div className="card" style={{ display: "grid", gap: 11 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0 }}>Fee Collection Progress by Class</h3>
            <span className="badge badge-green">{collectionPct}% Overall</span>
          </div>
          {classStats.map(({ cls, invoiced, collected, feePct }) => (
            <div key={cls.id} style={{ fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>{cls.gradeLevel} {cls.streamName}</strong>
                <span style={{ color: "var(--muted)" }}>
                  {school.currency} {collected.toFixed(0)} / {invoiced.toFixed(0)} ({feePct}%)
                </span>
              </div>
              <div className="prog-track">
                <div
                  className="prog-bar"
                  style={{
                    width: `${feePct}%`,
                    background: feePct >= 80 ? "#059669" : feePct >= 40 ? "#0f766e" : "#d97706",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ display: "grid", gap: 11 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0 }}>Class Enrollment Capacity</h3>
            <span className="badge badge-blue">{kpis.activePupilCount} Enrolled</span>
          </div>
          {classStats.map(({ cls, enrolled, fillPct }) => (
            <div key={cls.id} style={{ fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>{cls.gradeLevel} {cls.streamName}</strong>
                <span style={{ color: "var(--muted)" }}>
                  {enrolled} / {cls.capacity} seats ({fillPct}%)
                </span>
              </div>
              <div className="prog-track">
                <div className="prog-bar" style={{ width: `${fillPct}%`, background: "#2563eb" }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Actions & Usage */}
      <section className="grid-2">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Quick Actions</h3>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {hasPermission(role, "admissions:approve") && (
              <>
                <Link href="/admissions" className="btn btn-primary">Review Admissions ({kpis.pendingApplicationCount})</Link>
                <Link href="/inbox" className="btn btn-outline">Open WhatsApp Inbox</Link>
              </>
            )}
            {hasPermission(role, "fees:view") && (
              <Link href="/fees" className="btn btn-emerald">Verify Fee Slips ({kpis.pendingPaymentCount})</Link>
            )}
            {hasPermission(role, "attendance:mark") && (
              <Link href="/reports" className="btn btn-outline">Term Report Cards</Link>
            )}
            {hasPermission(role, "broadcasts:send_school") && (
              <Link href="/broadcasts" className="btn btn-outline">Send Parent Broadcast</Link>
            )}
            {hasPermission(role, "exports:download") && (
              <a href={`/api/pupils/export?schoolId=${school.id}`} className="btn btn-outline">Export Roster CSV</a>
            )}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Subscription &amp; Automation Usage</h3>
          <p style={{ margin: "0 0 8px", fontSize: 13.5, color: "var(--muted)" }}>
            Estimated {school.billingCycle} subscription ({kpis.activePupilCount} active pupil(s),
            min ${school.minMonthlyFee}/mo):{" "}
            <strong style={{ color: "var(--navy)" }}>${kpis.currentSubscriptionDue.toFixed(2)}</strong>
          </p>
          <div style={{ display: "flex", gap: 14, fontSize: 13 }}>
            <span>WhatsApp Notices: <strong>{usage.waTemplatesSent}</strong></span>
            <span>AI Scans: <strong>{usage.aiExtractionsCount}</strong></span>
          </div>
        </div>
      </section>
    </div>
  );
}
