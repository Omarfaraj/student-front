import Link from "next/link";
import { redirect } from "next/navigation";
import { fetchBillingFromBackend, getSessionFromBackend } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function SuperAdminSchoolsPage() {
  const session = await getSessionFromBackend();
  if (!session) redirect("/login?next=/schools");
  if (session.role !== "super_admin") redirect("/dashboard");

  const report = await fetchBillingFromBackend();
  if (!report) redirect("/dashboard");

  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-dot">S</span>
            <span>SchoolFlow • Super-Admin</span>
          </Link>
          <nav className="nav-links">
            <Link href="/schools" className="nav-link active">Tenant Schools</Link>
            <Link href="/billing" className="nav-link">Per-Pupil Billing</Link>
            <Link href="/onboarding" className="nav-link">+ Onboard School</Link>
            <Link href="/dashboard" className="nav-link">School Portal</Link>
            <span className="badge badge-green">{session.email}</span>
          </nav>
        </div>
      </header>

      <main className="container" style={{ display: "grid", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>Multi-School Tenant Directory</h1>
            <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
              Platform-wide overview of onboarded schools, WhatsApp routing modes, and active-pupil
              enrollment.
            </p>
          </div>
          <Link href="/onboarding" className="btn btn-emerald">+ Provision New School</Link>
        </div>

        <section className="card">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>School Tenant</th>
                  <th>WhatsApp Mode</th>
                  <th>Active Pupils (Billable)</th>
                  <th>Applicants (Free)</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {report.schools.map((row) => (
                  <tr key={row.school.id}>
                    <td>
                      <strong>{row.school.name}</strong>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>
                        Code: <code>JOIN-{row.school.joinCode}</code>
                      </div>
                    </td>
                    <td><span className="badge badge-slate">{row.school.whatsappMode}</span></td>
                    <td><strong>{row.activePupils}</strong></td>
                    <td>{row.nonBillableCount}</td>
                    <td>{row.school.planTier.toUpperCase()} (${row.school.ratePerPupil.toFixed(2)}/mo)</td>
                    <td>
                      <span className={`badge ${row.school.status === "active" ? "badge-green" : "badge-blue"}`}>
                        {row.school.status}
                      </span>
                    </td>
                    <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <Link href={`/dashboard?schoolId=${row.school.id}`} className="btn btn-outline" style={{ padding: "4px 9px", fontSize: 12 }}>
                        Support Portal
                      </Link>
                      <a
                        href={`/api/pdfs/qr-poster/${row.school.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline"
                        style={{ padding: "4px 9px", fontSize: 12 }}
                      >
                        QR PDF
                      </a>
                    </td>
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
