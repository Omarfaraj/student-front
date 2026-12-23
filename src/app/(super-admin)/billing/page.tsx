import Link from "next/link";
import { redirect } from "next/navigation";
import { fetchBillingFromBackend, getSessionFromBackend } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function SuperAdminBillingPage() {
  const session = await getSessionFromBackend();
  if (!session) redirect("/login?next=/billing");
  if (session.role !== "super_admin") redirect("/dashboard");

  const report = await fetchBillingFromBackend();
  if (!report) redirect("/dashboard");
  const estGrossProfit = Math.max(0, report.totalMrrUsd - report.totalEstApiCostUsd);
  const marginPct =
    report.totalMrrUsd > 0 ? Math.round((estGrossProfit / report.totalMrrUsd) * 100) : 100;

  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-dot">S</span>
            <span>SchoolFlow • Super-Admin</span>
          </Link>
          <nav className="nav-links">
            <Link href="/schools" className="nav-link">Tenant Schools</Link>
            <Link href="/billing" className="nav-link active">Per-Pupil Billing</Link>
            <Link href="/onboarding" className="nav-link">+ Onboard School</Link>
            <Link href="/dashboard" className="nav-link">School Portal</Link>
            <span className="badge badge-green">{session.email}</span>
          </nav>
        </div>
      </header>

      <main className="container" style={{ display: "grid", gap: 18 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24 }}>Per-Active-Pupil Metering &amp; SaaS Revenue</h1>
          <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
            Counts strictly <code>status = &apos;active&apos;</code> pupils per school (enquiries,
            pending applicants, and alumni are never billed).
          </p>
        </div>

        <section className="grid-4">
          <div className="card">
            <div className="kpi-label">Onboarded Schools</div>
            <div className="kpi-value">{report.totalSchools}</div>
          </div>
          <div className="card">
            <div className="kpi-label">Total Billable Pupils</div>
            <div className="kpi-value">{report.totalBillablePupils}</div>
          </div>
          <div className="card">
            <div className="kpi-label">Monthly Run-Rate (MRR)</div>
            <div className="kpi-value" style={{ color: "var(--emerald)" }}>
              ${report.totalMrrUsd.toFixed(2)}
            </div>
          </div>
          <div className="card">
            <div className="kpi-label">Est. Gross Margin</div>
            <div className="kpi-value">{marginPct}%</div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              Est. WA + AI API cost: ${report.totalEstApiCostUsd.toFixed(2)}
            </div>
          </div>
        </section>

        <section className="card">
          <h3 style={{ marginTop: 0 }}>School-by-School Metering Ledger</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>School</th>
                  <th>Plan &amp; Cycle</th>
                  <th>Active Pupils</th>
                  <th>Min Floor / Mo</th>
                  <th>Next Cycle Invoice</th>
                  <th>WA Templates / AI Scans</th>
                  <th>Est. API Cost</th>
                </tr>
              </thead>
              <tbody>
                {report.schools.map((row) => (
                  <tr key={row.school.id}>
                    <td><strong>{row.school.name}</strong></td>
                    <td>{row.school.planTier.toUpperCase()} • {row.school.billingCycle}</td>
                    <td><strong>{row.activePupils}</strong></td>
                    <td>${row.school.minMonthlyFee.toFixed(2)}</td>
                    <td><strong>${row.cycleInvoice.toFixed(2)}</strong></td>
                    <td>{row.usage.waTemplatesSent} WA • {row.usage.aiExtractionsCount} AI</td>
                    <td>${row.estApiCost.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
