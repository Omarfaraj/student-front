"use client";

import Link from "next/link";
import type { Route } from "next";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ChangePasswordCard } from "@/components/ChangePasswordCard";
import { RoleGuard } from "@/components/RoleGuard";
import { useSchool } from "@/components/SchoolContext";

interface StaffRow {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: string;
}

interface AuditLogRow {
  id: number;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

function SchoolSettingsPageInner() {
  const { overview, loading, refresh } = useSchool();
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [staffForm, setStaffForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "admin",
    password: "",
  });

  const [form, setForm] = useState({
    name: "",
    address: "",
    officePhone: "",
    currentTermName: "",
    paymentInstructions: "",
    faqHandbook: "",
  });

  const loadStaff = useCallback(async (schoolId: number) => {
    const [staffRes, auditRes] = await Promise.all([
      fetch(`/api/staff?schoolId=${schoolId}`, { cache: "no-store" }),
      fetch(`/api/audit-logs?schoolId=${schoolId}&limit=30`, { cache: "no-store" }),
    ]);
    if (staffRes.ok) {
      const data = await staffRes.json();
      setStaff(data.staff ?? []);
    }
    if (auditRes.ok) {
      const aData = await auditRes.json();
      setAuditLogs(aData.logs ?? []);
    }
  }, []);

  useEffect(() => {
    if (overview?.school) {
      setForm({
        name: overview.school.name,
        address: overview.school.address,
        officePhone: overview.school.officePhone,
        currentTermName: overview.school.currentTermName,
        paymentInstructions: overview.school.paymentInstructions,
        faqHandbook: overview.school.faqHandbook,
      });
      void loadStaff(overview.school.id);
    }
  }, [overview, loadStaff]);

  if (loading || !overview) {
    return <div className="card">Loading school settings...</div>;
  }

  const { school } = overview;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch(`/api/schools/${school.id}/overview`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSavedMsg("School profile & WhatsApp AI FAQ handbook updated!");
        await refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleAddStaff(e: FormEvent) {
    e.preventDefault();
    setSavedMsg(null);
    const res = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        schoolId: school.id,
        ...staffForm,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setSavedMsg(data.error || "Could not create staff member");
      return;
    }
    setStaffForm({ fullName: "", email: "", phone: "", role: "admin", password: "" });
    setSavedMsg(`Added ${data.staff.fullName} (${data.staff.role}) — they can sign in at /login.`);
    await loadStaff(school.id);
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 23 }}>School Profile, Staff Roles &amp; Gate QR Kit</h1>
          <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
            WhatsApp Join Code: <code>JOIN-{school.joinCode}</code> • Public Admissions Page:{" "}
            <Link href={`/s/${school.joinCode}` as Route} style={{ color: "var(--teal)", fontWeight: 600 }}>
              /s/{school.joinCode}
            </Link>
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href={`/s/${school.joinCode}` as Route} target="_blank" className="btn btn-outline">
            Open Public Admissions Micro-Site ↗
          </Link>
          <a
            href={`/api/pdfs/qr-poster/${school.id}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-emerald"
          >
            Download Printable Gate QR Poster PDF
          </a>
        </div>
      </div>

      {savedMsg && (
        <div className="card" style={{ background: "var(--emerald-soft)", color: "#065f46" }}>
          {savedMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card" style={{ display: "grid", gap: 14 }}>
        <h3 style={{ margin: 0 }}>School Profile &amp; WhatsApp Helpdesk</h3>
        <div className="grid-2">
          <div>
            <label className="label">Official School Name</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Current Academic Term</label>
            <input className="input" value={form.currentTermName} onChange={(e) => setForm({ ...form, currentTermName: e.target.value })} />
          </div>
          <div>
            <label className="label">Physical Address</label>
            <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div>
            <label className="label">Office Phone</label>
            <input className="input" value={form.officePhone} onChange={(e) => setForm({ ...form, officePhone: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="label">Bank / Mobile-Money Payment Instructions</label>
          <input className="input" value={form.paymentInstructions} onChange={(e) => setForm({ ...form, paymentInstructions: e.target.value })} />
        </div>
        <div>
          <label className="label">24/7 WhatsApp AI Helpdesk Handbook</label>
          <textarea
            className="textarea"
            rows={4}
            value={form.faqHandbook}
            onChange={(e) => setForm({ ...form, faqHandbook: e.target.value })}
          />
        </div>
        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save School Settings"}
          </button>
        </div>
      </form>

      <section className="card" style={{ display: "grid", gap: 14 }}>
        <h3 style={{ margin: 0 }}>Staff &amp; Role-Based Access ({staff.length})</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.fullName}</strong></td>
                  <td><code>{u.email}</code></td>
                  <td><span className="badge badge-blue">{u.role.toUpperCase()}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleAddStaff} style={{ display: "grid", gap: 10, paddingTop: 10, borderTop: "1px solid var(--border)" }}>
          <strong style={{ fontSize: 13.5 }}>+ Add Staff Member</strong>
          <div className="grid-4">
            <input className="input" required placeholder="Full Name" value={staffForm.fullName} onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })} />
            <input className="input" type="email" required placeholder="Work Email" value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} />
            <select className="select" value={staffForm.role} onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}>
              <option value="admin">Admissions Admin</option>
              <option value="bursar">Bursar (Fees Only)</option>
              <option value="teacher">Class Teacher (Attendance)</option>
              <option value="owner">Co-Owner / Principal</option>
            </select>
            <input className="input" type="password" required minLength={6} placeholder="Temp Password (6+ chars)" value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} />
          </div>
          <div>
            <button type="submit" className="btn btn-emerald">Create Staff Account</button>
          </div>
        </form>
      </section>

      <section className="card" style={{ display: "grid", gap: 12 }}>
        <div>
          <h3 style={{ margin: 0 }}>Security &amp; Financial Audit Log ({auditLogs.length})</h3>
          <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13 }}>
            Immutable accountability trail of admission approvals, fee slip verifications, broadcasts, and roll-call submissions.
          </p>
        </div>
        {auditLogs.length === 0 ? (
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            No audit events recorded yet. Actions taken by Principals, Bursars, and Teachers appear here automatically.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Time (UTC)</th>
                  <th>Staff Actor</th>
                  <th>Action</th>
                  <th>Record</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ whiteSpace: "nowrap", fontSize: 12.5 }}>
                      <code>{log.createdAt.slice(0, 19).replace("T", " ")}</code>
                    </td>
                    <td>
                      <strong>{log.actorEmail}</strong>{" "}
                      <span className="badge badge-slate">{log.actorRole}</span>
                    </td>
                    <td>
                      <span className="badge badge-blue">{log.action}</span>
                    </td>
                    <td style={{ fontSize: 12.5 }}>
                      <code>{log.entityType}#{log.entityId}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ChangePasswordCard />
    </div>
  );
}

export default function SchoolSettingsPage() {
  return (
    <RoleGuard permission="school:settings">
      <SchoolSettingsPageInner />
    </RoleGuard>
  );
}
