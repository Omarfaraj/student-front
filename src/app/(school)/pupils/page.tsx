"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CreditCard,
  FileText,
  GraduationCap,
  IdCard,
  Phone,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useSchool } from "@/components/SchoolContext";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export default function PupilsPage() {
  const { overview, loading, refresh } = useSchool();
  const [query, setQuery] = useState("");
  const [showWalkIn, setShowWalkIn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedPupilId, setSelectedPupilId] = useState<number | null>(null);

  const [form, setForm] = useState({
    pupilFullName: "",
    dateOfBirth: "2019-04-10",
    gender: "female",
    guardianName: "",
    guardianPhone: "+15550109",
    allergies: "None",
    classId: "",
  });

  // Auto-open drawer when navigated via ?selected=<pupilId>
  useEffect(() => {
    if (typeof window === "undefined" || !overview) return;
    const raw = new URLSearchParams(window.location.search).get("selected");
    if (raw) {
      const id = Number(raw);
      if (overview.pupils.some((p) => p.id === id)) {
        setSelectedPupilId(id);
      }
    }
  }, [overview]);

  // Close drawer on Escape key
  useEffect(() => {
    if (selectedPupilId === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedPupilId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedPupilId]);

  if (loading || !overview) {
    return <div className="card">Loading pupil roster...</div>;
  }

  const { school, classes, guardians, pupils, documents, invoices, payments, todayAttendance } = overview;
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

  const selectedPupil = selectedPupilId ? pupils.find((p) => p.id === selectedPupilId) ?? null : null;
  const selectedGuardian = selectedPupil ? guardianMap.get(selectedPupil.primaryGuardianId) ?? null : null;
  const selectedSiblings = selectedPupil
    ? pupils.filter((p) => p.primaryGuardianId === selectedPupil.primaryGuardianId && p.id !== selectedPupil.id)
    : [];
  const selectedDocs = selectedPupil ? documents.filter((d) => d.pupilId === selectedPupil.id) : [];
  const selectedInvoices = selectedPupil ? invoices.filter((i) => i.pupilId === selectedPupil.id) : [];
  const selectedPayments = selectedPupil ? payments.filter((pay) => pay.pupilId === selectedPupil.id) : [];
  const selectedAttendanceToday = selectedPupil
    ? todayAttendance.find((a) => a.pupilId === selectedPupil.id) ?? null
    : null;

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
            {pupils.length} total records in {school.name} • Click any pupil for their 360° Profile Drawer &amp; Printable Student ID Card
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
        {/* Mobile Card Roster (<= 640px) */}
        <div className="mobile-only" style={{ gap: 10 }}>
          {filtered.map((p) => {
            const g = guardianMap.get(p.primaryGuardianId);
            const hasMedical = p.allergies !== "None" || p.medicalConditions !== "None";
            return (
              <div
                key={p.id}
                onClick={() => setSelectedPupilId(p.id)}
                style={{
                  border: "1px solid var(--border)",
                  borderRadius: 11,
                  padding: 12,
                  background: "#f8fafc",
                  display: "grid",
                  gap: 8,
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        background: "linear-gradient(135deg, #0f766e, #059669)",
                        color: "#fff",
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 800,
                        fontSize: 14,
                        flexShrink: 0,
                      }}
                    >
                      {initials(p.fullName)}
                    </div>
                    <div>
                      <strong style={{ fontSize: 14.5, color: "var(--navy)" }}>{p.fullName}</strong>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>
                        <code>{p.admissionNo ?? "PENDING"}</code> • {p.classId ? classMap.get(p.classId) : p.gradeAppliedFor}
                      </div>
                    </div>
                  </div>
                  <span className={`badge ${p.status === "active" ? "badge-green" : "badge-amber"}`}>
                    {p.status}
                  </span>
                </div>
                <div style={{ fontSize: 12.5, color: "#334155", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
                  <span>Guardian: <strong>{g?.fullName}</strong> ({g?.whatsappPhone})</span>
                  {hasMedical && (
                    <span className="badge badge-red">
                      {p.allergies !== "None" ? `Allergy: ${p.allergies}` : p.medicalConditions}
                    </span>
                  )}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }} onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ fontSize: 13 }}
                    onClick={() => setSelectedPupilId(p.id)}
                  >
                    360° Profile
                  </button>
                  <a
                    href={`/api/pdfs/id-card/${p.id}?schoolId=${school.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline"
                    style={{ fontSize: 13 }}
                  >
                    ID Card PDF
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table Roster */}
        <div className="table-wrap desktop-only">
          <table className="table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Pupil</th>
                <th>Class</th>
                <th>Guardian</th>
                <th>Medical / Allergies</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const g = guardianMap.get(p.primaryGuardianId);
                const hasMedical = p.allergies !== "None" || p.medicalConditions !== "None";
                return (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedPupilId(p.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <td><code>{p.admissionNo ?? "PENDING"}</code></td>
                    <td>
                      <strong style={{ color: "var(--teal)" }}>{p.fullName}</strong>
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
                    <td onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: "4px 9px", fontSize: 12 }}
                          onClick={() => setSelectedPupilId(p.id)}
                        >
                          360° Profile
                        </button>
                        <a
                          href={`/api/pdfs/id-card/${p.id}?schoolId=${school.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline"
                          style={{ padding: "4px 9px", fontSize: 12 }}
                        >
                          ID Card PDF
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* OPTION 5: PUPIL 360 SLIDE-OVER PROFILE DRAWER */}
      {selectedPupil && (
        <div className="drawer-backdrop" onClick={() => setSelectedPupilId(null)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: "linear-gradient(135deg, #0f766e, #059669)",
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 800,
                    fontSize: 18,
                    flexShrink: 0,
                  }}
                >
                  {initials(selectedPupil.fullName)}
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: 20 }}>{selectedPupil.fullName}</h2>
                  <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>
                    <code>{selectedPupil.admissionNo ?? "PENDING ID"}</code> •{" "}
                    {selectedPupil.classId ? classMap.get(selectedPupil.classId) : selectedPupil.gradeAppliedFor} •{" "}
                    DOB: {selectedPupil.dateOfBirth}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: "6px 8px" }}
                onClick={() => setSelectedPupilId(null)}
                aria-label="Close drawer"
              >
                <X size={16} />
              </button>
            </div>

            {/* PDF Action Bar */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <a
                href={`/api/pdfs/id-card/${selectedPupil.id}?schoolId=${school.id}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-emerald"
                style={{ fontSize: 13 }}
              >
                <IdCard size={15} /> Print Student ID Card PDF
              </a>
              {selectedPupil.status === "active" && (
                <>
                  <a
                    href={`/api/pdfs/admission/${selectedPupil.id}?schoolId=${school.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline"
                    style={{ fontSize: 13 }}
                  >
                    <FileText size={14} /> Admission Letter
                  </a>
                  <a
                    href={`/api/pdfs/report-card/${selectedPupil.id}?schoolId=${school.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline"
                    style={{ fontSize: 13 }}
                  >
                    <GraduationCap size={14} /> Report Card PDF
                  </a>
                </>
              )}
            </div>

            {/* Medical & Allergy Safety Banner */}
            {selectedPupil.allergies !== "None" || selectedPupil.medicalConditions !== "None" ? (
              <div
                style={{
                  background: "#fef2f2",
                  border: "1.5px solid #fca5a5",
                  borderRadius: 10,
                  padding: 12,
                  color: "#991b1b",
                  display: "flex",
                  gap: 10,
                  alignItems: "flex-start",
                }}
              >
                <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong style={{ fontSize: 13.5 }}>MEDICAL / ALLERGY ALERT</strong>
                  <div style={{ fontSize: 13, marginTop: 2 }}>
                    Allergies: <strong>{selectedPupil.allergies}</strong> • Conditions:{" "}
                    <strong>{selectedPupil.medicalConditions}</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{
                  background: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                  borderRadius: 10,
                  padding: "9px 12px",
                  color: "#166534",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13,
                }}
              >
                <ShieldCheck size={16} /> No known allergies or chronic medical conditions recorded.
              </div>
            )}

            {/* Visual Mini Student ID Card Preview */}
            <div
              style={{
                borderRadius: 12,
                overflow: "hidden",
                border: "1px solid #1e293b",
                background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #0f766e 100%)",
                color: "#ffffff",
                padding: 16,
                display: "grid",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 10.5, textTransform: "uppercase", letterSpacing: 1, opacity: 0.78 }}>
                    Official Student Identity Card
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>{school.name}</div>
                </div>
                <span className="badge" style={{ background: "rgba(16,185,129,0.28)", color: "#a7f3d0" }}>
                  {school.currentTermName}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 10,
                      background: "rgba(255,255,255,0.16)",
                      border: "1px solid rgba(255,255,255,0.3)",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 800,
                      fontSize: 16,
                    }}
                  >
                    {initials(selectedPupil.fullName)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{selectedPupil.fullName}</div>
                    <div style={{ fontSize: 12, opacity: 0.85 }}>
                      ID: {selectedPupil.admissionNo ?? "PENDING"} •{" "}
                      {selectedPupil.classId ? classMap.get(selectedPupil.classId) : selectedPupil.gradeAppliedFor}
                    </div>
                    <div style={{ fontSize: 11.5, opacity: 0.75 }}>
                      Emergency: {selectedGuardian?.emergencyContactPhone || selectedGuardian?.whatsappPhone || school.officePhone}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Guardian & Household Siblings */}
            <div style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 13, display: "grid", gap: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "var(--muted)", display: "flex", alignItems: "center", gap: 6 }}>
                <Users size={14} /> Primary Guardian &amp; Household
              </div>
              {selectedGuardian ? (
                <div style={{ fontSize: 13.5, display: "grid", gap: 4 }}>
                  <div>
                    <strong>{selectedGuardian.fullName}</strong> ({selectedGuardian.relationship})
                  </div>
                  <div style={{ color: "var(--muted)", display: "flex", alignItems: "center", gap: 6 }}>
                    <Phone size={13} /> WhatsApp: <code>{selectedGuardian.whatsappPhone}</code>
                  </div>
                  <div style={{ color: "var(--muted)" }}>Address: {selectedGuardian.address}</div>
                  <div style={{ color: "var(--muted)" }}>
                    Emergency Contact: {selectedGuardian.emergencyContactName} ({selectedGuardian.emergencyContactPhone})
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: 13, color: "var(--muted)" }}>No guardian linked.</div>
              )}

              {selectedSiblings.length > 0 && (
                <div style={{ paddingTop: 8, borderTop: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>
                    Siblings in {school.name} (click to switch):
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {selectedSiblings.map((sib) => (
                      <button
                        key={sib.id}
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: "4px 9px", fontSize: 12 }}
                        onClick={() => setSelectedPupilId(sib.id)}
                      >
                        {sib.fullName} ({sib.classId ? classMap.get(sib.classId) : sib.gradeAppliedFor})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Attendance Snapshot */}
            <div style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 13, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "var(--muted)" }}>
                  Today&apos;s Roll Call
                </div>
                <div style={{ fontSize: 13.5, marginTop: 2 }}>
                  {selectedAttendanceToday
                    ? `Marked ${selectedAttendanceToday.status.toUpperCase()} on ${selectedAttendanceToday.date}`
                    : "No roll call marked yet today."}
                </div>
              </div>
              <span
                className={`badge ${
                  selectedAttendanceToday?.status === "present"
                    ? "badge-green"
                    : selectedAttendanceToday?.status === "absent"
                      ? "badge-red"
                      : "badge-slate"
                }`}
              >
                {selectedAttendanceToday?.status ?? "unmarked"}
              </span>
            </div>

            {/* Private Documents Vault */}
            <div style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 13, display: "grid", gap: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "var(--muted)" }}>
                Private Document Vault ({selectedDocs.length})
              </div>
              {selectedDocs.length === 0 ? (
                <div style={{ fontSize: 13, color: "var(--muted)" }}>No documents uploaded yet.</div>
              ) : (
                selectedDocs.map((d) => (
                  <div
                    key={d.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      padding: 8,
                      background: "#f8fafc",
                      borderRadius: 8,
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: 13 }}>{d.docType.replace("_", " ")}</strong>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>{d.fileName}</div>
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <span className={`badge ${d.verificationStatus === "verified" ? "badge-green" : "badge-amber"}`}>
                        {d.verificationStatus}
                      </span>
                      {d.previewUrl && (
                        <a
                          href={d.previewUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline"
                          style={{ padding: "3px 8px", fontSize: 11.5 }}
                        >
                          View
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Fee Invoices & Verified Receipts */}
            <div style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 13, display: "grid", gap: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "var(--muted)", display: "flex", alignItems: "center", gap: 6 }}>
                <CreditCard size={14} /> Term Fee Invoices &amp; Receipts ({selectedInvoices.length})
              </div>
              {selectedInvoices.length === 0 ? (
                <div style={{ fontSize: 13, color: "var(--muted)" }}>No fee invoices generated yet.</div>
              ) : (
                selectedInvoices.map((inv) => {
                  const bal = Math.max(0, inv.totalDue - inv.amountPaid);
                  return (
                    <div
                      key={inv.id}
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        background: "#f8fafc",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: 13 }}>{inv.invoiceNo}</strong> ({inv.termName})
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          Paid {school.currency} {inv.amountPaid} / {school.currency} {inv.totalDue} • Balance:{" "}
                          <strong style={{ color: bal > 0 ? "var(--red)" : "var(--emerald)" }}>
                            {school.currency} {bal}
                          </strong>
                        </div>
                      </div>
                      <span className={`badge ${inv.status === "paid" ? "badge-green" : "badge-amber"}`}>
                        {inv.status}
                      </span>
                    </div>
                  );
                })
              )}

              {selectedPayments.length > 0 && (
                <div style={{ display: "grid", gap: 6 }}>
                  {selectedPayments.map((pay) => (
                    <div
                      key={pay.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontSize: 12.5,
                        paddingTop: 6,
                        borderTop: "1px dashed var(--border)",
                      }}
                    >
                      <span>
                        {school.currency} {pay.amount} ({pay.method}) • Ref <code>{pay.txReference}</code>
                      </span>
                      {pay.verificationStatus === "verified" ? (
                        <a
                          href={`/api/pdfs/receipt/${pay.id}?schoolId=${school.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline"
                          style={{ padding: "3px 8px", fontSize: 11.5 }}
                        >
                          Receipt PDF
                        </a>
                      ) : (
                        <span className="badge badge-amber">{pay.verificationStatus}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
