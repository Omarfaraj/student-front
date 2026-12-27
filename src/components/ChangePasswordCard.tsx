"use client";

import { useState, type FormEvent } from "react";

export function ChangePasswordCard({ accountEmail }: { accountEmail?: string }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    if (newPassword.length < 8) {
      setStatus({ kind: "err", text: "New password must be at least 8 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus({ kind: "err", text: "New password and confirmation do not match." });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setStatus({ kind: "err", text: data.error || "Could not change password." });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setStatus({ kind: "ok", text: data.message || "Password updated securely!" });
    } catch {
      setStatus({ kind: "err", text: "Network error while updating password." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card" style={{ display: "grid", gap: 12 }}>
      <div>
        <h3 style={{ margin: 0 }}>Account Security — Change Your Password</h3>
        <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13 }}>
          Rotate your password{accountEmail ? ` (${accountEmail})` : ""} before switching off demo mode in production.
        </p>
      </div>

      {status && (
        <div
          style={{
            padding: 10,
            borderRadius: 8,
            fontSize: 13,
            background: status.kind === "ok" ? "var(--emerald-soft)" : "var(--red-soft)",
            color: status.kind === "ok" ? "#065f46" : "var(--red)",
          }}
        >
          {status.text}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10 }}>
        <div className="grid-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))" }}>
          <div>
            <label className="label">Current Password</label>
            <input
              className="input"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="label">New Password (8+ chars)</label>
            <input
              className="input"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input
              className="input"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>
        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Updating Password..." : "Update Password"}
          </button>
        </div>
      </form>
    </section>
  );
}
