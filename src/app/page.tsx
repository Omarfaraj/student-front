import Link from "next/link";
import { fetchSchoolsFromBackend } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const schools = await fetchSchoolsFromBackend();

  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-dot">S</span>
            <span>SchoolFlow</span>
          </Link>
          <nav className="nav-links">
            <Link href="/dashboard" className="nav-link">School Portal</Link>
            <Link href="/whatsapp-simulator" className="nav-link">WhatsApp Simulator</Link>
            <Link href="/onboarding" className="nav-link">Onboard School</Link>
            <Link href="/schools" className="nav-link">Super-Admin</Link>
            <Link href="/login" className="btn btn-emerald" style={{ padding: "5px 11px", fontSize: 12.5 }}>Staff Sign In</Link>
          </nav>
        </div>
      </header>

      <main className="container">
        <section className="hero-banner">
          <span className="badge badge-green" style={{ marginBottom: 12 }}>
            Core Platform Ready • {schools.length} Active Tenant Schools
          </span>
          <h1 style={{ margin: "0 0 10px 0", fontSize: 32, lineHeight: 1.18 }}>
            Multi-School WhatsApp-First Administration Platform
          </h1>
          <p style={{ margin: "0 0 20px 0", maxWidth: 680, color: "#cbd5e1", fontSize: 15.5 }}>
            Parents register pupils, upload Birth Certificates and payment slips, and receive
            branded Admission Letters, Receipts, and Absence Alerts right inside WhatsApp—while
            schools pay strictly per active enrolled pupil.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/whatsapp-simulator" className="btn btn-emerald">
              Try Live WhatsApp Simulator
            </Link>
            <Link href="/admissions" className="btn btn-primary">
              Open School Portal (3-Screen Admin)
            </Link>
            <Link href="/onboarding" className="btn btn-outline">
              + Onboard a New School (30-Min Kit)
            </Link>
          </div>
        </section>

        <section className="grid-4" style={{ marginBottom: 22 }}>
          <Link href="/admissions" className="card">
            <div className="kpi-label">Screen 1 • Admissions</div>
            <h3 style={{ margin: "8px 0 6px" }}>1-Click Approval Queue</h3>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5 }}>
              Review WhatsApp intake + AI-extracted Birth Cert fields, assign a class, and auto-send
              branded Admission Letter PDFs &amp; Invoices.
            </p>
          </Link>

          <Link href="/fees" className="card">
            <div className="kpi-label">Screen 2 • Fees &amp; Receipts</div>
            <h3 style={{ margin: "8px 0 6px" }}>AI Payment-Slip Verification</h3>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5 }}>
              Confirm bank &amp; mobile-money slips in 1 click to update balances and deliver
              serialized PDF Fee Receipts on WhatsApp.
            </p>
          </Link>

          <Link href="/attendance" className="card">
            <div className="kpi-label">Screen 3 • Attendance</div>
            <h3 style={{ margin: "8px 0 6px" }}>30-Second Mobile Roll-Call</h3>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5 }}>
              Teachers tap only Absent/Late pupils—guardians receive instant private 1-to-1 WhatsApp
              safety alerts.
            </p>
          </Link>

          <Link href="/billing" className="card">
            <div className="kpi-label">Super-Admin • SaaS</div>
            <h3 style={{ margin: "8px 0 6px" }}>Per-Active-Pupil Metering</h3>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5 }}>
              Track all onboarded schools, active billable headcount (applicants excluded), MRR, and
              WhatsApp/AI API usage.
            </p>
          </Link>
        </section>

        <section className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 18 }}>Onboarded Tenant Schools</h2>
              <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13 }}>
                Each school has its own isolated records, Gate QR Poster PDF, and WhatsApp join code.
              </p>
            </div>
            <Link href="/onboarding" className="btn btn-primary">+ Add School</Link>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>School</th>
                  <th>WhatsApp Join Code</th>
                  <th>Plan</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {schools.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.name}</strong>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>{s.address}</div>
                    </td>
                    <td><code>JOIN-{s.joinCode}</code></td>
                    <td>
                      <span className="badge badge-blue">
                        {s.planTier.toUpperCase()} • ${s.ratePerPupil.toFixed(2)}/pupil/mo
                      </span>
                    </td>
                    <td style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <Link href={`/dashboard?schoolId=${s.id}`} className="btn btn-outline">
                        Open Portal
                      </Link>
                      <Link href={`/whatsapp-simulator?code=${s.joinCode}`} className="btn btn-emerald">
                        Chat on WhatsApp
                      </Link>
                      <a
                        href={`/api/pdfs/qr-poster/${s.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline"
                      >
                        Gate QR PDF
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
