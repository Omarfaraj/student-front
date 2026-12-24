"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

interface PublicClassOption {
  id: number;
  gradeLevel: string;
  streamName: string;
  termTuition: number;
  capacity: number;
  openSeats: number;
}

export function PublicSchoolApplyForm({
  joinCode,
  schoolName,
  waNumber,
  classes,
}: {
  joinCode: string;
  schoolName: string;
  waNumber: string;
  classes: PublicClassOption[];
}) {
  const uniqueGrades = Array.from(new Set(classes.map((c) => c.gradeLevel)));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    pupilFullName: "",
    dateOfBirth: "2019-05-15",
    gender: "female",
    gradeAppliedFor: uniqueGrades[0] ?? "Grade 1",
    guardianName: "",
    guardianPhone: "",
    guardianAddress: "",
    allergies: "None",
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/public/schools/${encodeURIComponent(joinCode)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not submit application.");
        return;
      }
      setSuccessMsg(
        data.message ||
          `Application received for ${form.pupilFullName} at ${schoolName}!`,
      );
      setForm({
        ...form,
        pupilFullName: "",
        guardianName: "",
        guardianPhone: "",
        guardianAddress: "",
        allergies: "None",
      });
    } catch {
      setError("Network error while submitting application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const waLink = `https://wa.me/${waNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    `JOIN-${joinCode}`,
  )}`;

  return (
    <div className="card" style={{ display: "grid", gap: 14 }}>
      <div>
        <span className="badge badge-blue">Browser Fallback Form</span>
        <h2 style={{ margin: "8px 0 4px", fontSize: 20 }}>
          No WhatsApp Right Now? Apply Online in 60 Seconds
        </h2>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5 }}>
          Your application goes straight into {schoolName}&apos;s Admissions Queue. You can send
          documents anytime via WhatsApp using <code>JOIN-{joinCode}</code>.
        </p>
      </div>

      {error && (
        <div style={{ padding: 11, borderRadius: 8, background: "var(--red-soft)", color: "var(--red)", fontSize: 13.5 }}>
          {error}
        </div>
      )}

      {successMsg ? (
        <div style={{ padding: 16, borderRadius: 10, background: "var(--emerald-soft)", color: "#065f46", display: "grid", gap: 10 }}>
          <strong>Application Submitted Successfully!</strong>
          <div style={{ fontSize: 14 }}>{successMsg}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <a href={waLink} target="_blank" rel="noreferrer" className="btn btn-emerald">
              Continue on WhatsApp (JOIN-{joinCode})
            </a>
            <Link
              href={{ pathname: "/whatsapp-simulator", query: { code: joinCode } }}
              className="btn btn-outline"
            >
              Open WhatsApp Simulator
            </Link>
            <button type="button" className="btn btn-outline" onClick={() => setSuccessMsg(null)}>
              Register Another Child
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
          <div className="grid-2">
            <div>
              <label className="label">Pupil Full Name *</label>
              <input
                className="input"
                required
                placeholder="e.g. Zainab Musa"
                value={form.pupilFullName}
                onChange={(e) => setForm({ ...form, pupilFullName: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Grade Applying For *</label>
              <select
                className="select"
                value={form.gradeAppliedFor}
                onChange={(e) => setForm({ ...form, gradeAppliedFor: e.target.value })}
              >
                {(uniqueGrades.length > 0 ? uniqueGrades : ["Nursery", "Grade 1", "Grade 2"]).map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Date of Birth *</label>
              <input
                className="input"
                type="date"
                required
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Gender</label>
              <select
                className="select"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Parent / Guardian Full Name *</label>
              <input
                className="input"
                required
                placeholder="e.g. Halima Musa"
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Parent WhatsApp Phone *</label>
              <input
                className="input"
                required
                placeholder="e.g. +15550192834"
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Home Address</label>
              <input
                className="input"
                placeholder="Street & neighborhood"
                value={form.guardianAddress}
                onChange={(e) => setForm({ ...form, guardianAddress: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Known Allergies / Medical Notes</label>
              <input
                className="input"
                placeholder="None (or specify peanuts, asthma, etc.)"
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              />
            </div>
          </div>

          <div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Submitting Application..." : `Submit Admission Application to ${schoolName}`}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
