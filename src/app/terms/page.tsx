import Link from "next/link";
import { PrintLegalButton } from "@/components/PrintLegalButton";

export const metadata = {
  title: "Terms of Service & Kenya DPA Addendum | SchoolFlow",
  description:
    "SchoolFlow SaaS Terms of Service and Data Processing Agreement (DPA) compliant with Section 42 of the Kenya Data Protection Act, 2019.",
};

export default function TermsAndDpaPage() {
  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-dot">S</span>
            <span>SchoolFlow</span>
          </Link>
          <nav className="nav-links">
            <Link href="/" className="nav-link">Home</Link>
            <Link href="/privacy" className="nav-link">Privacy Policy</Link>
            <Link href="/login" className="nav-link">Staff Sign In</Link>
          </nav>
        </div>
      </header>

      <main className="container" style={{ maxWidth: 900, display: "grid", gap: 18 }}>
        <section className="hero-banner" style={{ marginBottom: 0, padding: "26px 28px" }}>
          <span className="badge" style={{ background: "rgba(16,185,129,0.22)", color: "#a7f3d0", marginBottom: 10 }}>
            Section 42 Kenya DPA 2019 • Controller–Processor Agreement
          </span>
          <h1 style={{ margin: "0 0 8px", fontSize: 28 }}>
            Terms of Service &amp; Kenya Data Processing Agreement (DPA)
          </h1>
          <p style={{ margin: 0, color: "#cbd5e1", fontSize: 14.5 }}>
            Governing Law: Laws of the Republic of Kenya • Effective Date: December 24, 2026
          </p>
        </section>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>
            Binding between SchoolFlow (Data Processor) and each onboarded School (Data Controller).
          </span>
          <PrintLegalButton label="Print / Save Terms & DPA PDF" />
        </div>

        <article className="card" style={{ display: "grid", gap: 18, lineHeight: 1.65, fontSize: 14.5 }}>
          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              1. Subscription &amp; Per-Active-Pupil Billing Terms
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li><strong>Fair Headcount Metering:</strong> Schools are billed strictly on active enrolled pupils (<code>status = active</code>). Pending applicants, waitlisted, transferred, graduated, or withdrawn records are never billed.</li>
              <li><strong>14-Day Pilot:</strong> New schools start with a zero-risk 14-day pilot before termly, monthly, or annual invoicing begins.</li>
              <li><strong>Data Ownership:</strong> Each School retains 100% ownership of its pupil records, parent contacts, fee ledgers, attendance history, and uploaded documents at all times.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              2. Data Controller Obligations (The School — Kenya DPA 2019)
            </h2>
            <p style={{ margin: "0 0 8px" }}>By onboarding onto SchoolFlow, the School represents and warrants that it shall:</p>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>Maintain valid registration as a Data Controller with the <strong>Office of the Data Protection Commissioner (ODPC)</strong> under the <em>Data Protection (Registration of Data Controllers and Data Processors) Regulations, 2021</em> (mandatory for Kenyan education institutions).</li>
              <li>Ensure verifiable parental/legal guardian consent is obtained prior to enrolling any child under 18 (Section 33, DPA 2019), including for walk-in office registrations entered by school staff.</li>
              <li>Assign staff accounts strictly by least-privilege role (Principal, Admissions Admin, Bursar, Class Teacher) and immediately deactivate accounts of departing staff.</li>
              <li>Not instruct SchoolFlow to send unsolicited commercial spam or publish pupils&apos; personal data publicly without explicit parental consent.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              3. Data Processor Obligations (SchoolFlow — Section 42, Kenya DPA 2019)
            </h2>
            <p style={{ margin: "0 0 8px" }}>As Data Processor, SchoolFlow legally commits to:</p>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li><strong>Documented Instructions Only:</strong> Process School and pupil personal data solely to deliver the SchoolFlow services configured by the School, and never for independent commercial resale or advertising.</li>
              <li><strong>Confidentiality &amp; Security (Section 41):</strong> Maintain PostgreSQL multi-tenant Row-Level Security, encrypted transport (TLS 1.3), salted <code>scrypt</code> password hashing, private HMAC-signed document storage, and staff confidentiality obligations.</li>
              <li><strong>48-Hour Breach Notification SLA (Section 43):</strong> Notify the School&apos;s designated Principal/DPO within <strong>48 hours</strong> (targeting 24 hours) of becoming aware of any confirmed personal data breach affecting the School&apos;s tenant, enabling the School to meet its statutory <strong>72-hour ODPC reporting obligation</strong>.</li>
              <li><strong>Data Subject Rights &amp; DPIA Assistance:</strong> Assist the School promptly with parental access, rectification, deletion, portability requests, and Data Protection Impact Assessments (DPIAs) under Section 31 of the DPA 2019.</li>
              <li><strong>Return &amp; Deletion on Termination:</strong> Provide full data export (CSV + documents) upon termination and permanently erase all School tenant copies within 30 days unless Kenyan law requires retention.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              4. Authorized Sub-Processors &amp; Cross-Border Transfers (Sections 48–49)
            </h2>
            <p style={{ margin: "0 0 8px" }}>
              The School authorizes SchoolFlow to engage the following vetted sub-processors under written data
              protection safeguards equivalent to the Kenya DPA 2019:
            </p>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Sub-Processor</th>
                    <th>Purpose</th>
                    <th>Region</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Railway Corp.</strong></td>
                    <td>Backend API hosting, PostgreSQL database, Redis cache, encrypted private vault volume</td>
                    <td>United States (US-East)</td>
                  </tr>
                  <tr>
                    <td><strong>Vercel Inc.</strong></td>
                    <td>Web frontend hosting &amp; stateless edge proxy (no pupil database storage)</td>
                    <td>Global Edge / US &amp; EU</td>
                  </tr>
                  <tr>
                    <td><strong>Meta Platforms, Inc.</strong></td>
                    <td>WhatsApp Business Cloud API message &amp; PDF delivery</td>
                    <td>Global / US &amp; EU</td>
                  </tr>
                  <tr>
                    <td><strong>AI Extraction Provider (Optional)</strong></td>
                    <td>Zero-retention automated extraction of birth certificates &amp; payment slips when enabled</td>
                    <td>US / EU</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              5. Governing Law &amp; Dispute Resolution
            </h2>
            <p style={{ margin: 0 }}>
              These Terms and this Data Processing Agreement are governed by and construed in accordance with the{" "}
              <strong>Laws of the Republic of Kenya</strong>, including the Data Protection Act, 2019 (Cap 411C). Any
              dispute shall first be resolved amicably in good faith within 30 days, failing which parties submit to
              the jurisdiction of the courts of Kenya or statutory proceedings before the Office of the Data Protection
              Commissioner (ODPC).
            </p>
          </section>
        </article>

        <footer style={{ textAlign: "center", padding: "4px 0 24px", fontSize: 12.5, color: "var(--muted)" }}>
          <Link href="/" style={{ color: "var(--teal)", fontWeight: 600 }}>← Back to SchoolFlow</Link> •{" "}
          <Link href="/privacy" style={{ color: "var(--teal)", fontWeight: 600 }}>Kenya DPA 2019 Privacy Policy</Link>
        </footer>
      </main>
    </div>
  );
}
