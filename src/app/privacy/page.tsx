import Link from "next/link";
import { PrintLegalButton } from "@/components/PrintLegalButton";

export const metadata = {
  title: "Privacy Policy (Kenya DPA 2019 Compliant) | SchoolFlow",
  description:
    "SchoolFlow Privacy Policy compliant with the Kenya Data Protection Act, 2019 (Cap 411C), ODPC Regulations, and Section 33 Children's Data protections.",
};

export default function PrivacyPolicyPage() {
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
            <Link href="/terms" className="nav-link">Terms &amp; DPA Addendum</Link>
            <Link href="/login" className="nav-link">Staff Sign In</Link>
          </nav>
        </div>
      </header>

      <main className="container" style={{ maxWidth: 900, display: "grid", gap: 18 }}>
        <section className="hero-banner" style={{ marginBottom: 0, padding: "26px 28px" }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <span className="badge" style={{ background: "rgba(16,185,129,0.22)", color: "#a7f3d0" }}>
              Kenya Data Protection Act, 2019 (Cap 411C)
            </span>
            <span className="badge" style={{ background: "rgba(255,255,255,0.14)", color: "#e2e8f0" }}>
              ODPC Aligned • Section 33 Child Data Ready
            </span>
          </div>
          <h1 style={{ margin: "0 0 8px", fontSize: 28 }}>Privacy Policy — Republic of Kenya</h1>
          <p style={{ margin: 0, color: "#cbd5e1", fontSize: 14.5 }}>
            Effective Date: December 24, 2026 • Last Updated: December 24, 2026
          </p>
        </section>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>
            Applies to all Kenyan schools, parents, legal guardians, pupils, and school staff using SchoolFlow.
          </span>
          <PrintLegalButton label="Print / Save Privacy Policy PDF" />
        </div>

        <article className="card" style={{ display: "grid", gap: 18, lineHeight: 1.65, fontSize: 14.5 }}>
          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              1. Introduction &amp; Legal Roles (Data Controller vs. Data Processor)
            </h2>
            <p style={{ margin: "0 0 8px" }}>
              <strong>SchoolFlow</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) provides a multi-school
              WhatsApp-first school administration, admissions, fee-receipting, attendance, and parent communication
              platform. We are committed to protecting the privacy and fundamental rights of children, parents,
              guardians, and school staff in strict accordance with the{" "}
              <strong>Kenya Data Protection Act, 2019 (Cap 411C)</strong> (&ldquo;DPA 2019&rdquo;), the{" "}
              <strong>Data Protection (General) Regulations, 2021</strong>, and guidance issued by the{" "}
              <strong>Office of the Data Protection Commissioner (ODPC)</strong>.
            </p>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>
                <strong>Each Onboarded School is the Data Controller:</strong> The school enrolling your child determines
                why and how pupil, parent, fee, attendance, and academic records are collected and used. Under the{" "}
                <em>Data Protection (Registration of Data Controllers and Data Processors) Regulations, 2021</em>,
                educational institutions in Kenya are required to register with the ODPC.
              </li>
              <li>
                <strong>SchoolFlow is the Data Processor:</strong> We process pupil and guardian personal data strictly
                on the documented instructions of each School under our{" "}
                <Link href="/terms" style={{ color: "var(--teal)", fontWeight: 600 }}>
                  Data Processing Agreement (DPA Addendum)
                </Link>
                , and never sell, rent, or monetize pupil or parent information.
              </li>
              <li>
                <strong>SchoolFlow as Data Controller (Platform Operations):</strong> We act as Data Controller only for
                school staff account credentials, school subscription billing records, and platform security logs.
              </li>
            </ul>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              2. Protection of Children&apos;s Data (Section 33, Kenya DPA 2019)
            </h2>
            <p style={{ margin: "0 0 8px" }}>
              Under <strong>Section 33 of the Kenya Data Protection Act, 2019</strong>, any individual under 18 years
              of age is a child entitled to heightened data protection. SchoolFlow enforces the following mandatory
              safeguards:
            </p>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>
                <strong>Verifiable Parental / Legal Guardian Consent:</strong> No child&apos;s application is processed
                without explicit, verifiable consent from a parent or legal guardian captured and timestamped via
                WhatsApp or the school&apos;s public admissions micro-site.
              </li>
              <li>
                <strong>Best Interests of the Child:</strong> Pupil records are processed exclusively for educational
                administration, student safety (such as allergy/medical alerts and daily attendance notifications), fee
                receipting, and issuing official school documents (Admission Letters, Term Report Cards, Student ID
                Cards).
              </li>
              <li>
                <strong>Zero Commercialization or Profiling:</strong> We never use children&apos;s data for behavioural
                advertising, marketing, commercial profiling, or training third-party public AI models.
              </li>
              <li>
                <strong>No Public Exposure:</strong> Pupil names, photographs, birth certificates, grades, and medical
                alerts are never published publicly. All uploaded documents reside inside a private, tenant-isolated
                vault accessible only via time-limited HMAC-signed links for authorized school staff.
              </li>
            </ul>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              3. Categories of Personal &amp; Sensitive Personal Data We Process
            </h2>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Data Elements Collected</th>
                    <th>Lawful Basis (Kenya DPA 2019)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Pupil Identity &amp; Academic Data</strong></td>
                    <td>Full legal name, date of birth, gender, birth certificate number &amp; scan, assigned class/grade, admission number, attendance logs, term scores &amp; remarks.</td>
                    <td>Verifiable Parental Consent (Sec 33) &amp; School Enrolment Administration (Sec 30(1)(b)).</td>
                  </tr>
                  <tr>
                    <td><strong>Sensitive Health Data (Sec 44–46)</strong></td>
                    <td>Known allergies (e.g., peanuts, medication) and chronic medical notes (e.g., asthma inhaler instructions) printed on teacher rosters and Student ID emergency notices.</td>
                    <td>Explicit Parental Consent (Sec 33 &amp; 45) &amp; Vital Interests of the Child (Sec 30(1)(d)).</td>
                  </tr>
                  <tr>
                    <td><strong>Parent / Guardian Data</strong></td>
                    <td>Full name, relationship to pupil, WhatsApp phone number, residential area/address, emergency contact name &amp; phone, and consent timestamps.</td>
                    <td>Contractual Necessity &amp; Consent (Sec 30(1)(a)–(b)).</td>
                  </tr>
                  <tr>
                    <td><strong>Fee &amp; Payment Records</strong></td>
                    <td>Term tuition invoices, M-Pesa / mobile-money or bank transfer slips, transaction reference codes, verified receipt numbers.</td>
                    <td>Contractual Necessity &amp; Statutory Accounting Obligations (Sec 30(1)(b)–(c)).</td>
                  </tr>
                  <tr>
                    <td><strong>School Staff Accounts</strong></td>
                    <td>Staff name, work email, phone number, role (Principal, Bursar, Teacher, Admin), and salted <code>scrypt</code> password hash.</td>
                    <td>Employment / Institutional Authorization &amp; Legitimate Security Interests.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              4. WhatsApp Messaging &amp; Automated Document Reading
            </h2>
            <p style={{ margin: 0 }}>
              When parents interact with a School&apos;s WhatsApp desk (e.g. sending <code>JOIN-SCHOOLCODE</code>,
              uploading a Birth Certificate photo, or sending an M-Pesa/bank payment slip), messages travel via the{" "}
              <strong>Meta WhatsApp Business Cloud API</strong>. Where enabled by the School, automated document
              extraction reads text fields (name, DOB, certificate number, payment amount/reference) to save parents
              manual typing. <strong>No enrollment or fee receipt is finalized solely by automated means</strong>—authorized
              school staff review and approve applications and fee slips in accordance with{" "}
              <strong>Section 35 of the DPA 2019</strong> (rights regarding automated decision-making).
            </p>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              5. Cross-Border Data Transfers (Sections 48 &amp; 49, Kenya DPA 2019)
            </h2>
            <p style={{ margin: "0 0 8px" }}>
              To provide reliable 99.9% uptime and instant WhatsApp delivery, SchoolFlow uses vetted global cloud
              infrastructure located outside Kenya:
            </p>
            <ul style={{ margin: "0 0 8px", paddingLeft: 20 }}>
              <li><strong>Railway (United States — US-East):</strong> Encrypted PostgreSQL database, Redis cache, and persistent private document vault.</li>
              <li><strong>Vercel (Global Edge / US &amp; EU):</strong> Public web interface and stateless API proxy (stores zero pupil database records).</li>
              <li><strong>Meta Platforms, Inc. (WhatsApp Cloud API):</strong> End-to-end encrypted transport for parent WhatsApp conversations.</li>
              <li><strong>Optional AI Document Extraction Providers (when enabled):</strong> Stateless, zero-data-retention OCR parsing of uploaded slips/certificates.</li>
            </ul>
            <p style={{ margin: 0 }}>
              All cross-border transfers comply with <strong>Sections 48 and 49 of the DPA 2019</strong> and the{" "}
              <em>Data Protection (General) Regulations, 2021</em> through binding data protection safeguards (Standard
              Contractual Clauses / equivalent contractual security controls), TLS 1.3 encryption in transit, strict
              tenant isolation, and explicit informed parental consent obtained prior to submission.
            </p>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              6. Technical &amp; Organizational Security Safeguards (Section 41)
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li><strong>Strict Multi-School Tenant Isolation:</strong> Every database query enforces school-scoped filtering alongside PostgreSQL Row-Level Security (RLS) so School A can never read or modify School B&apos;s records.</li>
              <li><strong>Role-Based Access Control (RBAC):</strong> Teachers see only attendance and academic rosters; Bursars see only fee ledgers; Principals control admissions and settings; Super-Admins cannot bypass school audit boundaries without explicit authorization.</li>
              <li><strong>Private Signed Document Vault:</strong> Birth certificates and payment slips are never hosted on public URLs; previews require server-verified, time-expiring HMAC-SHA256 tokens.</li>
              <li><strong>Strong Authentication:</strong> Staff passwords are hashed with salted <code>scrypt</code>; sessions use signed <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite=Lax</code> cookies.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              7. Data Retention &amp; Deletion Schedule
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li><strong>Active Pupils &amp; Guardians:</strong> Retained for the duration of the pupil&apos;s enrollment and any statutory archive period required under Kenyan education and tax laws.</li>
              <li><strong>Incomplete / Unapproved Applications:</strong> Automatically flagged for review and permanently deleted within <strong>90 days</strong> unless admitted or waitlisted with parental consent.</li>
              <li><strong>Fee Payment Proofs &amp; Receipts:</strong> Retained for up to <strong>7 years</strong> to satisfy Kenyan financial and tax audit requirements.</li>
              <li><strong>School Account Offboarding:</strong> Upon written termination by a School, SchoolFlow provides a full CSV/document export and permanently deletes or anonymizes all tenant pupil data within <strong>30 days</strong>.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              8. Your Data Protection Rights (Sections 26–40, Kenya DPA 2019)
            </h2>
            <p style={{ margin: "0 0 8px" }}>
              Parents, legal guardians, and school staff in Kenya have the statutory right to:
            </p>
            <ul style={{ margin: "0 0 8px", paddingLeft: 20 }}>
              <li><strong>Be Informed (Sec 26(a)):</strong> Know how and why your child&apos;s data is being collected and used.</li>
              <li><strong>Access Your Data (Sec 26(b)):</strong> Request a copy of personal data held about you or your child.</li>
              <li><strong>Rectification (Sec 26(d)):</strong> Correct inaccurate or outdated details (e.g. allergy updates, phone numbers, spelling of legal names).</li>
              <li><strong>Erasure / Deletion (Sec 26(e) &amp; Sec 40):</strong> Request deletion of inaccurate, excessive, or unlawfully held data, or data no longer required for school administration.</li>
              <li><strong>Withdraw Consent (Sec 32(2)):</strong> Withdraw consent for optional communications or non-essential processing at any time (without affecting prior lawful processing).</li>
              <li><strong>Object or Restrict Processing (Sec 26(c) &amp; Sec 36)</strong> and <strong>Data Portability (Sec 38)</strong> where applicable.</li>
            </ul>
            <p style={{ margin: 0 }}>
              To exercise any right, contact your child&apos;s School Office directly (your Data Controller) or email our
              Data Protection Officer at <strong>dpo@schoolflow.app</strong>. Valid requests are processed within{" "}
              <strong>7 to 14 days</strong> in compliance with the ODPC General Regulations.
            </p>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              9. Personal Data Breach Notification (Section 43 &amp; Regulation 38)
            </h2>
            <p style={{ margin: 0 }}>
              In the event of a confirmed personal data breach affecting school or pupil records,{" "}
              <strong>SchoolFlow (Data Processor)</strong> will notify the affected School (Data Controller) without
              undue delay and no later than <strong>48 hours</strong> (targeting within 24 hours) with full incident
              details, affected categories, and remediation steps. This enables the School to notify the{" "}
              <strong>Office of the Data Protection Commissioner (ODPC) within the statutory 72-hour window</strong>{" "}
              under Section 43 of the DPA 2019, and to notify affected parents/guardians in writing where there is a
              real risk of harm.
            </p>
          </section>

          <section>
            <h2 style={{ margin: "0 0 8px", fontSize: 19, color: "var(--navy)" }}>
              10. Data Protection Officer (DPO) &amp; ODPC Complaint Rights
            </h2>
            <div className="grid-2" style={{ marginTop: 8 }}>
              <div style={{ padding: 14, borderRadius: 10, background: "#f8fafc", border: "1px solid var(--border)" }}>
                <strong style={{ display: "block", marginBottom: 4 }}>SchoolFlow Data Protection Officer</strong>
                <div style={{ fontSize: 13.5, color: "#334155" }}>
                  Email: <code>dpo@schoolflow.app</code><br />
                  Privacy Requests: <code>privacy@schoolflow.app</code><br />
                  Jurisdiction: Republic of Kenya
                </div>
              </div>
              <div style={{ padding: 14, borderRadius: 10, background: "#f0fdf4", border: "1px solid #bbf7d0" }}>
                <strong style={{ display: "block", marginBottom: 4, color: "#166534" }}>
                  Office of the Data Protection Commissioner (ODPC — Kenya)
                </strong>
                <div style={{ fontSize: 13.5, color: "#14532d" }}>
                  If unsatisfied with how your concern is handled, you have the right to lodge a complaint with the ODPC:<br />
                  Web: <a href="https://www.odpc.go.ke" target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>www.odpc.go.ke</a><br />
                  Email: <code>complaints@odpc.go.ke</code> / <code>info@odpc.go.ke</code><br />
                  Address: Britam Tower, Hospital Road, Upper Hill, Nairobi, Kenya
                </div>
              </div>
            </div>
          </section>
        </article>

        <footer style={{ textAlign: "center", padding: "4px 0 24px", fontSize: 12.5, color: "var(--muted)" }}>
          <Link href="/" style={{ color: "var(--teal)", fontWeight: 600 }}>← Back to SchoolFlow</Link> •{" "}
          <Link href="/terms" style={{ color: "var(--teal)", fontWeight: 600 }}>Terms of Service &amp; Kenya DPA Addendum</Link>
        </footer>
      </main>
    </div>
  );
}
