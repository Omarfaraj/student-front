"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type {
  AttendanceRecord,
  FeeInvoice,
  Guardian,
  PaymentRecord,
  Pupil,
  PupilDocument,
  School,
  SchoolClass,
  SessionUser,
  TenantUsage,
} from "@/types/domain";

export interface SchoolOverviewPayload {
  school: School;
  classes: SchoolClass[];
  guardians: Guardian[];
  pupils: Pupil[];
  documents: PupilDocument[];
  invoices: FeeInvoice[];
  payments: PaymentRecord[];
  todayAttendance: AttendanceRecord[];
  usage: TenantUsage;
  kpis: {
    activePupilCount: number;
    pendingApplicationCount: number;
    pendingPaymentCount: number;
    totalInvoiced: number;
    totalCollected: number;
    totalOutstanding: number;
    attendancePct: number;
    currentSubscriptionDue: number;
  };
}

interface SchoolContextValue {
  user: SessionUser | null;
  schools: School[];
  selectedSchoolId: number;
  setSelectedSchoolId: (id: number) => void;
  overview: SchoolOverviewPayload | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const SchoolContext = createContext<SchoolContextValue | null>(null);

export function SchoolProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchoolId, setSelectedSchoolIdState] = useState<number>(0);
  const [overview, setOverview] = useState<SchoolOverviewPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const bootstrap = useCallback(async () => {
    setLoading(true);
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      if (!meRes.ok) {
        router.replace("/login");
        return;
      }
      const meData = (await meRes.json()) as { user: SessionUser };
      setUser(meData.user);

      const sRes = await fetch("/api/schools", { cache: "no-store" });
      if (!sRes.ok) return;
      const sData = (await sRes.json()) as { schools: School[] };
      setSchools(sData.schools);

      if (meData.user.role !== "super_admin" && meData.user.schoolId) {
        setSelectedSchoolIdState(meData.user.schoolId);
      } else {
        const urlSchoolId = Number(
          new URLSearchParams(window.location.search).get("schoolId") || "0",
        );
        const storedId = Number(window.localStorage.getItem("schoolflow_school_id") || "0");
        const initial =
          sData.schools.find((s) => s.id === urlSchoolId)?.id ??
          sData.schools.find((s) => s.id === storedId)?.id ??
          sData.schools[0]?.id ??
          1;
        setSelectedSchoolIdState(initial);
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  const loadOverview = useCallback(async (schoolId: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/schools/${schoolId}/overview`, { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (res.ok) {
        setOverview((await res.json()) as SchoolOverviewPayload);
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (selectedSchoolId > 0) {
      void loadOverview(selectedSchoolId);
    }
  }, [selectedSchoolId, loadOverview]);

  const setSelectedSchoolId = useCallback(
    (id: number) => {
      if (user && user.role !== "super_admin") return; // Regular staff locked to their own school
      setSelectedSchoolIdState(id);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("schoolflow_school_id", String(id));
      }
    },
    [user],
  );

  const refresh = useCallback(async () => {
    if (selectedSchoolId > 0) {
      await loadOverview(selectedSchoolId);
    }
  }, [loadOverview, selectedSchoolId]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.replace("/login");
    router.refresh();
  }, [router]);

  return (
    <SchoolContext.Provider
      value={{
        user,
        schools,
        selectedSchoolId,
        setSelectedSchoolId,
        overview,
        loading,
        refresh,
        logout,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchool() {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error("useSchool must be used inside SchoolProvider");
  return ctx;
}
