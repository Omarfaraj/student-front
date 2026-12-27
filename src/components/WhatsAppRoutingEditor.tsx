"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { WhatsAppMode } from "@/types/domain";

export function WhatsAppRoutingEditor({
  schoolId,
  initialMode,
  initialPhoneNumberId,
}: {
  schoolId: number;
  initialMode: WhatsAppMode;
  initialPhoneNumberId: string | null;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<WhatsAppMode>(initialMode);
  const [phoneNumberId, setPhoneNumberId] = useState(initialPhoneNumberId ?? "");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch(`/api/super-admin/schools/${schoolId}/whatsapp`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          whatsappMode: mode,
          waPhoneNumberId: mode === "dedicated" ? phoneNumberId.trim() : null,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setStatus({ kind: "err", text: data.error || "Save failed" });
        return;
      }
      setStatus({
        kind: "ok",
        text: mode === "dedicated" ? "Dedicated WA linked" : "Switched to shared",
      });
      router.refresh();
    } catch {
      setStatus({ kind: "err", text: "Network error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} style={{ display: "grid", gap: 6, minWidth: 230 }}>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <select
          aria-label="WhatsApp routing mode"
          className="select"
          style={{ padding: "4px 8px", fontSize: 12, minHeight: 32, width: "auto" }}
          value={mode}
          onChange={(e) => {
            setMode(e.target.value as WhatsAppMode);
            setStatus(null);
          }}
        >
          <option value="shared">Shared (JOIN code)</option>
          <option value="dedicated">Dedicated SIM</option>
        </select>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={saving}
          style={{ padding: "4px 10px", fontSize: 12, minHeight: 32 }}
        >
          {saving ? "..." : "Save"}
        </button>
      </div>

      {mode === "dedicated" && (
        <input
          className="input"
          required
          placeholder="Meta Phone Number ID (e.g. 4918273645...)"
          style={{ padding: "5px 8px", fontSize: 12, minHeight: 32 }}
          value={phoneNumberId}
          onChange={(e) => setPhoneNumberId(e.target.value)}
        />
      )}

      {status && (
        <div
          style={{
            fontSize: 11.5,
            fontWeight: 600,
            color: status.kind === "ok" ? "var(--emerald)" : "var(--red)",
          }}
        >
          {status.text}
        </div>
      )}
    </form>
  );
}
