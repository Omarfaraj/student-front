"use client";

import { useState } from "react";
import { RoleGuard } from "@/components/RoleGuard";
import { useSchool } from "@/components/SchoolContext";
import type { AttendanceStatus } from "@/types/domain";

function AttendancePageInner() {
  const { overview, loading, refresh } = useSchool();
  const [selectedClassId, setSelectedClassId] = useState<number>(0);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [overrides, setOverrides] = useState<Record<number, AttendanceStatus>>({});
  const [confirmedRegister, setConfirmedRegister] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (loading || !overview) {
    return <div className="card">Loading attendance roll-call...</div>;
  }

  const { school, classes, pupils, todayAttendance } = overview;
  const activeClass = classes.find((c) => c.id === selectedClassId) ?? classes[0] ?? null;
  const activeClassId = activeClass?.id ?? 0;
  const classPupils = pupils.filter(
    (p) => p.status === "active" && p.classId === activeClassId,
  );

  const savedForDate = todayAttendance.filter(
    (a) => a.classId === activeClassId && a.date === date,
  );
  const isSubmitted = savedForDate.length > 0 && Object.keys(overrides).length === 0;

  function getStatus(pupilId: number): AttendanceStatus {
    if (overrides[pupilId]) return overrides[pupilId];
    const existing = todayAttendance.find((a) => a.pupilId === pupilId && a.date === date);
    return existing?.status ?? "present";
  }

  const counts = classPupils.reduce(
    (acc, p) => {
      acc[getStatus(p.id)] += 1;
      return acc;
    },
    { present: 0, late: 0, absent: 0, excused: 0 } as Record<AttendanceStatus, number>,
  );

  async function handleSave() {
    if (!confirmedRegister) {
      setFeedback("Please confirm you verified all pupils in this class before submitting roll-call.");
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const entries = classPupils.map((p) => ({
        pupilId: p.id,
        status: getStatus(p.id),
      }));
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId: school.id,
          classId: activeClassId,
          date,
          entries,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setOverrides({});
      setConfirmedRegister(false);
      setFeedback(
        `Submitted & logged roll-call for ${data.savedCount} pupil(s). Sent ${data.alertsSent} private 1-to-1 WhatsApp absence safety alert(s).`,
      );
      await refresh();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Error saving attendance");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 23 }}>30-Second Daily Attendance</h1>
          <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
            Mark Absent or Late pupils, verify the summary count, and submit to dispatch private WhatsApp safety alerts.
          </p>
        </div>
        <span className={`badge ${isSubmitted ? "badge-green" : "badge-amber"}`}>
          {isSubmitted ? "Submitted & Logged" : "Draft — Not Submitted"}
        </span>
      </div>

      {feedback && (
        <div className="card" style={{ background: "var(--emerald-soft)", borderColor: "#6ee7b7", color: "#065f46" }}>
          {feedback}
        </div>
      )}

      <div className="card" style={{ display: "grid", gap: 12 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div>
            <label className="label">Class</label>
            <select
              className="select"
              style={{ minWidth: 200 }}
              value={activeClassId}
              onChange={(e) => {
                setSelectedClassId(Number(e.target.value));
                setOverrides({});
                setConfirmedRegister(false);
              }}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.gradeLevel} {c.streamName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Date</label>
            <input
              className="input"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setConfirmedRegister(false);
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginLeft: "auto" }}>
            <span className="badge badge-green">{counts.present} Present</span>
            <span className="badge badge-amber">{counts.late} Late</span>
            <span className="badge badge-red">{counts.absent} Absent</span>
            <span className="badge badge-slate">{counts.excused} Excused</span>
          </div>
        </div>
      </div>

      <div className="card" style={{ display: "grid", gap: 14 }}>
        {classPupils.length === 0 ? (
          <p style={{ margin: 0, color: "var(--muted)" }}>
            No active pupils assigned to this class yet. Approve a registration or select another class.
          </p>
        ) : (
          <>
            <div style={{ display: "grid", gap: 10 }}>
              {classPupils.map((p) => {
                const status = getStatus(p.id);
                return (
                  <div
                    key={p.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "10px 12px",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      flexWrap: "wrap",
                      gap: 8,
                    }}
                  >
                    <div>
                      <strong>{p.fullName}</strong>{" "}
                      <code style={{ fontSize: 12 }}>{p.admissionNo}</code>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 6, width: "100%", maxWidth: 360 }}>
                      {(["present", "late", "absent", "excused"] as AttendanceStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          className={`btn ${
                            status === st
                              ? st === "absent"
                                ? "btn-danger"
                                : st === "late"
                                  ? "btn-amber"
                                  : "btn-emerald"
                              : "btn-outline"
                          }`}
                          style={{ padding: "5px 8px", fontSize: 12.5, textTransform: "capitalize" }}
                          onClick={() => {
                            setOverrides((prev) => ({ ...prev, [p.id]: st }));
                            setConfirmedRegister(false);
                          }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                borderTop: "1px solid var(--border)",
                paddingTop: 12,
                display: "grid",
                gap: 10,
              }}
            >
              <label
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "flex-start",
                  padding: 11,
                  borderRadius: 8,
                  background: "#f8fafc",
                  border: "1px solid var(--border)",
                  fontSize: 13.5,
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={confirmedRegister}
                  onChange={(e) => setConfirmedRegister(e.target.checked)}
                  style={{ marginTop: 3, width: 16, height: 16, flexShrink: 0 }}
                />
                <span>
                  I confirm I have checked all <strong>{classPupils.length}</strong> pupil(s) in{" "}
                  <strong>{activeClass ? `${activeClass.gradeLevel} ${activeClass.streamName}` : "this class"}</strong>{" "}
                  ({counts.present} Present, {counts.late} Late, {counts.absent} Absent) and authorize sending{" "}
                  <strong>{counts.absent}</strong> private WhatsApp absence safety alert(s).
                </span>
              </label>

              <div>
                <button
                  className="btn btn-emerald"
                  disabled={saving || !confirmedRegister || classPupils.length === 0}
                  onClick={handleSave}
                >
                  {saving ? "Submitting Roll-Call..." : "Submit Verified Roll-Call & Send Absence Alerts"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function AttendancePage() {
  return (
    <RoleGuard permission="attendance:mark">
      <AttendancePageInner />
    </RoleGuard>
  );
}
