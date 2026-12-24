"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, Info, MessageSquare, RefreshCw, Send, ShieldAlert, User } from "lucide-react";
import { RoleGuard } from "@/components/RoleGuard";
import { useSchool } from "@/components/SchoolContext";
import type { Pupil, WhatsAppSession } from "@/types/domain";

interface InboxThread extends WhatsAppSession {
  guardianName: string;
  pupils: Pupil[];
  totalBalance: number;
}

const QUICK_REPLIES = [
  "Hi! Could you please send a clearer photo of the Birth Certificate so we can verify immediately?",
  "Thank you! We received your fee payment slip and our bursar is verifying it now.",
  "Our school office is open Monday–Friday, 7:45 AM – 3:30 PM. Reply anytime if you need help!",
];

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function InboxPageInner() {
  const { overview, loading } = useSchool();
  const [threads, setThreads] = useState<InboxThread[]>([]);
  const [currency, setCurrency] = useState("USD");
  const [fetching, setFetching] = useState(false);
  const [filterMode, setFilterMode] = useState<"all" | "handoff">("all");
  const [search, setSearch] = useState("");
  const [selectedPhone, setSelectedPhone] = useState<string>("");
  const [mobilePane, setMobilePane] = useState<"list" | "chat" | "info">("list");
  const [draftReply, setDraftReply] = useState("");
  const [sending, setSending] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const schoolId = overview?.school.id ?? 0;

  const loadInbox = useCallback(async (id: number) => {
    if (!id) return;
    setFetching(true);
    try {
      const res = await fetch(`/api/inbox?schoolId=${id}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { threads: InboxThread[]; currency?: string };
        const sorted = [...(data.threads ?? [])].sort((a, b) => {
          const aHandoff = a.activeFlow === "human_handoff" ? 1 : 0;
          const bHandoff = b.activeFlow === "human_handoff" ? 1 : 0;
          if (aHandoff !== bHandoff) return bHandoff - aHandoff;
          return b.updatedAt.localeCompare(a.updatedAt);
        });
        setThreads(sorted);
        if (data.currency) setCurrency(data.currency);
        setSelectedPhone((prev) =>
          prev && sorted.some((t) => t.whatsappPhone === prev)
            ? prev
            : sorted[0]?.whatsappPhone ?? "",
        );
      }
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    if (schoolId > 0) {
      void loadInbox(schoolId);
    }
  }, [schoolId, loadInbox]);

  const handoffCount = useMemo(
    () => threads.filter((t) => t.activeFlow === "human_handoff").length,
    [threads],
  );

  const visibleThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return threads.filter((t) => {
      if (filterMode === "handoff" && t.activeFlow !== "human_handoff") return false;
      if (!q) return true;
      return (
        t.guardianName.toLowerCase().includes(q) ||
        t.whatsappPhone.toLowerCase().includes(q) ||
        t.pupils.some((p) => p.fullName.toLowerCase().includes(q))
      );
    });
  }, [threads, filterMode, search]);

  const activeThread = useMemo(
    () =>
      threads.find((t) => t.whatsappPhone === selectedPhone) ??
      visibleThreads[0] ??
      null,
    [threads, selectedPhone, visibleThreads],
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread?.messages.length, activeThread?.whatsappPhone]);

  async function sendReply(resolveToBot: boolean, e?: FormEvent) {
    if (e) e.preventDefault();
    if (!activeThread || !schoolId || !draftReply.trim()) return;
    setSending(true);
    setStatusNotice(null);
    try {
      const res = await fetch("/api/inbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId,
          whatsappPhone: activeThread.whatsappPhone,
          text: draftReply.trim(),
          resolveToBot,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; liveSent?: boolean; error?: string };
      if (!res.ok) {
        setStatusNotice(data.error || "Could not send reply.");
        return;
      }
      setDraftReply("");
      setStatusNotice(
        data.liveSent
          ? `Sent via live WhatsApp Cloud API${resolveToBot ? " and returned chat to AI bot" : ""}.`
          : `Reply saved to parent WhatsApp thread${resolveToBot ? " and returned chat to AI bot" : ""} (Simulator / Demo mode).`,
      );
      await loadInbox(schoolId);
    } finally {
      setSending(false);
    }
  }

  if (loading || !overview) {
    return <div className="card">Loading live WhatsApp inbox...</div>;
  }

  const { school, classes } = overview;
  const classMap = new Map(classes.map((c) => [c.id, `${c.gradeLevel} ${c.streamName}`]));

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 21, display: "flex", alignItems: "center", gap: 8 }}>
            <MessageSquare size={20} color="#0f766e" />
            Live WhatsApp Inbox
          </h1>
          <p className="desktop-only" style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
            Reply directly to parents from one shared office desk — no personal staff phone numbers exposed.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className={`badge ${handoffCount > 0 ? "badge-red" : "badge-green"}`}>
            {handoffCount} Needs Help
          </span>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => void loadInbox(school.id)}
            disabled={fetching}
            style={{ padding: "6px 12px", fontSize: 13 }}
          >
            <RefreshCw size={14} /> {fetching ? "..." : "Refresh"}
          </button>
          <Link
            href={{ pathname: "/whatsapp-simulator", query: { code: school.joinCode } }}
            className="btn btn-emerald desktop-only"
            style={{ padding: "6px 12px", fontSize: 13 }}
          >
            Test as Parent ↗
          </Link>
        </div>
      </div>

      {statusNotice && (
        <div className="card" style={{ background: "var(--emerald-soft)", color: "#065f46", padding: "10px 14px", fontSize: 13.5 }}>
          {statusNotice}
        </div>
      )}

      <div className="inbox-grid">
        {/* LEFT PANE: Thread Queue */}
        <section
          className={`card ${mobilePane !== "list" ? "inbox-pane-hidden-mobile" : ""}`}
          style={{ padding: 12, display: "grid", gap: 10 }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <button
              type="button"
              className={`btn ${filterMode === "all" ? "btn-primary" : "btn-outline"}`}
              style={{ padding: "6px 8px", fontSize: 12.5 }}
              onClick={() => setFilterMode("all")}
            >
              All Chats ({threads.length})
            </button>
            <button
              type="button"
              className={`btn ${filterMode === "handoff" ? "btn-danger" : "btn-outline"}`}
              style={{ padding: "6px 8px", fontSize: 12.5 }}
              onClick={() => setFilterMode("handoff")}
            >
              Needs Help ({handoffCount})
            </button>
          </div>

          <input
            className="input"
            style={{ padding: "7px 10px" }}
            placeholder="Search guardian, phone, pupil..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div style={{ display: "grid", gap: 8, maxHeight: 500, overflowY: "auto" }}>
            {visibleThreads.length === 0 ? (
              <div style={{ padding: 16, textAlign: "center", color: "var(--muted)", fontSize: 13 }}>
                No matching WhatsApp threads.
              </div>
            ) : (
              visibleThreads.map((t) => {
                const isSelected = activeThread?.whatsappPhone === t.whatsappPhone;
                const lastMsg = t.messages[t.messages.length - 1];
                const isHandoff = t.activeFlow === "human_handoff";
                return (
                  <button
                    key={t.whatsappPhone}
                    type="button"
                    onClick={() => {
                      setSelectedPhone(t.whatsappPhone);
                      setMobilePane("chat");
                    }}
                    style={{
                      textAlign: "left",
                      padding: 12,
                      borderRadius: 10,
                      border: isSelected ? "1.5px solid var(--teal)" : "1px solid var(--border)",
                      background: isSelected ? "#f0fdfa" : "#ffffff",
                      cursor: "pointer",
                      display: "grid",
                      gap: 4,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                      <strong style={{ fontSize: 14, color: "var(--ink)" }}>{t.guardianName}</strong>
                      {isHandoff ? (
                        <span className="badge badge-red" style={{ fontSize: 10.5 }}>Needs Help</span>
                      ) : (
                        <span className="badge badge-slate" style={{ fontSize: 10.5 }}>{t.activeFlow}</span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--muted)", display: "flex", justifyContent: "space-between" }}>
                      <span>{t.whatsappPhone}</span>
                      <span>{t.pupils.length} pupil{t.pupils.length === 1 ? "" : "s"}</span>
                    </div>
                    <div
                      style={{
                        fontSize: 12.5,
                        color: "#475569",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {lastMsg ? lastMsg.text : "No messages yet"}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* CENTER PANE: Live WhatsApp Conversation */}
        <section
          className={mobilePane !== "chat" ? "inbox-pane-hidden-mobile" : ""}
          style={{ display: "grid", gap: 10 }}
        >
          {activeThread ? (
            <div className="wa-frame" style={{ height: 615 }}>
              <div className="wa-top">
                <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                  <button
                    type="button"
                    className="mobile-only"
                    onClick={() => setMobilePane("list")}
                    aria-label="Back to chats"
                    style={{
                      background: "rgba(255,255,255,0.16)",
                      border: 0,
                      color: "#fff",
                      borderRadius: 8,
                      padding: 6,
                      cursor: "pointer",
                    }}
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {activeThread.guardianName}
                    </div>
                    <div style={{ fontSize: 11.5, opacity: 0.85 }}>
                      {activeThread.whatsappPhone}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {activeThread.activeFlow === "human_handoff" ? (
                    <span className="badge" style={{ background: "#fee2e2", color: "#991b1b" }}>
                      <ShieldAlert size={12} style={{ marginRight: 3 }} /> Handoff
                    </span>
                  ) : (
                    <span className="badge desktop-only" style={{ background: "#d1fae5", color: "#065f46" }}>
                      AI Bot Active
                    </span>
                  )}
                  <button
                    type="button"
                    className="mobile-only"
                    onClick={() => setMobilePane("info")}
                    aria-label="Guardian info"
                    style={{
                      background: "rgba(255,255,255,0.18)",
                      border: 0,
                      color: "#fff",
                      borderRadius: 8,
                      padding: "6px 8px",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    <Info size={16} />
                  </button>
                </div>
              </div>

              <div className="wa-messages">
                {activeThread.messages.map((m) => {
                  const isOfficeStaff =
                    m.direction === "outbound" && m.text.startsWith("[") && m.text.includes("• Office]");
                  return (
                    <div
                      key={m.id}
                      className={`wa-bubble ${m.direction === "inbound" ? "in" : "out"}`}
                      style={
                        isOfficeStaff
                          ? {
                              background: "#dbeafe",
                              color: "#1e3a8a",
                              border: "1px solid #93c5fd",
                            }
                          : undefined
                      }
                    >
                      {isOfficeStaff && (
                        <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", marginBottom: 3, color: "#1d4ed8" }}>
                          Office Staff Reply
                        </div>
                      )}
                      <div>{m.text}</div>
                      {m.attachment && (
                        <div style={{ marginTop: 6 }}>
                          <a
                            href={m.attachment.url}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-outline"
                            style={{ padding: "4px 9px", fontSize: 11.5, minHeight: 32, background: "#ffffff" }}
                          >
                            {m.attachment.kind === "pdf" ? "📄" : "🖼️"} {m.attachment.label}
                          </a>
                        </div>
                      )}
                      <div style={{ fontSize: 10.5, opacity: 0.65, textAlign: "right", marginTop: 4 }}>
                        {formatTime(m.timestamp)}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick replies bar */}
              <div
                style={{
                  background: "#f8fafc",
                  padding: "6px 10px",
                  borderTop: "1px solid #e2e8f0",
                  display: "flex",
                  gap: 6,
                  overflowX: "auto",
                }}
              >
                {QUICK_REPLIES.map((qr, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setDraftReply(qr)}
                    style={{
                      flexShrink: 0,
                      fontSize: 12,
                      padding: "6px 10px",
                      borderRadius: 999,
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                      color: "#334155",
                      cursor: "pointer",
                    }}
                  >
                    + Quick {i + 1}
                  </button>
                ))}
              </div>

              <form onSubmit={(e) => void sendReply(false, e)} className="wa-composer" style={{ flexWrap: "wrap" }}>
                <input
                  className="input"
                  style={{ flex: 1, minWidth: 160 }}
                  placeholder={`Reply to ${activeThread.guardianName}...`}
                  value={draftReply}
                  onChange={(e) => setDraftReply(e.target.value)}
                />
                <div style={{ display: "flex", gap: 6 }}>
                  <button type="submit" className="btn btn-primary" disabled={sending || !draftReply.trim()}>
                    <Send size={15} /> Send
                  </button>
                  <button
                    type="button"
                    className="btn btn-emerald"
                    disabled={sending || !draftReply.trim()}
                    onClick={() => void sendReply(true)}
                    title="Send reply and hand conversation back to the 24/7 AI bot"
                  >
                    <CheckCircle2 size={15} /> Resolve
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="card" style={{ textAlign: "center", padding: 48, color: "var(--muted)" }}>
              Select a parent WhatsApp conversation to view messages and reply.
            </div>
          )}
        </section>

        {/* RIGHT PANE: Linked Pupil & Fee Context */}
        <aside
          className={`card ${mobilePane !== "info" ? "inbox-pane-hidden-mobile" : ""}`}
          style={{ padding: 14, display: "grid", gap: 14 }}
        >
          <button
            type="button"
            className="btn btn-outline mobile-only"
            onClick={() => setMobilePane("chat")}
            style={{ justifyContent: "flex-start" }}
          >
            <ArrowLeft size={16} /> Back to Chat
          </button>

          {activeThread ? (
            <>
              <div>
                <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", color: "var(--muted)" }}>
                  Guardian Context
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      background: "#e0f2fe",
                      color: "#0369a1",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <User size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{activeThread.guardianName}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>{activeThread.whatsappPhone}</div>
                  </div>
                </div>
              </div>

              <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", color: "var(--muted)", marginBottom: 6 }}>
                  Outstanding Fee Balance
                </div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: activeThread.totalBalance > 0 ? "var(--red)" : "var(--emerald)",
                  }}
                >
                  {currency} {activeThread.totalBalance.toLocaleString()}
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                  <Link href="/fees" className="btn btn-outline" style={{ padding: "4px 9px", fontSize: 12 }}>
                    Open Fees
                  </Link>
                  <Link href="/admissions" className="btn btn-outline" style={{ padding: "4px 9px", fontSize: 12 }}>
                    Admissions
                  </Link>
                </div>
              </div>

              <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, display: "grid", gap: 8 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", color: "var(--muted)" }}>
                  Linked Pupils ({activeThread.pupils.length})
                </div>
                {activeThread.pupils.length === 0 ? (
                  <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                    Prospective parent — no enrolled pupil record yet.
                  </div>
                ) : (
                  activeThread.pupils.map((p) => {
                    const hasAllergy = p.allergies !== "None" || p.medicalConditions !== "None";
                    return (
                      <div
                        key={p.id}
                        style={{
                          border: "1px solid var(--border)",
                          borderRadius: 8,
                          padding: 10,
                          background: "#f8fafc",
                          display: "grid",
                          gap: 4,
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                          <strong style={{ fontSize: 13 }}>{p.fullName}</strong>
                          <span className={`badge ${p.status === "active" ? "badge-green" : "badge-amber"}`}>
                            {p.status}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          ID: <code>{p.admissionNo ?? "PENDING"}</code> •{" "}
                          {p.classId ? classMap.get(p.classId) : p.gradeAppliedFor}
                        </div>
                        {hasAllergy && (
                          <span className="badge badge-red" style={{ width: "fit-content" }}>
                            Medical: {p.allergies !== "None" ? p.allergies : p.medicalConditions}
                          </span>
                        )}
                        <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                          <Link
                            href={{ pathname: "/pupils", query: { selected: String(p.id) } }}
                            className="btn btn-outline"
                            style={{ padding: "4px 9px", fontSize: 12 }}
                          >
                            Open 360° Drawer
                          </Link>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <div style={{ color: "var(--muted)", fontSize: 13 }}>No chat selected.</div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function InboxPage() {
  return (
    <RoleGuard permission="admissions:approve">
      <InboxPageInner />
    </RoleGuard>
  );
}
