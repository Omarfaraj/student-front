"use client";

import { RoleGuard } from "@/components/RoleGuard";

import { useState } from "react";
import { useSchool } from "@/components/SchoolContext";

function AdmissionsPageInner() {
  const { overview, loading, refresh } = useSchool();
  const [selectedClassByPupil, setSelectedClassByPupil] = useState<Record<number, number>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  if (loading || !overview) {
    return <div className="card">Loading admissions queue...</div>;
  }

  const { school, classes, guardians, pupils, documents } = overview;
  const guardianMap = new Map(guardians.map((g) => [g.id, g]));
  const pending = pupils.filter((p) => p.status === "applicant" || p.status === "docs_pending");

  async function handleApprove(pupilId: number, fallbackClassId: number) {
    setBusyId(pupilId);
    setToast(null);
    try {
      const classId = selectedClassByPupil[pupilId] ?? fallbackClassId;
      const res = await fetch(`/api/admissions/${pupilId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schoolId: school.id, classId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Approval failed");
      setToast(
        `Approved ${data.pupil.fullName} (${data.pupil.admissionNo}) — Admission Letter PDF & Term Invoice sent to parent on WhatsApp!`,
      );
      await refresh();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Error approving admission");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRequestDoc(pupilId: number) {
    setBusyId(pupilId);
    setToast(null);
    try {
      const res = await fetch(`/api/admissions/${pupilId}/request-doc`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId: school.id,
          note: "Please send a clearer photo of the child's Birth Certificate or Guardian ID.",
        }),
      });
      if (!res.ok) throw new Error("Failed to send document request");
      setToast("Sent private 1-to-1 WhatsApp message requesting a clearer document.");
      await refresh();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Request failed");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 23 }}>Admissions Approval Queue</h1>
        <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
          Applications submitted via WhatsApp arrive pre-filled with AI-extracted document details.
          Assign a class and click Approve to send the official Admission Letter PDF &amp; Fee Invoice.
        </p>
      </div>

      {toast && (
        <div className="card" style={{ background: "var(--emerald-soft)", borderColor: "#6ee7b7", color: "#065f46" }}>
          {toast}
        </div>
      )}

      {pending.length === 0 ? (
        <div className="card">
          <strong>All caught up!</strong> No pending WhatsApp applications for {school.name}. Open
          the <em>WhatsApp Sim</em> in the top bar to submit a test registration.
        </div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {pending.map((pupil) => {
            const guardian = guardianMap.get(pupil.primaryGuardianId);
            const doc = documents.find((d) => d.pupilId === pupil.id);
            const matchedClass =
              classes.find((c) =>
                c.gradeLevel.toLowerCase().includes(pupil.gradeAppliedFor.toLowerCase()),
              ) ?? classes[0];
            const currentClassId = selectedClassByPupil[pupil.id] ?? matchedClass?.id ?? 0;

            return (
              <div key={pupil.id} className="card" style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <h3 style={{ margin: 0 }}>{pupil.fullName}</h3>
                    <div style={{ fontSize: 13, color: "var(--muted)" }}>
                      Applied for <strong>{pupil.gradeAppliedFor}</strong> • DOB: {pupil.dateOfBirth} •
                      Guardian: {guardian?.fullName} ({guardian?.whatsappPhone})
                    </div>
                  </div>
                  <span className={`badge ${pupil.status === "docs_pending" ? "badge-amber" : "badge-blue"}`}>
                    {pupil.status === "docs_pending" ? "Waiting for Doc" : "Ready for Review"}
                  </span>
                </div>

                <div className="grid-2">
                  <div style={{ background: "#f8fafc", padding: 12, borderRadius: 8, border: "1px solid var(--border)", fontSize: 13 }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>AI Document Extraction</div>
                    {doc ? (
                      <>
                        <div>File: <code>{doc.fileName}</code></div>
                        <div>Birth Cert No: <strong>{doc.aiExtracted?.birthCertNumber ?? "Not detected"}</strong></div>
                        <div>DOB Read: <strong>{doc.aiExtracted?.dateOfBirth ?? pupil.dateOfBirth}</strong></div>
                        <div style={{ color: "var(--muted)", marginTop: 4 }}>{doc.aiExtracted?.confidenceNotes}</div>
                        {doc.previewUrl && (
                          <a href={doc.previewUrl} target="_blank" rel="noreferrer" style={{ display: "block", marginTop: 8 }}>
                            <img
                              src={doc.previewUrl}
                              alt={doc.fileName}
                              style={{ width: "100%", maxHeight: 150, objectFit: "contain", borderRadius: 6, border: "1px solid #cbd5e1", background: "#ffffff" }}
                            />
                            <span style={{ fontSize: 11.5, color: "var(--teal)", fontWeight: 600 }}>Open Private Signed Vault Preview ↗</span>
                          </a>
                        )}
                      </>
                    ) : (
                      <div style={{ color: "var(--amber)" }}>No Birth Certificate uploaded yet (parent chose &ldquo;Send Later&rdquo;).</div>
                    )}
                  </div>

                  <div style={{ background: "#f8fafc", padding: 12, borderRadius: 8, border: "1px solid var(--border)", fontSize: 13 }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>Medical &amp; Household Notes</div>
                    <div>Allergies: <strong>{pupil.allergies}</strong></div>
                    <div>Conditions: <strong>{pupil.medicalConditions}</strong></div>
                    <div>Address: {guardian?.address}</div>
                    <div>Digital Consent: {pupil.consentSignedAt ? "Confirmed on WhatsApp" : "Pending"}</div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <select
                    className="select"
                    style={{ width: "auto", minWidth: 210 }}
                    value={currentClassId}
                    onChange={(e) =>
                      setSelectedClassByPupil((prev) => ({
                        ...prev,
                        [pupil.id]: Number(e.target.value),
                      }))
                    }
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        Assign: {c.gradeLevel} {c.streamName} ({school.currency} {c.termTuition}/term)
                      </option>
                    ))}
                  </select>

                  <button
                    className="btn btn-emerald"
                    disabled={busyId === pupil.id || !currentClassId}
                    onClick={() => handleApprove(pupil.id, currentClassId)}
                  >
                    {busyId === pupil.id ? "Approving..." : "1-Click Approve & Send PDF"}
                  </button>

                  <button
                    className="btn btn-amber"
                    disabled={busyId === pupil.id}
                    onClick={() => handleRequestDoc(pupil.id)}
                  >
                    Request Clearer Doc on WhatsApp
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdmissionsPage() {
  return (
    <RoleGuard permission="admissions:approve">
      <AdmissionsPageInner />
    </RoleGuard>
  );
}
