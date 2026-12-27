"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

const DEMO_ACCOUNTS = [
  {
    label: "Platform Super-Admin (All Schools & Billing)",
    email: "founder@schoolflow.app",
    pass: "admin123",
    badge: "SUPER ADMIN",
  },
  {
    label: "Greenwood Primary — Principal / Owner",
    email: "principal@greenwood.edu",
    pass: "school123",
    badge: "OWNER • School #1",
  },
  {
    label: "Greenwood Primary — Bursar (Fees Only)",
    email: "bursar@greenwood.edu",
    pass: "school123",
    badge: "BURSAR • School #1",
  },
  {
    label: "Greenwood Primary — Class Teacher (Attendance)",
    email: "teacher@greenwood.edu",
    pass: "school123",
    badge: "TEACHER • School #1",
  },
  {
    label: "Sunrise Academy — Owner (School #2 Isolated)",
    email: "owner@sunrise.edu",
    pass: "school123",
    badge: "OWNER • School #2",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [demoMode, setDemoMode] = useState<boolean>(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/auth/config", { cache: "no-store" });
        if (res.ok) {
          const cfg = (await res.json()) as { demoMode?: boolean };
          if (cfg.demoMode) {
            setDemoMode(true);
            setEmail((prev) => prev || "principal@greenwood.edu");
            setPassword((prev) => prev || "school123");
          }
        }
      } catch {
        // Keep demo buttons hidden on network error
      }
    })();
  }, []);

  async function submitLogin(targetEmail: string, targetPassword: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign in failed");

      const nextParam = new URLSearchParams(window.location.search).get("next");
      const dest =
        nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
          ? nextParam
          : data.redirectTo || "/dashboard";
      router.push(dest);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    await submitLogin(email, password);
  }

  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-dot">S</span>
            <span>SchoolFlow • Staff Sign In</span>
          </Link>
          <nav className="nav-links">
            <Link href="/whatsapp-simulator" className="nav-link">WhatsApp Simulator</Link>
            <Link href="/onboarding" className="nav-link">+ Onboard New School</Link>
          </nav>
        </div>
      </header>

      <main className="container" style={{ maxWidth: 920 }}>
        <div className={demoMode ? "grid-2" : ""} style={{ alignItems: "start", maxWidth: demoMode ? undefined : 460, margin: demoMode ? undefined : "0 auto" }}>
          <form onSubmit={handleFormSubmit} className="card" style={{ display: "grid", gap: 14 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 23 }}>Sign In to SchoolFlow</h1>
              <p style={{ margin: "4px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
                Session-bound multi-tenant access: school staff can only view their own school and
                permitted screens.
              </p>
            </div>

            {error && (
              <div style={{ padding: 10, borderRadius: 7, background: "var(--red-soft)", color: "var(--red)", fontSize: 13.5 }}>
                {error}
              </div>
            )}

            <div>
              <label className="label">Staff Email</label>
              <input
                className="input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input
                className="input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-emerald" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
              Setting up a new school?{" "}
              <Link href="/onboarding" style={{ color: "var(--teal)", fontWeight: 600 }}>
                Create your school tenant here →
              </Link>
            </div>
          </form>

          {demoMode && <div className="card" style={{ display: "grid", gap: 10 }}>
            <div>
              <h3 style={{ margin: 0 }}>Test Role Boundaries (1-Click Sign In)</h3>
              <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 12.5 }}>
                Try signing in as different roles to verify strict school isolation and RBAC locks:
              </p>
            </div>
            {DEMO_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                disabled={loading}
                onClick={() => {
                  setEmail(acct.email);
                  setPassword(acct.pass);
                  void submitLogin(acct.email, acct.pass);
                }}
                style={{
                  textAlign: "left",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid var(--border)",
                  background: "#f8fafc",
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "var(--navy)" }}>
                    {acct.label}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    {acct.email} / {acct.pass}
                  </div>
                </div>
                <span className="badge badge-blue">{acct.badge}</span>
              </button>
            ))}
          </div>}
        </div>
        <footer style={{ textAlign: "center", marginTop: 22, fontSize: 12.5, color: "var(--muted)" }}>
          Protected under the Kenya Data Protection Act, 2019 •{" "}
          <Link href="/privacy" style={{ color: "var(--teal)", fontWeight: 600 }}>Privacy Policy</Link> •{" "}
          <Link href="/terms" style={{ color: "var(--teal)", fontWeight: 600 }}>Terms &amp; DPA</Link>
        </footer>
      </main>
    </div>
  );
}
