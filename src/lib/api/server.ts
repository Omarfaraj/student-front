import { cookies } from "next/headers";
import type { School, SessionUser, TenantUsage } from "@/types/domain";

function getBackendUrl(): string {
  return (
    process.env.BACKEND_API_URL || "https://student-waaa-production.up.railway.app"
  ).replace(/\/$/, "");
}

async function backendFetch(path: string): Promise<Response> {
  const cookieHeader = (await cookies()).toString();
  return fetch(`${getBackendUrl()}${path}`, {
    headers: cookieHeader ? { cookie: cookieHeader } : undefined,
    cache: "no-store",
  });
}

export async function getSessionFromBackend(): Promise<SessionUser | null> {
  try {
    const res = await backendFetch("/api/auth/me");
    if (!res.ok) return null;
    const data = (await res.json()) as { authenticated?: boolean; user?: SessionUser | null };
    return data.authenticated && data.user ? data.user : null;
  } catch {
    return null;
  }
}

export async function fetchSchoolsFromBackend(): Promise<School[]> {
  try {
    const res = await backendFetch("/api/schools");
    if (!res.ok) return [];
    const data = (await res.json()) as { schools?: School[] };
    return data.schools ?? [];
  } catch {
    return [];
  }
}

export interface SuperAdminBillingReport {
  totalSchools: number;
  totalBillablePupils: number;
  totalMrrUsd: number;
  totalEstApiCostUsd: number;
  schools: Array<{
    school: School;
    activePupils: number;
    nonBillableCount: number;
    monthlyEquivalent: number;
    cycleInvoice: number;
    usage: TenantUsage;
    estApiCost: number;
  }>;
}

export async function fetchBillingFromBackend(): Promise<SuperAdminBillingReport | null> {
  try {
    const res = await backendFetch("/api/super-admin/billing");
    if (!res.ok) return null;
    return (await res.json()) as SuperAdminBillingReport;
  } catch {
    return null;
  }
}
