import Link from "next/link";
import { fetchSchoolsFromBackend } from "@/lib/api/server";
import { RoiCalculator } from "@/components/RoiCalculator";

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
            <a href="#roi" className="nav-link">ROI Calculator</a>
            <a href="#schools" className="nav-link">Live Schools</a>
            <Link href="/whatsapp-simulator" className="nav-link">WhatsApp Demo</Link>
            <Link href="/onboarding" className="nav-link">Start Pilot</Link>
            <Link href="/login" className="btn btn-emerald" style={{ padding: "5px 12px", fontSize: 12.5 }}>
              Staff Sign In
            </Link>
          </nav>
        </div>
      </header>

      <main className="container" style={{ display: "grid", gap: 26 }}>
        {/* Hero + Live ROI Calculator Split */}
        <section id="roi" className="grid-2" style={{ alignItems: "start", gap: 20 }}>
          <div style={{ display: "grid", gap: 16 }}>
            <div className="hero-banner" style={{ marginBottom: 0 }}>
              <span className="badge badge-green" style={{ marginBottom: 12 }}>
                Zero Parent App Downloads • 95%+ WhatsApp Reach
              </span>
              <h1 style={{ margin: "0 0 12px 0", fontSize: 33, lineHeight: 1.15 }}>
                Run School Registration, Fees &amp; Attendance Right Inside WhatsApp
              </h1>
              <p style={{ margin: "0 0 20px 0", color: "#cbd5e1", fontSize: 15 }}>
                Parents scan your school gate QR code, snap Birth Certificates &amp; bank slips, and
                receive branded Admission Letters, Official PDF Receipts, and Attendance Alerts in
                seconds—while you pay strictly per active pupil.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Link href="/onboarding" className="btn btn-emerald">
                  Start 14-Day Free Pilot →
                </Link>
                <Link href="/whatsapp-simulator" className="btn btn-outline">
                  Try Interactive WhatsApp Demo
                </Link>
              </div>
            </div>

            <div className="grid-4" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
              <div className="card" style={{ padding: 14 }}>
                <div className="kpi-value" style={{ fontSize: 22, color: "var(--teal)" }}>3 Mins</div>
                <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                  Parent registration + AI Birth Certificate scan
                </div>
              </div>
              <div className="card" style={{ padding: 14 }}>
                <div className="kpi-value" style={{ fontSize: 22, color: "var(--emerald)" }}>80% Less</div>
                <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                  Manual typing, printing &amp; office phone calls
                </div>
              </div>
              <div className="card" style={{ padding: 14 }}>
                <div className="kpi-value" style={{ fontSize: 22 }}>$0 Upfront</div>
                <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                  Fair per-active-pupil billing aligned to terms
                </div>
              </div>
            </div>
          </div>

          <RoiCalculator />
        </section>

        {/* How It Works */}
        <section className="grid-4">
          <div className="card">
            <span className="badge badge-blue">Step 1 • Admissions</span>
            <h3 style={{ margin: "8px 0 6px" }}>3-Min WhatsApp Intake</h3>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5 }}>
              Parents scan your Gate QR or visit your public school link. AI reads Birth
              Certificates into your 1-click approval queue.
            </p>
          </div>
          <div className="card">
            <span className="badge badge-green">Step 2 • Fees &amp; Receipts</span>
            <h3 style={{ margin: "8px 0 6px" }}>Instant Slip-to-Receipt</h3>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5 }}>
              Parents send bank or mobile-money screenshots in WhatsApp; Bursars confirm in 1 click
              to send serialized PDF receipts.
            </p>
          </div>
          <div className="card">
            <span className="badge badge-amber">Step 3 • Daily Ops</span>
            <h3 style={{ margin: "8px 0 6px" }}>30-Sec Roll-Call &amp; Inbox</h3>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5 }}>
              Teachers tap only absent pupils on mobile for instant parent safety alerts, and office
              staff handle parent chats from one shared inbox.
            </p>
          </div>
          <div className="card">
            <span className="badge badge-slate">Step 4 • Academics</span>
            <h3 style={{ margin: "8px 0 6px" }}>PDF Reports &amp; ID Cards</h3>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5 }}>
              Deliver private Term Report Card PDFs over WhatsApp and print Student ID Cards with
              allergy alerts in 1 click.
            </p>
          </div>
        </section>

        {/* Live Onboarded Schools Directory with Public Micro-Site Links */}
        <section id="schools" className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 19 }}>Live Schools on SchoolFlow ({schools.length})</h2>
              <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13 }}>
                Every onboarded school gets a branded public admissions micro-site, printable Gate
                QR Poster PDF, and isolated WhatsApp desk.
              </p>
            </div>
            <Link href="/onboarding" className="btn btn-primary">+ Onboard Your School</Link>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>School</th>
                  <th>Public Page &amp; Code</th>
                  <th>Plan</th>
                  <th>Try Live</th>
                </tr>
              </thead>
              <tbody>
                {schools.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.name}</strong>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>{s.address}</div>
                    </td>
                    <td>
                      <code>/s/{s.joinCode}</code>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>WA: JOIN-{s.joinCode}</div>
                    </td>
                    <td>
                      <span className="badge badge-blue">
                        {s.planTier.toUpperCase()} • ${s.ratePerPupil.toFixed(2)}/pupil/mo
                      </span>
                    </td>
                    <td style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <Link href={`/s/${s.joinCode}` as "/"} className="btn btn-primary" style={{ padding: "5px 10px", fontSize: 12.5 }}>
                        Public Admissions Page
                      </Link>
                      <Link href={`/whatsapp-simulator?code=${s.joinCode}`} className="btn btn-emerald" style={{ padding: "5px 10px", fontSize: 12.5 }}>
                        WhatsApp Demo
                      </Link>
                      <a href={`/api/pdfs/qr-poster/${s.id}`} target="_blank" rel="noreferrer" className="btn btn-outline" style={{ padding: "5px 10px", fontSize: 12.5 }}>
                        Gate QR PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <footer
          style={{
            borderTop: "1px solid var(--border)",
            padding: "18px 0 8px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10,
            fontSize: 13,
            color: "var(--muted)",
          }}
        >
          <span>
            <strong>SchoolFlow</strong> • Aligned with the Kenya Data Protection Act, 2019 (Cap 411C)
          </span>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <Link href="/privacy" style={{ color: "var(--teal)", fontWeight: 600 }}>
              Privacy Policy (Kenya DPA)
            </Link>
            <Link href="/terms" style={{ color: "var(--teal)", fontWeight: 600 }}>
              Terms &amp; Data Processing Agreement
            </Link>
            <Link href="/login" style={{ color: "var(--muted)" }}>
              Staff Login
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
