import Link from "next/link";
import { PublicSchoolApplyForm } from "@/components/PublicSchoolApplyForm";

export const dynamic = "force-dynamic";

interface PublicSchoolPayload {
  school: {
    id: number;
    name: string;
    joinCode: string;
    currency: string;
    address: string;
    officePhone: string;
    currentTermName: string;
    faqHandbook: string;
    paymentInstructions: string;
  };
  classes: Array<{
    id: number;
    gradeLevel: string;
    streamName: string;
    termTuition: number;
    capacity: number;
    openSeats: number;
  }>;
  waNumber: string;
}

async function loadPublicSchool(joinCode: string): Promise<PublicSchoolPayload | null> {
  const baseUrl = (
    process.env.BACKEND_API_URL || "https://student-waaa-production.up.railway.app"
  ).replace(/\/$/, "");
  try {
    const res = await fetch(`${baseUrl}/api/public/schools/${encodeURIComponent(joinCode)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as PublicSchoolPayload;
  } catch {
    return null;
  }
}

export default async function PublicSchoolMicroSitePage({
  params,
}: {
  params: Promise<{ joinCode: string }>;
}) {
  const { joinCode } = await params;
  const data = await loadPublicSchool(joinCode);

  if (!data) {
    return (
      <div>
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="brand">
              <span className="brand-dot">S</span>
              <span>SchoolFlow</span>
            </Link>
            <Link href="/" className="nav-link">
              ← Back to Home
            </Link>
          </div>
        </header>
        <main className="container" style={{ maxWidth: 640, paddingTop: 48 }}>
          <div className="card" style={{ textAlign: "center", display: "grid", gap: 12, padding: 32 }}>
            <span className="badge badge-amber" style={{ margin: "0 auto" }}>404 • Admissions Page Not Found</span>
            <h1 style={{ margin: 0, fontSize: 24 }}>We couldn&apos;t find a school with code &ldquo;{joinCode}&rdquo;</h1>
            <p style={{ margin: 0, color: "var(--muted)" }}>
              Double-check the join code printed on your school gate poster, or browse active schools on SchoolFlow.
            </p>
            <div>
              <Link href="/" className="btn btn-primary">
                Browse SchoolFlow Directory
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const { school, classes, waNumber } = data;
  const totalOpenSeats = classes.reduce((sum, c) => sum + c.openSeats, 0);
  const waDirectUrl = `https://wa.me/${waNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    `JOIN-${school.joinCode}`,
  )}`;

  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-dot" style={{ background: "#0f766e" }}>
              {school.name.slice(0, 1).toUpperCase()}
            </span>
            <span>{school.name}</span>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="badge badge-green">Code: JOIN-{school.joinCode}</span>
            <Link href="/login" className="nav-link">
              Staff Login
            </Link>
          </div>
        </div>
      </header>

      <main className="container" style={{ maxWidth: 980, display: "grid", gap: 22 }}>
        {/* HERO */}
        <section className="hero-banner" style={{ marginBottom: 0 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <span className="badge" style={{ background: "rgba(16,185,129,0.22)", color: "#a7f3d0" }}>
              {school.currentTermName} Admissions Open
            </span>
            <span className="badge" style={{ background: "rgba(255,255,255,0.14)", color: "#e2e8f0" }}>
              {totalOpenSeats} Open Seats Available
            </span>
          </div>

          <h1 style={{ margin: "0 0 8px", fontSize: 32, lineHeight: 1.15 }}>{school.name}</h1>
          <p style={{ margin: "0 0 18px", color: "#cbd5e1", fontSize: 15, maxWidth: 720 }}>
            Register your child in under 2 minutes directly on WhatsApp — no app downloads, no
            paper queues. Receive your official Admission Letter PDF &amp; fee receipts straight to
            your phone.
          </p>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}>
            <a href={waDirectUrl} target="_blank" rel="noreferrer" className="btn btn-emerald">
              Register on WhatsApp (JOIN-{school.joinCode})
            </a>
            <Link
              href={{ pathname: "/whatsapp-simulator", query: { code: school.joinCode } }}
              className="btn btn-primary"
            >
              Try Interactive WhatsApp Demo
            </Link>
            <a
              href={`/api/pdfs/qr-poster/${school.id}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline"
              style={{ background: "rgba(255,255,255,0.12)", color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}
            >
              Download Gate QR Poster PDF
            </a>
          </div>

          <div style={{ display: "flex", gap: 20, flexWrap: "wrap", fontSize: 13, color: "#cbd5e1" }}>
            <span>📍 {school.address}</span>
            <span>📞 Office: {school.officePhone}</span>
          </div>
        </section>

        {/* TUITION & OPEN SEATS */}
        <section className="card" style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 20 }}>Term Tuition &amp; Live Class Availability</h2>
              <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13 }}>
                Real-time seat availability for {school.currentTermName}
              </p>
            </div>
            <span className="badge badge-blue">Currency: {school.currency}</span>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Class / Stream</th>
                  <th>Term Tuition</th>
                  <th>Capacity</th>
                  <th>Open Seats</th>
                </tr>
              </thead>
              <tbody>
                {classes.map((c) => {
                  const enrolled = Math.max(0, c.capacity - c.openSeats);
                  const fillPct = c.capacity > 0 ? Math.min(100, Math.round((enrolled / c.capacity) * 100)) : 0;
                  return (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.gradeLevel} {c.streamName}</strong>
                      </td>
                      <td>
                        <strong>{school.currency} {c.termTuition.toLocaleString()}</strong> / term
                      </td>
                      <td style={{ minWidth: 160 }}>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          {enrolled} / {c.capacity} enrolled ({fillPct}%)
                        </div>
                        <div className="prog-track">
                          <div
                            className="prog-bar"
                            style={{
                              width: `${fillPct}%`,
                              background: fillPct >= 90 ? "#dc2626" : "#0f766e",
                            }}
                          />
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${c.openSeats > 0 ? "badge-green" : "badge-red"}`}>
                          {c.openSeats > 0 ? `${c.openSeats} seats open` : "Waitlist Only"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* HANDBOOK & PAYMENT INFO */}
        <section className="grid-2">
          <div className="card" style={{ display: "grid", gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>Parent Handbook &amp; Admissions Info</h3>
            <p style={{ margin: 0, color: "#334155", fontSize: 14, lineHeight: 1.6 }}>
              {school.faqHandbook}
            </p>
          </div>
          <div className="card" style={{ display: "grid", gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>Official Fee Payment Instructions</h3>
            <p style={{ margin: 0, color: "#334155", fontSize: 14, lineHeight: 1.6 }}>
              {school.paymentInstructions}
            </p>
            <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
              After paying, snap a photo of your bank/mobile-money slip and send it on WhatsApp for
              an instant verified PDF receipt.
            </div>
          </div>
        </section>

        {/* BROWSER FALLBACK FORM */}
        <div id="apply-online">
          <PublicSchoolApplyForm
          joinCode={school.joinCode}
          schoolName={school.name}
          waNumber={waNumber}
          classes={classes}
        />
        </div>

        <footer style={{ textAlign: "center", padding: "8px 0 74px", fontSize: 12.5, color: "var(--muted)" }}>
          Powered by <Link href="/" style={{ fontWeight: 700, color: "var(--teal)" }}>SchoolFlow</Link> • <Link href="/privacy" style={{ color: "var(--teal)", fontWeight: 600 }}>Kenya DPA 2019 Privacy Policy</Link> • <Link href="/terms" style={{ color: "var(--teal)", fontWeight: 600 }}>Terms &amp; DPA</Link>
        </footer>
      </main>

      {/* Sticky Smartphone Action Bar for Parents */}
      <div className="mobile-sticky-cta">
        <a href={waDirectUrl} target="_blank" rel="noreferrer" className="btn btn-emerald" style={{ flex: 1 }}>
          WhatsApp Register
        </a>
        <a href="#apply-online" className="btn btn-primary" style={{ flex: 1 }}>
          Apply Online
        </a>
      </div>
    </div>
  );
}
