"use client";

import { RoleGuard } from "@/components/RoleGuard";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useSchool } from "@/components/SchoolContext";
import type { BroadcastAudience, BroadcastRecord } from "@/types/domain";

const QUICK_TEMPLATES = [
  {
    title: "Term Opening Reminder",
    audience: "all_active" as BroadcastAudience,
    message:
      "Dear Parents, school reopens Monday at 7:45 AM. Please ensure pupils arrive in full uniform with their labeled water bottles.",
  },
  {
    title: "Polite Term Fee Balance Reminder",
    audience: "overdue_fees" as BroadcastAudience,
    message:
      "Friendly reminder to clear your remaining term fee balance before Friday. Simply reply here with a photo of your bank or mobile-money slip for an instant official PDF receipt.",
  },
  {
    title: "Parent-Teacher Meeting Notice",
    audience: "all_active" as BroadcastAudience,
    message:
      "You are invited to our Term Parent-Teacher Consultation this Saturday from 9:00 AM to 12:30 PM at the main hall.",
  },
];

function BroadcastsPageInner() {
  const { overview, loading } = useSchool();
  const [history, setHistory] = useState<BroadcastRecord[]>([]);
  const [counts, setCounts] = useState({ all_active: 0, overdue_fees: 0 });
  const [audience, setAudience] = useState<BroadcastAudience>("all_active");
  const [targetClassId, setTargetClassId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadBroadcasts = useCallback(async (schoolId: number) => {
    const res = await fetch(`/api/broadcasts?schoolId=${schoolId}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setHistory(data.broadcasts ?? []);
      setCounts(data.counts ?? { all_active: 0, overdue_fees: 0 });
    }
  }, []);

  useEffect(() => {
    if (overview?.school.id) {
      void loadBroadcasts(overview.school.id);
    }
  }, [overview?.school.id, loadBroadcasts]);

  if (loading || !overview) {
    return <div className="card">Loading parent broadcasts...</div>;
  }

  const { school, classes } = overview;

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    setToast(null);
    try {
      const res = await fetch("/api/broadcasts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId: school.id,
          audience,
          targetClassId: audience === "class" ? Number(targetClassId || classes[0]?.id) : null,
          title,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Broadcast failed");
      setTitle("");
      setMessage("");
      setToast(
        `Sent private 1-to-1 WhatsApp notice "${data.broadcast.title}" to ${data.broadcast.recipientCount} guardian(s)!`,
      );
      await loadBroadcasts(school.id);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to send broadcast");
    } finally {
      setSending(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 23 }}>Private 1-to-1 Parent Broadcasts</h1>
        <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
          Send announcements to all active parents, a single class, or privately nudge only parents
          with unpaid fee balances—never exposing personal balances in group chats.
        </p>
      </div>

      {toast && (
        <div className="card" style={{ background: "var(--emerald-soft)", borderColor: "#6ee7b7", color: "#065f46" }}>
          {toast}
        </div>
      )}

      <div className="grid-2" style={{ alignItems: "start" }}>
        <form onSubmit={handleSend} className="card" style={{ display: "grid", gap: 12 }}>
          <h3 style={{ margin: 0 }}>Compose WhatsApp Notice</h3>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {QUICK_TEMPLATES.map((tpl) => (
              <button
                key={tpl.title}
                type="button"
                className="btn btn-outline"
                style={{ padding: "4px 9px", fontSize: 12 }}
                onClick={() => {
                  setAudience(tpl.audience);
                  setTitle(tpl.title);
                  setMessage(tpl.message);
                }}
              >
                Use: {tpl.title}
              </button>
            ))}
          </div>

          <div>
            <label className="label">Target Audience</label>
            <select
              className="select"
              value={audience}
              onChange={(e) => setAudience(e.target.value as BroadcastAudience)}
            >
              <option value="all_active">
                All Active Enrolled Parents ({counts.all_active} guardian(s))
              </option>
              <option value="overdue_fees">
                Unpaid / Partial Fee Balances Only ({counts.overdue_fees} private reminder(s))
              </option>
              <option value="class">Specific Class / Stream Only</option>
            </select>
          </div>

          {audience === "class" && (
            <div>
              <label className="label">Select Class</label>
              <select
                className="select"
                value={targetClassId || String(classes[0]?.id ?? "")}
                onChange={(e) => setTargetClassId(e.target.value)}
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.gradeLevel} {c.streamName}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="label">Notice Title</label>
            <input
              className="input"
              required
              placeholder="e.g. Sports Day This Friday"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="label">WhatsApp Message</label>
            <textarea
              className="textarea"
              rows={4}
              required
              placeholder="Write a concise, friendly message for parents..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-emerald" disabled={sending}>
            {sending ? "Dispatching 1-to-1 WhatsApp Messages..." : "Send Private WhatsApp Broadcast"}
          </button>
        </form>

        <section className="card" style={{ display: "grid", gap: 10 }}>
          <h3 style={{ margin: 0 }}>Recent Broadcast History ({history.length})</h3>
          {history.length === 0 ? (
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 13 }}>
              No broadcasts sent yet for {school.name}.
            </p>
          ) : (
            history.map((b) => (
              <div
                key={b.id}
                style={{
                  padding: 11,
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  background: "#f8fafc",
                  fontSize: 13,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
                  <strong>{b.title}</strong>
                  <span className="badge badge-blue">
                    {b.recipientCount} parent(s) • {b.audience.replace("_", " ")}
                  </span>
                </div>
                <p style={{ margin: "0 0 6px", color: "#334155" }}>{b.message}</p>
                <div style={{ fontSize: 11.5, color: "var(--muted)" }}>
                  Sent by {b.sentByEmail} • {b.createdAt.slice(0, 16).replace("T", " ")}
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}

export default function BroadcastsPage() {
  return (
    <RoleGuard permission="broadcasts:send_school">
      <BroadcastsPageInner />
    </RoleGuard>
  );
}
