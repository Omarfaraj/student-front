"use client";

import { RoleGuard } from "@/components/RoleGuard";

import { useState } from "react";
import { useSchool } from "@/components/SchoolContext";

function FeesPageInner() {
  const { overview, loading, refresh } = useSchool();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  if (loading || !overview) {
    return <div className="card">Loading fees &amp; payment slips...</div>;
  }

  const { school, pupils, invoices, payments } = overview;
  const pupilMap = new Map(pupils.map((p) => [p.id, p]));
  const invoiceMap = new Map(invoices.map((i) => [i.id, i]));
  const pendingPayments = payments.filter((p) => p.verificationStatus === "pending");

  async function handleVerify(paymentId: number) {
    setBusyId(paymentId);
    setToast(null);
    try {
      const res = await fetch(`/api/payments/${paymentId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schoolId: school.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");
      setToast(
        `Verified payment ${data.payment.receiptNo} for ${data.pupil.fullName} — Official PDF Receipt sent to parent on WhatsApp!`,
      );
      await refresh();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Error verifying payment");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 23 }}>Fees, Payment Slips &amp; Receipts</h1>
        <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
          Parents send bank or mobile-money screenshots in WhatsApp. Confirm them in 1 click to
          update balances and dispatch serialized PDF receipts.
        </p>
      </div>

      {toast && (
        <div className="card" style={{ background: "var(--emerald-soft)", borderColor: "#6ee7b7", color: "#065f46" }}>
          {toast}
        </div>
      )}

      <section className="card" style={{ display: "grid", gap: 12 }}>
        <h3 style={{ margin: 0 }}>Pending WhatsApp Payment Slips ({pendingPayments.length})</h3>
        {pendingPayments.length === 0 ? (
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5 }}>
            No unverified payment slips right now. Parents can send one anytime via WhatsApp.
          </p>
        ) : (
          pendingPayments.map((pay) => {
            const pupil = pupilMap.get(pay.pupilId);
            const inv = invoiceMap.get(pay.invoiceId);
            return (
              <div
                key={pay.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: 12,
                  border: "1px solid #fde68a",
                  background: "#fffbeb",
                  borderRadius: 8,
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <div>
                  <strong>{pupil?.fullName}</strong> ({inv?.invoiceNo})
                  <div style={{ fontSize: 13, color: "#78350f" }}>
                    AI Parsed Amount: <strong>{school.currency} {pay.amount.toFixed(2)}</strong> •
                    Ref: <code>{pay.txReference}</code> • Method: {pay.method.replace("_", " ")} •
                    File: <code>{pay.proofFileName}</code>
                  </div>
                  {pay.proofPreviewUrl && (
                    <a href={pay.proofPreviewUrl} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 8 }}>
                      <img
                        src={pay.proofPreviewUrl}
                        alt={pay.proofFileName ?? "Payment Slip"}
                        style={{ maxWidth: 260, maxHeight: 120, objectFit: "contain", borderRadius: 6, border: "1px solid #f59e0b", background: "#ffffff" }}
                      />
                    </a>
                  )}
                </div>
                <button
                  className="btn btn-emerald"
                  disabled={busyId === pay.id}
                  onClick={() => handleVerify(pay.id)}
                >
                  {busyId === pay.id ? "Confirming..." : "1-Click Confirm & Send Receipt PDF"}
                </button>
              </div>
            );
          })
        )}
      </section>

      <section className="card">
        <h3 style={{ marginTop: 0 }}>Term Fee Invoices &amp; Verified Receipts</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Invoice No</th>
                <th>Pupil</th>
                <th>Total Due</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Status</th>
                <th>Receipts</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => {
                const pupil = pupilMap.get(inv.pupilId);
                const balance = Math.max(0, inv.totalDue - inv.amountPaid);
                const invReceipts = payments.filter(
                  (p) => p.invoiceId === inv.id && p.verificationStatus === "verified",
                );
                return (
                  <tr key={inv.id}>
                    <td><code>{inv.invoiceNo}</code></td>
                    <td>
                      <strong>{pupil?.fullName}</strong>
                      {inv.discountAmount > 0 && (
                        <div style={{ fontSize: 11.5, color: "var(--emerald)" }}>
                          Sibling discount: -{school.currency} {inv.discountAmount.toFixed(2)}
                        </div>
                      )}
                    </td>
                    <td>{school.currency} {inv.totalDue.toFixed(2)}</td>
                    <td>{school.currency} {inv.amountPaid.toFixed(2)}</td>
                    <td><strong>{school.currency} {balance.toFixed(2)}</strong></td>
                    <td>
                      <span
                        className={`badge ${
                          inv.status === "paid"
                            ? "badge-green"
                            : inv.status === "partial"
                              ? "badge-amber"
                              : "badge-red"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {invReceipts.map((r) => (
                        <a
                          key={r.id}
                          href={`/api/pdfs/receipt/${r.id}?schoolId=${school.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline"
                          style={{ padding: "3px 8px", fontSize: 12 }}
                        >
                          {r.receiptNo} PDF
                        </a>
                      ))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function FeesPage() {
  return (
    <RoleGuard permission="fees:view">
      <FeesPageInner />
    </RoleGuard>
  );
}
