"use client";

import { RoleGuard } from "@/components/RoleGuard";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useSchool } from "@/components/SchoolContext";
import type { AssessmentRecord } from "@/types/domain";

const DEFAULT_SUBJECTS = ["Mathematics", "English Language", "Science", "Social Studies"];

function ReportsPageInner() {
  const { overview, loading } = useSchool();
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [selectedPupilId, setSelectedPupilId] = useState<number>(0);
  const [rows, setRows] = useState<Array<{ subject: string; score: number; teacherRemark: string }>>(
    DEFAULT_SUBJECTS.map((s) => ({ subject: s, score: 80, teacherRemark: "Good progress" })),
  );
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadAssessments = useCallback(async (schoolId: number) => {
    const res = await fetch(`/api/reports?schoolId=${schoolId}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setAssessments(data.assessments ?? []);
    }
  }, []);

  useEffect(() => {
    if (overview?.school.id) {
      void loadAssessments(overview.school.id);
      const firstActive = overview.pupils.find((p) => p.status === "active");
      if (firstActive && selectedPupilId === 0) {
        setSelectedPupilId(firstActive.id);
      }
    }
  }, [overview, selectedPupilId, loadAssessments]);

  useEffect(() => {
    if (!selectedPupilId) return;
    const pupilGrades = assessments.filter((a) => a.pupilId === selectedPupilId);
    if (pupilGrades.length > 0) {
      setRows(
        pupilGrades.map((g) => ({
          subject: g.subject,
          score: g.score,
          teacherRemark: g.teacherRemark,
        })),
      );
    } else {
      setRows(
        DEFAULT_SUBJECTS.map((s) => ({ subject: s, score: 80, teacherRemark: "Good progress" })),
      );
    }
  }, [selectedPupilId, assessments]);

  if (loading || !overview) {
    return <div className="card">Loading term report cards...</div>;
  }

  const { school, classes, pupils } = overview;
  const activePupils = pupils.filter((p) => p.status === "active");
  const classMap = new Map(classes.map((c) => [c.id, `${c.gradeLevel} ${c.streamName}`]));
  const activePupil = activePupils.find((p) => p.id === selectedPupilId) ?? activePupils[0] ?? null;
  const currentGrades = activePupil ? assessments.filter((a) => a.pupilId === activePupil.id) : [];
  const lastSentAt = currentGrades.find((g) => g.sentToParentAt)?.sentToParentAt ?? null;

  async function handleSaveGrades(e: FormEvent) {
    e.preventDefault();
    if (!activePupil) return;
    setSaving(true);
    setToast(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId: school.id,
          pupilId: activePupil.id,
          entries: rows,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save grades");
      setToast(`Saved ${data.assessments.length} subject grade(s) for ${activePupil.fullName}.`);
      await loadAssessments(school.id);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to save grades");
    } finally {
      setSaving(false);
    }
  }

  async function handleSendWhatsAppReport() {
    if (!activePupil) return;
    setSending(true);
    setToast(null);
    try {
      const res = await fetch(`/api/reports/${activePupil.id}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schoolId: school.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send report card");
      setToast(
        `Delivered private Term Report Card PDF for ${activePupil.fullName} directly to parent's WhatsApp!`,
      );
      await loadAssessments(school.id);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Send failed");
    } finally {
      setSending(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 23 }}>Term Assessments &amp; Report Card PDFs</h1>
        <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
          Enter term scores once, preview the branded A4 Report Card PDF, and deliver it privately
          1-to-1 to the parent&apos;s WhatsApp.
        </p>
      </div>

      {toast && (
        <div className="card" style={{ background: "var(--emerald-soft)", borderColor: "#6ee7b7", color: "#065f46" }}>
          {toast}
        </div>
      )}

      {activePupils.length === 0 ? (
        <div className="card">No active enrolled pupils yet. Approve an admission first.</div>
      ) : (
        <div className="grid-2" style={{ alignItems: "start" }}>
          <section className="card" style={{ display: "grid", gap: 10 }}>
            <h3 style={{ margin: 0 }}>Select Active Pupil ({activePupils.length})</h3>
            {activePupils.map((p) => {
              const pGrades = assessments.filter((a) => a.pupilId === p.id);
              const avg =
                pGrades.length > 0
                  ? Math.round(pGrades.reduce((s, r) => s + r.score, 0) / pGrades.length)
                  : null;
              const sent = Boolean(pGrades.find((g) => g.sentToParentAt));
              const isSelected = activePupil?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPupilId(p.id)}
                  style={{
                    textAlign: "left",
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: isSelected ? "2px solid var(--teal)" : "1px solid var(--border)",
                    background: isSelected ? "#f0fdfa" : "#ffffff",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <div>
                    <strong>{p.fullName}</strong>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>
                      {p.admissionNo} • {p.classId ? classMap.get(p.classId) : p.gradeAppliedFor}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    {avg !== null && <span className="badge badge-blue">Avg {avg}%</span>}
                    {sent && <span className="badge badge-green">Sent on WA</span>}
                  </div>
                </button>
              );
            })}
          </section>

          {activePupil && (
            <form onSubmit={handleSaveGrades} className="card" style={{ display: "grid", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <h3 style={{ margin: 0 }}>{activePupil.fullName}</h3>
                  <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                    {school.currentTermName} • {activePupil.admissionNo}
                    {lastSentAt ? ` • Sent ${lastSentAt.slice(0, 10)}` : ""}
                  </div>
                </div>
                <a
                  href={`/api/pdfs/report-card/${activePupil.id}?schoolId=${school.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline"
                  style={{ padding: "5px 10px", fontSize: 12.5 }}
                >
                  Preview Report PDF ↗
                </a>
              </div>

              <div style={{ display: "grid", gap: 8 }}>
                {rows.map((row, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1.2fr 80px 1.6fr",
                      gap: 8,
                      alignItems: "center",
                    }}
                  >
                    <input
                      className="input"
                      value={row.subject}
                      placeholder="Subject"
                      onChange={(e) => {
                        const next = [...rows];
                        next[idx] = { ...next[idx], subject: e.target.value };
                        setRows(next);
                      }}
                    />
                    <input
                      className="input"
                      type="number"
                      min={0}
                      max={100}
                      value={row.score}
                      onChange={(e) => {
                        const next = [...rows];
                        next[idx] = { ...next[idx], score: Number(e.target.value) };
                        setRows(next);
                      }}
                    />
                    <input
                      className="input"
                      value={row.teacherRemark}
                      placeholder="Teacher remark"
                      onChange={(e) => {
                        const next = [...rows];
                        next[idx] = { ...next[idx], teacherRemark: e.target.value };
                        setRows(next);
                      }}
                    />
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() =>
                    setRows((prev) => [...prev, { subject: "", score: 80, teacherRemark: "Good effort" }])
                  }
                >
                  + Add Subject
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Grades"}
                </button>
                <button
                  type="button"
                  className="btn btn-emerald"
                  disabled={sending}
                  onClick={() => void handleSendWhatsAppReport()}
                >
                  {sending ? "Sending PDF..." : "Send Report Card PDF on WhatsApp"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

export default function ReportsPage() {
  return (
    <RoleGuard permission="attendance:mark">
      <ReportsPageInner />
    </RoleGuard>
  );
}
