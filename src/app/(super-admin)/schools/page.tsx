import Link from "next/link";
import { SuperAdminNav } from "@/components/SuperAdminNav";
import { ChangePasswordCard } from "@/components/ChangePasswordCard";
import { WhatsAppRoutingEditor } from "@/components/WhatsAppRoutingEditor";
import { redirect } from "next/navigation";
import { fetchBillingFromBackend, getSessionFromBackend } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function SuperAdminSchoolsPage() {
  const session = await getSessionFromBackend();
  if (!session) redirect("/login?next=/schools");
  if (session.role !== "super_admin") redirect("/dashboard");

  const report = await fetchBillingFromBackend();
  if (!report) redirect("/dashboard");

  return (
    <div>
      <SuperAdminNav email={session.email} />

      <main className="container" style={{ display: "grid", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>Multi-School Tenant Directory</h1>
            <p style={{ margin: "2px 0 0", color: "var(--muted)", fontSize: 13.5 }}>
              Platform-wide overview of onboarded schools, dedicated Meta WhatsApp number routing, and
              active-pupil enrollment.
            </p>
          </div>
          <Link href="/onboarding" className="btn btn-emerald">+ Provision New School</Link>
        </div>

        <section className="card">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>School Tenant</th>
                  <th>WhatsApp Number Routing</th>
                  <th>Active Pupils (Billable)</th>
                  <th>Applicants (Free)</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {report.schools.map((row) => (
                  <tr key={row.school.id}>
                    <td>
                      <strong>{row.school.name}</strong>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>
                        Code: <code>JOIN-{row.school.joinCode}</code>
                      </div>
                    </td>
                    <td>
                      <WhatsAppRoutingEditor
                        schoolId={row.school.id}
                        initialMode={row.school.whatsappMode}
                        initialPhoneNumberId={row.school.waPhoneNumberId}
                      />
                    </td>
                    <td><strong>{row.activePupils}</strong></td>
                    <td>{row.nonBillableCount}</td>
                    <td>{row.school.planTier.toUpperCase()} (${row.school.ratePerPupil.toFixed(2)}/mo)</td>
                    <td>
                      <span className={`badge ${row.school.status === "active" ? "badge-green" : "badge-blue"}`}>
                        {row.school.status}
                      </span>
                    </td>
                    <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <Link href={`/dashboard?schoolId=${row.school.id}`} className="btn btn-outline" style={{ padding: "4px 9px", fontSize: 12 }}>
                        Support Portal
                      </Link>
                      <a
                        href={`/api/pdfs/qr-poster/${row.school.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline"
                        style={{ padding: "4px 9px", fontSize: 12 }}
                      >
                        QR PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <ChangePasswordCard accountEmail={session.email} />
      </main>
    </div>
  );
}
