"use client";

import { useState, type FormEvent } from "react";
import { useSchool } from "@/components/SchoolContext";

export default function PupilsPage() {
  const { overview, loading, refresh } = useSchool();
  const [query, setQuery] = useState("");
  const [showWalkIn, setShowWalkIn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    pupilFullName: "",
    dateOfBirth: "2019-04-10",
    gender: "female",
    guardianName: "",
    guardianPhone: "+15550109",
    allergies: "None",
    classId: "",
  });

  if (loading || !overview) {
    return <div className="card">Loading pupil roster...</div>;
  }

  const { school, classes, guardians, pupils } = overview;
  const classMap = new Map(classes.map((c) => [c.id, `${c.gradeLevel} ${c.streamName}`]));
  const guardianMap = new Map(guardians.map((g) => [g.id, g]));

  const filtered = pupils.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const g = guardianMap.get(p.primaryGuardianId);
    return (
      p.fullName.toLowerCase().includes(q) ||
      (p.admissionNo ?? "").toLowerCase().includes(q) ||
      (g?.fullName ?? "").toLowerCase().includes(q) ||
      (g?.whatsappPhone ?? "").toLowerCase().includes(q)
    );
  });

  async function handleWalkInSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const selectedCls = classes.find((c) => c.id === Number(form.classId)) ?? classes[0];
      const res = await fetch("/api/pupils", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId: school.id,
          pupilFullName: form.pupilFullName,
          dateOfBirth: form.dateOfBirth,
          gender: form.gender,
          guardianName: form.guardianName,
          guardianPhone: form.guardianPhone,
          allergies: form.allergies,
          gradeAppliedFor: selectedCls?.gradeLevel ?? "Grade 1",
          classId: selectedCls?.id,
        }),
      });
      if (res.ok) {
        setShowWalkIn(false);
        setForm({ ...form, pupilFullName: "", guardianName: "" });
        await refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 23 }}>Pupil &amp; Household Roster</h1>
          <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
            {pupils.length} total records in {school.name} • Instant medical lookup &amp; 1-click CSV export
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-primary" onClick={() => setShowWalkIn((v) => !v)}>
            {showWalkIn ? "Close Walk-In Form" : "+ Register Walk-In Pupil"}
          </button>
          <a href={`/api/pupils/export?schoolId=${school.id}`} className="btn btn-outline">
            Export CSV
          </a>
        </div>
      </div>

      {showWalkIn && (
        <form onSubmit={handleWalkInSubmit} className="card" style={{ display: "grid", gap: 12 }}>
          <h3 style={{ margin: 0 }}>Office Walk-In Registration (Auto-Enrolls &amp; Sends WhatsApp Letter)</h3>
          <div className="grid-4">
            <div>
              <label className="label">Pupil Full Name</label>
              <input className="input" required value={form.pupilFullName} onChange={(e) => setForm({ ...form, pupilFullName: e.target.value })} placeholder="e.g. Kofi Daniel Boateng" />
            </div>
            <div>
              <label className="label">Date of Birth</label>
              <input className="input" type="date" required value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
            </div>
            <div>
              <label className="label">Guardian Full Name</label>
              <input className="input" required value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} placeholder="e.g. Ama Boateng" />
            </div>
            <div>
              <label className="label">Guardian WhatsApp Phone</label>
              <input className="input" required value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} />
            </div>
            <div>
              <label className="label">Assign Class</label>
              <select className="select" value={form.classId || String(classes[0]?.id ?? "")} onChange={(e) => setForm({ ...form, classId: e.target.value })}>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.gradeLevel} {c.streamName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Allergies / Medical Notes</label>
              <input className="input" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
            </div>
          </div>
          <div>
            <button type="submit" className="btn btn-emerald" disabled={saving}>
              {saving ? "Enrolling..." : "Enroll Walk-In Pupil & Send Admission PDF"}
            </button>
          </div>
        </form>
      )}

      <div className="card" style={{ display: "grid", gap: 12 }}>
        <input
          className="input"
          placeholder="Search by pupil name, Student ID, guardian name, or WhatsApp phone..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Pupil</th>
                <th>Class</th>
                <th>Guardian</th>
                <th>Medical / Allergies</th>
                <th>Status</th>
                <th>Letter</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const g = guardianMap.get(p.primaryGuardianId);
                const hasMedical = p.allergies !== "None" || p.medicalConditions !== "None";
                return (
                  <tr key={p.id}>
                    <td><code>{p.admissionNo ?? "PENDING"}</code></td>
                    <td>
                      <strong>{p.fullName}</strong>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>DOB: {p.dateOfBirth}</div>
                    </td>
                    <td>{p.classId ? classMap.get(p.classId) : p.gradeAppliedFor}</td>
                    <td>
                      {g?.fullName}
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>{g?.whatsappPhone}</div>
                    </td>
                    <td>
                      {hasMedical ? (
                        <span className="badge badge-red">
                          {p.allergies !== "None" ? `Allergy: ${p.allergies}` : p.medicalConditions}
                        </span>
                      ) : (
                        <span className="badge badge-slate">None</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${p.status === "active" ? "badge-green" : "badge-amber"}`}>
                        {p.status}
                      </span>
                    </td>
                    <td>
                      {p.status === "active" && (
                        <a
                          href={`/api/pdfs/admission/${p.id}?schoolId=${school.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline"
                          style={{ padding: "4px 9px", fontSize: 12 }}
                        >
                          PDF
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
