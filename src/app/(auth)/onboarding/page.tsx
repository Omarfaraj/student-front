"use client";

import Link from "next/link";
import type { Route } from "next";
import { useState, type FormEvent } from "react";
import type { BillingCycle, PlanTier, School } from "@/types/domain";

export default function OnboardingPage() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdSchool, setCreatedSchool] = useState<School | null>(null);
  const [dpaAccepted, setDpaAccepted] = useState(false);

  const [form, setForm] = useState({
    name: "",
    joinCode: "",
    currency: "USD",
    address: "",
    officePhone: "",
    paymentInstructions: "Bank Transfer / Mobile Money (Use Pupil Name as Ref)",
    faqHandbook:
      "Term 1 starts January 12. School hours are 8:00 AM - 3:00 PM. Required documents: Birth Certificate and Guardian ID. 10% sibling discount available.",
    planTier: "growth" as PlanTier,
    billingCycle: "termly" as BillingCycle,
    defaultTuition: 180,
    ownerName: "",
    ownerEmail: "",
    ownerPassword: "",
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!dpaAccepted) {
      setError("Please accept the Kenya DPA 2019 Data Processing Agreement & Privacy Policy to onboard your school.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const tuition = Number(form.defaultTuition) || 180;
      const res = await fetch("/api/schools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          joinCode: form.joinCode,
          currency: form.currency,
          address: form.address,
          officePhone: form.officePhone,
          paymentInstructions: form.paymentInstructions,
          faqHandbook: form.faqHandbook,
          planTier: form.planTier,
          billingCycle: form.billingCycle,
          ownerName: form.ownerName || undefined,
          ownerEmail: form.ownerEmail || undefined,
          ownerPassword: form.ownerPassword || undefined,
          grades: [
            { gradeLevel: "Nursery", streamName: "A", capacity: 25, termTuition: Math.max(0, tuition - 30) },
            { gradeLevel: "Grade 1", streamName: "A", capacity: 30, termTuition: tuition },
            { gradeLevel: "Grade 2", streamName: "A", capacity: 30, termTuition: tuition },
            { gradeLevel: "Grade 3", streamName: "A", capacity: 30, termTuition: tuition + 20 },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create school");
      setCreatedSchool(data.school);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Onboarding failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-dot">S</span>
            <span>SchoolFlow • School Onboarding</span>
          </Link>
          <nav className="nav-links">
            <Link href="/dashboard" className="nav-link">School Portal</Link>
            <Link href="/schools" className="nav-link">Super-Admin</Link>
          </nav>
        </div>
      </header>

      <main className="container" style={{ maxWidth: 820 }}>
        {createdSchool ? (
          <div className="card" style={{ display: "grid", gap: 14, borderColor: "#6ee7b7" }}>
            <span className="badge badge-green" style={{ width: "fit-content" }}>
              Tenant Live in 30 Seconds!
            </span>
            <h1 style={{ margin: 0 }}>{createdSchool.name} is Ready</h1>
            <p style={{ margin: 0, color: "var(--muted)" }}>
              Your isolated school tenant has been provisioned with classes, fee schedules, a
              WhatsApp join code (<code>JOIN-{createdSchool.joinCode}</code>), and your live public
              admissions micro-site at <code>/s/{createdSchool.joinCode}</code>.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link href={`/s/${createdSchool.joinCode}` as Route} className="btn btn-primary">
                Open Public Admissions Micro-Site ↗
              </Link>
              <a
                href={`/api/pdfs/qr-poster/${createdSchool.id}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-emerald"
              >
                Download Printable Gate QR Poster PDF
              </a>
              <Link
                href={{ pathname: "/whatsapp-simulator", query: { code: createdSchool.joinCode } }}
                className="btn btn-outline"
              >
                Test Live Parent WhatsApp Chat
              </Link>
              <Link
                href={{ pathname: "/dashboard", query: { schoolId: String(createdSchool.id) } }}
                className="btn btn-outline"
              >
                Open School Admin Portal
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card" style={{ display: "grid", gap: 16 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 24 }}>Onboard a New School Tenant</h1>
              <p style={{ margin: "4px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
                Start a 14-day zero-risk pilot with fair per-active-pupil subscription pricing.
                Your printable Gate QR Poster PDF and public micro-site are generated immediately.
              </p>
            </div>

            {error && (
              <div style={{ padding: 10, borderRadius: 7, background: "var(--red-soft)", color: "var(--red)", fontSize: 13.5 }}>
                {error}
              </div>
            )}

            <div className="grid-2">
              <div>
                <label className="label">School Name</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. St. Paul Preparatory School"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Unique WhatsApp Join Code</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. STPAULS"
                  value={form.joinCode}
                  onChange={(e) =>
                    setForm({ ...form, joinCode: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "") })
                  }
                />
              </div>
              <div>
                <label className="label">Physical Address</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. 52 Parklane Avenue"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div>
                <label className="label">School Office Phone</label>
                <input
                  className="input"
                  required
                  placeholder="e.g. +15550177777"
                  value={form.officePhone}
                  onChange={(e) => setForm({ ...form, officePhone: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Subscription Tier (Per Active Pupil)</label>
                <select
                  className="select"
                  value={form.planTier}
                  onChange={(e) => setForm({ ...form, planTier: e.target.value as PlanTier })}
                >
                  <option value="starter">Starter — $0.50 / pupil / mo (Shared WA Number)</option>
                  <option value="growth">Growth — $1.00 / pupil / mo (AI Docs + Fees + Attendance)</option>
                  <option value="pro">Pro — $1.50 / pupil / mo (Dedicated WA Number + Multi-Campus)</option>
                </select>
              </div>
              <div>
                <label className="label">Billing Cycle</label>
                <select
                  className="select"
                  value={form.billingCycle}
                  onChange={(e) => setForm({ ...form, billingCycle: e.target.value as BillingCycle })}
                >
                  <option value="termly">Termly (Aligned with Tuition Collection)</option>
                  <option value="monthly">Monthly</option>
                  <option value="annual">Annual (10% Discount)</option>
                </select>
              </div>
              <div>
                <label className="label">Currency Code</label>
                <input
                  className="input"
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Base Term Tuition Amount</label>
                <input
                  className="input"
                  type="number"
                  min={0}
                  value={form.defaultTuition}
                  onChange={(e) => setForm({ ...form, defaultTuition: Number(e.target.value) })}
                />
              </div>
            </div>

            <div>
              <label className="label">Bank / Mobile-Money Payment Instructions</label>
              <input
                className="input"
                required
                value={form.paymentInstructions}
                onChange={(e) => setForm({ ...form, paymentInstructions: e.target.value })}
              />
            </div>

            <div>
              <label className="label">School FAQ Handbook (Powers the 24/7 WhatsApp Assistant)</label>
              <textarea
                className="textarea"
                rows={3}
                required
                value={form.faqHandbook}
                onChange={(e) => setForm({ ...form, faqHandbook: e.target.value })}
              />
            </div>

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
              <strong style={{ display: "block", marginBottom: 8, fontSize: 13.5 }}>Principal / Owner Admin Account (Instant Sign-In)</strong>
              <div className="grid-4">
                <div>
                  <label className="label">Principal Full Name</label>
                  <input className="input" required placeholder="e.g. Mrs. Helen Mensah" value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
                </div>
                <div>
                  <label className="label">Principal Email</label>
                  <input className="input" type="email" required placeholder="principal@school.edu" value={form.ownerEmail} onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })} />
                </div>
                <div>
                  <label className="label">Password (6+ chars)</label>
                  <input className="input" type="password" required minLength={6} placeholder="Choose password" value={form.ownerPassword} onChange={(e) => setForm({ ...form, ownerPassword: e.target.value })} />
                </div>
              </div>
            </div>

            <label
              style={{
                display: "flex",
                gap: 10,
                alignItems: "flex-start",
                padding: 12,
                borderRadius: 9,
                background: "#f8fafc",
                border: "1px solid var(--border)",
                fontSize: 13,
                lineHeight: 1.5,
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                required
                checked={dpaAccepted}
                onChange={(e) => setDpaAccepted(e.target.checked)}
                style={{ marginTop: 3, width: 16, height: 16, flexShrink: 0 }}
              />
              <span>
                <strong>Kenya Data Protection Act, 2019 (Cap 411C) Controller Confirmation:</strong> I confirm that
                our school acts as the Data Controller for pupil &amp; parent records (subject to mandatory ODPC
                education-sector registration), will obtain verifiable parental consent under Section 33 for
                walk-in entries, and agrees to the{" "}
                <Link href="/terms" target="_blank" style={{ color: "var(--teal)", fontWeight: 600 }}>
                  Terms of Service &amp; Kenya DPA Addendum
                </Link>{" "}
                and{" "}
                <Link href="/privacy" target="_blank" style={{ color: "var(--teal)", fontWeight: 600 }}>
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            <button type="submit" className="btn btn-emerald" disabled={submitting}>
              {submitting ? "Provisioning School Tenant..." : "Create School & Generate Gate QR Poster"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
