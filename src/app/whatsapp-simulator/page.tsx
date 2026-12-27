"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { School, WhatsAppChatMessage } from "@/types/domain";

export default function WhatsAppSimulatorPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  const [parentPhone, setParentPhone] = useState("+15550101099");
  const [messages, setMessages] = useState<WhatsAppChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [demoAllowed, setDemoAllowed] = useState<boolean | null>(null);

  const loadSession = useCallback(async (schoolId: number, phone: string) => {
    const res = await fetch(
      `/api/whatsapp/session?schoolId=${schoolId}&phone=${encodeURIComponent(phone)}`,
      { cache: "no-store" },
    );
    if (res.ok) {
      const data = await res.json();
      setMessages(data.session?.messages ?? []);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        const cfgRes = await fetch("/api/auth/config", { cache: "no-store" });
        if (cfgRes.ok) {
          const cfg = (await cfgRes.json()) as { demoMode?: boolean };
          if (!cfg.demoMode) {
            setDemoAllowed(false);
            return;
          }
        }
      } catch {
        // Proceed if config check unreachable
      }
      setDemoAllowed(true);
      const res = await fetch("/api/schools", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { schools: School[] };
      setSchools(data.schools);
      const urlCode = new URLSearchParams(window.location.search).get("code")?.toUpperCase();
      const match =
        data.schools.find((s) => s.joinCode.toUpperCase() === urlCode) ?? data.schools[0] ?? null;
      setSelectedSchool(match);
      if (match) {
        await loadSession(match.id, "+15550101099");
      }
    })();
  }, [loadSession]);

  async function sendPayload(payload: Record<string, unknown>) {
    setSending(true);
    try {
      const res = await fetch("/api/webhooks/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "simulator",
          fromPhone: parentPhone,
          phoneNumberId: selectedSchool?.waPhoneNumberId ?? "shared-platform",
          ...payload,
        }),
      });
      const data = await res.json();
      if (data.session?.messages) {
        setMessages(data.session.messages);
      } else if (data.replies) {
        setMessages((prev) => [...prev, ...data.replies]);
      }
    } finally {
      setSending(false);
    }
  }

  async function handleRealPhotoUpload(file: File) {
    if (!selectedSchool) return;
    setSending(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("schoolId", String(selectedSchool.id));
      fd.append("category", "pupils");
      const up = await fetch("/api/vault/upload", { method: "POST", body: fd });
      const upData = await up.json();
      if (!up.ok) throw new Error(upData.error || "Upload failed");
      await sendPayload({
        type: "image",
        mediaFileName: upData.fileName,
        storageKey: upData.storageKey,
        mimeType: upData.mimeType,
        mediaCaption: "Uploaded real photo to private vault",
      });
    } finally {
      setSending(false);
    }
  }

  async function handleTextSubmit(e: FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput("");
    await sendPayload({ type: "text", text });
  }

  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-dot">S</span>
            <span>SchoolFlow • WhatsApp Simulator</span>
          </Link>
          <nav className="nav-links">
            <Link href="/admissions" className="nav-link">Admissions Queue</Link>
            <Link href="/fees" className="nav-link">Fees &amp; Receipts</Link>
            <Link href="/dashboard" className="nav-link">School Portal</Link>
            <Link href="/billing" className="nav-link">Super-Admin</Link>
          </nav>
        </div>
      </header>

      <main className="container">
        {demoAllowed === false ? (
          <div className="card" style={{ maxWidth: 620, margin: "32px auto", textAlign: "center", display: "grid", gap: 12, padding: 28 }}>
            <span className="badge badge-amber" style={{ margin: "0 auto" }}>403 • Production Mode Active</span>
            <h1 style={{ margin: 0, fontSize: 22 }}>WhatsApp Simulator Is Disabled in Production</h1>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>
              <code>ENABLE_DEMO_MODE=false</code> is active on this deployment. Parents interact directly with your
              school&apos;s official WhatsApp number, and staff reply inside the live <strong>WA Inbox</strong>.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 4 }}>
              <Link href="/login" className="btn btn-primary">Staff Sign In</Link>
              <Link href="/" className="btn btn-outline">Back to Home</Link>
            </div>
          </div>
        ) : (
        <div className="grid-2" style={{ alignItems: "start" }}>
          <div className="card" style={{ display: "grid", gap: 14 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 22 }}>Test the Real WhatsApp Webhook</h1>
              <p style={{ margin: "4px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
                Every message sent here hits your real <code>POST /api/webhooks/whatsapp</code>{" "}
                endpoint, resolves the school tenant, runs AI extraction, and updates the live
                School Portal!
              </p>
            </div>

            <div>
              <label className="label">1. Pick a School QR Code to Scan</label>
              <select
                className="select"
                value={selectedSchool?.id ?? ""}
                onChange={(e) => {
                  const s = schools.find((x) => x.id === Number(e.target.value)) ?? null;
                  setSelectedSchool(s);
                  if (s) void loadSession(s.id, parentPhone);
                }}
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (JOIN-{s.joinCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">2. Simulated Parent WhatsApp Number</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  className="input"
                  value={parentPhone}
                  onChange={(e) => setParentPhone(e.target.value)}
                />
                <label className="btn btn-outline" style={{ cursor: "pointer" }}>
                  Upload Real Photo File
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleRealPhotoUpload(f);
                      e.target.value = "";
                    }}
                  />
                </label>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => selectedSchool && void loadSession(selectedSchool.id, parentPhone)}
                >
                  Load Chat
                </button>
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
                Tip: Use <code>+15550101002</code> (Samuel Okafor at Greenwood) to test sending a fee
                payment slip for an existing unpaid invoice, or any new number to register a new child!
              </div>
            </div>

            <div>
              <label className="label">3. One-Tap Test Actions</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!selectedSchool || sending}
                  onClick={() =>
                    selectedSchool &&
                    void sendPayload({ type: "text", text: `JOIN-${selectedSchool.joinCode}` })
                  }
                >
                  Scan QR (JOIN-{selectedSchool?.joinCode})
                </button>
                <button
                  type="button"
                  className="btn btn-emerald"
                  disabled={sending}
                  onClick={() =>
                    void sendPayload({
                      type: "image",
                      mediaFileName: "birth_certificate_clear.jpg",
                      mediaCaption: "Child birth certificate",
                    })
                  }
                >
                  Snap Birth Cert Photo
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={sending}
                  onClick={() =>
                    void sendPayload({
                      type: "image",
                      mediaFileName: "mobile_money_slip.jpg",
                      mediaCaption: "Paid 120 Ref MM-778210",
                    })
                  }
                >
                  Send $120 Payment Slip Photo
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => selectedSchool && void loadSession(selectedSchool.id, parentPhone)}
                >
                  Refresh (Check Admin Replies)
                </button>
              </div>
            </div>
          </div>

          <div className="wa-frame">
            <div className="wa-top">
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>
                  {selectedSchool?.name ?? "SchoolFlow WhatsApp"}
                </div>
                <div style={{ fontSize: 12, color: "#a7f3d0" }}>
                  Private 1-to-1 Official Automated Desk • {parentPhone}
                </div>
              </div>
              <span className="badge badge-green">Live</span>
            </div>

            <div className="wa-messages">
              {messages.length === 0 && (
                <div style={{ textAlign: "center", color: "#64748b", fontSize: 13, marginTop: 40 }}>
                  Click <strong>Scan QR (JOIN-{selectedSchool?.joinCode})</strong> on the left to
                  start the parent WhatsApp conversation!
                </div>
              )}

              {messages.map((m) => (
                <div key={m.id} className={`wa-bubble ${m.direction === "inbound" ? "in" : "out"}`}>
                  <div>{m.text}</div>

                  {m.attachment && (
                    <div style={{ marginTop: 8 }}>
                      <a
                        href={m.attachment.url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary"
                        style={{ padding: "5px 10px", fontSize: 12 }}
                      >
                        Download {m.attachment.label}
                      </a>
                    </div>
                  )}

                  {m.buttons && m.buttons.length > 0 && (
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                      {m.buttons.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          disabled={sending}
                          className="btn btn-outline"
                          style={{ padding: "4px 9px", fontSize: 12, color: "#0f766e", borderColor: "#0f766e" }}
                          onClick={() =>
                            void sendPayload({
                              type: "interactive",
                              interactiveReplyId: b.id,
                              text: b.title,
                            })
                          }
                        >
                          {b.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={handleTextSubmit} className="wa-composer">
              <input
                className="input"
                placeholder="Type a parent reply (e.g. JOIN-GREENWOOD, 1, Amina Mensah)..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button type="submit" className="btn btn-emerald" disabled={sending || !input.trim()}>
                Send
              </button>
            </form>
          </div>
        </div>
        )}
      </main>
    </div>
  );
}
