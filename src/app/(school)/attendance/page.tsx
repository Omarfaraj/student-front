"use client";

import { RoleGuard } from "@/components/RoleGuard";

import { useState } from "react";
import { useSchool } from "@/components/SchoolContext";
import type { AttendanceStatus } from "@/types/domain";

function AttendancePageInner() {
  const { overview, loading, refresh } = useSchool();
  const [selectedClassId, setSelectedClassId] = useState<number>(0);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [overrides, setOverrides] = useState<Record<number, AttendanceStatus>>({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (loading || !overview) {
    return <div className="card">Loading attendance roll-call...</div>;
  }

  const { school, classes, pupils, todayAttendance } = overview;
  const activeClassId =
    classes.find((c) => c.id === selectedClassId)?.id ?? classes[0]?.id ?? 0;
  const classPupils = pupils.filter(
    (p) => p.status === "active" && p.classId === activeClassId,
  );

  function getStatus(pupilId: number): AttendanceStatus {
    if (overrides[pupilId]) return overrides[pupilId];
    const existing = todayAttendance.find((a) => a.pupilId === pupilId && a.date === date);
    return existing?.status ?? "present";
  }

  async function handleSave() {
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
      setFeedback(
        `Saved roll-call for ${data.savedCount} pupil(s). Sent ${data.alertsSent} private 1-to-1 WhatsApp absence safety alert(s).`,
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
      <div>
        <h1 style={{ margin: 0, fontSize: 23 }}>30-Second Daily Attendance</h1>
        <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
          Everyone defaults to <strong>Present</strong>. Tap only Absent or Late pupils — guardians
          of absent pupils automatically receive a private WhatsApp safety alert.
        </p>
      </div>

      {feedback && (
        <div className="card" style={{ background: "var(--emerald-soft)", borderColor: "#6ee7b7", color: "#065f46" }}>
          {feedback}
        </div>
      )}

      <div className="card" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div>
          <label className="label">Class</label>
          <select
            className="select"
            style={{ minWidth: 200 }}
            value={activeClassId}
            onChange={(e) => {
              setSelectedClassId(Number(e.target.value));
              setOverrides({});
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
          <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <button className="btn btn-emerald" disabled={saving || classPupils.length === 0} onClick={handleSave}>
          {saving ? "Saving..." : "Save Roll-Call & Send Absence Alerts"}
        </button>
      </div>

      <div className="card">
        {classPupils.length === 0 ? (
          <p style={{ margin: 0, color: "var(--muted)" }}>
            No active pupils assigned to this class yet. Approve a registration or select another class.
          </p>
        ) : (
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
                              ? "btn-amber"
                              : "btn-emerald"
                            : "btn-outline"
                        }`}
                        style={{ padding: "5px 10px", fontSize: 12.5, textTransform: "capitalize" }}
                        onClick={() => setOverrides((prev) => ({ ...prev, [p.id]: st }))}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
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
