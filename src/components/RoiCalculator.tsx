"use client";

import Link from "next/link";
import { useState } from "react";
import type { BillingCycle, PlanTier } from "@/types/domain";

const PLANS: Record<PlanTier, { label: string; rate: number; minMo: number; note: string }> = {
  starter: { label: "Starter", rate: 0.5, minMo: 25, note: "WhatsApp Intake + Roster + FAQ" },
  growth: { label: "Growth", rate: 1.0, minMo: 50, note: "AI Docs + Fees + Attendance + Reports" },
  pro: { label: "Pro", rate: 1.5, minMo: 75, note: "Dedicated WA Number + Multi-Campus" },
};

export function RoiCalculator() {
  const [pupils, setPupils] = useState(300);
  const [plan, setPlan] = useState<PlanTier>("growth");
  const [cycle, setCycle] = useState<BillingCycle>("termly");

  const p = PLANS[plan];
  const monthly = Math.max(pupils * p.rate, p.minMo);
  const cycleMult = cycle === "monthly" ? 1 : cycle === "termly" ? 3 : 10.8;
  const cycleCost = Math.round(monthly * cycleMult);

  // Conservative termly value model (printing saved + 2 extra enrolments + 4% faster fee recovery)
  const printingSaved = Math.round(pupils * 1.15);
  const enrolmentsWon = pupils >= 150 ? 900 : 450;
  const fasterFees = Math.round(pupils * 6.5);
  const termValue = printingSaved + enrolmentsWon + fasterFees;
  const termCost = monthly * 3;
  const roiMultiple = (termValue / Math.max(1, termCost)).toFixed(1);

  return (
    <div className="card" style={{ border: "2px solid var(--teal)", display: "grid", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 17 }}>Per-Pupil Subscription &amp; ROI Calculator</h3>
          <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
            Only active enrolled pupils are billed—applicants &amp; alumni are always free.
          </div>
        </div>
        <span className="badge badge-green">Live Estimator</span>
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginBottom: 4 }}>
          <span>Active Enrolled Pupils</span>
          <strong style={{ fontSize: 18, color: "var(--teal)" }}>{pupils.toLocaleString()} pupils</strong>
        </div>
        <input
          type="range"
          min={50}
          max={2000}
          step={10}
          value={pupils}
          onChange={(e) => setPupils(Number(e.target.value))}
          style={{ width: "100%", accentColor: "#0f766e", cursor: "pointer" }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: "var(--muted)" }}>
          <span>50</span>
          <span>500</span>
          <span>1,000</span>
          <span>2,000</span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        {(Object.keys(PLANS) as PlanTier[]).map((k) => (
          <button
            key={k}
            type="button"
            className={`btn ${plan === k ? "btn-primary" : "btn-outline"}`}
            style={{ padding: "5px 10px", fontSize: 12.5 }}
            onClick={() => setPlan(k)}
          >
            {PLANS[k].label} ${PLANS[k].rate.toFixed(2)}/mo
          </button>
        ))}
        <select
          aria-label="Billing Cycle"
          className="select"
          style={{ width: "auto", padding: "5px 10px", fontSize: 12.5, marginLeft: "auto" }}
          value={cycle}
          onChange={(e) => setCycle(e.target.value as BillingCycle)}
        >
          <option value="termly">Termly (3 mos)</option>
          <option value="monthly">Monthly</option>
          <option value="annual">Annual (10% off)</option>
        </select>
      </div>

      <div className="grid-2" style={{ gap: 10 }}>
        <div style={{ background: "#f8fafc", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
          <div className="kpi-label">
            {cycle === "monthly" ? "Monthly" : cycle === "termly" ? "Termly (3 mo)" : "Annual"} Plan Cost
          </div>
          <div style={{ fontSize: 25, fontWeight: 800, color: "var(--navy)" }}>
            ${cycleCost.toLocaleString()}
          </div>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>
            ${monthly.toLocaleString()}/mo • {p.note}
          </div>
        </div>

        <div style={{ background: "var(--emerald-soft)", border: "1px solid #86efac", borderRadius: 8, padding: 12 }}>
          <div className="kpi-label" style={{ color: "#065f46" }}>Est. Termly School Value</div>
          <div style={{ fontSize: 25, fontWeight: 800, color: "var(--emerald)" }}>
            ${termValue.toLocaleString()}+
          </div>
          <div style={{ fontSize: 12, color: "#065f46", fontWeight: 600 }}>
            ~{roiMultiple}x ROI every term
          </div>
        </div>
      </div>

      <div style={{ fontSize: 12.5, color: "#334155", background: "#f8fafc", padding: "9px 12px", borderRadius: 7, border: "1px solid var(--border)" }}>
        • Paper forms, circulars &amp; receipt books saved: <strong>${printingSaved.toLocaleString()}/term</strong><br />
        • Extra enrolments captured via 24/7 WhatsApp desk: <strong>${enrolmentsWon.toLocaleString()}/term</strong><br />
        • Faster on-time fee collection &amp; zero slip leakage: <strong>${fasterFees.toLocaleString()}/term</strong>
      </div>

      <Link href="/onboarding" className="btn btn-emerald" style={{ width: "100%", padding: "10px 14px" }}>
        Start Your 14-Day Zero-Risk Pilot →
      </Link>
    </div>
  );
}
