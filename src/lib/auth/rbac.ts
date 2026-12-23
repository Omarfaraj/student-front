import type { StaffRole } from "@/types/domain";

export type Permission =
  | "platform:manage_schools"
  | "school:dashboard"
  | "school:settings"
  | "admissions:approve"
  | "pupils:read_all"
  | "pupils:read_own_class"
  | "pupils:create_walkin"
  | "fees:view"
  | "fees:verify_payment"
  | "attendance:mark"
  | "broadcasts:send_school"
  | "exports:download";

const ROLE_PERMISSIONS: Record<StaffRole, ReadonlySet<Permission>> = {
  super_admin: new Set([
    "platform:manage_schools",
    "school:dashboard",
    "school:settings",
    "admissions:approve",
    "pupils:read_all",
    "pupils:create_walkin",
    "fees:view",
    "fees:verify_payment",
    "attendance:mark",
    "broadcasts:send_school",
    "exports:download",
  ]),
  owner: new Set([
    "school:dashboard",
    "school:settings",
    "admissions:approve",
    "pupils:read_all",
    "pupils:create_walkin",
    "fees:view",
    "fees:verify_payment",
    "attendance:mark",
    "broadcasts:send_school",
    "exports:download",
  ]),
  admin: new Set([
    "school:dashboard",
    "admissions:approve",
    "pupils:read_all",
    "pupils:create_walkin",
    "broadcasts:send_school",
    "exports:download",
  ]),
  bursar: new Set([
    "school:dashboard",
    "pupils:read_all",
    "fees:view",
    "fees:verify_payment",
    "exports:download",
  ]),
  teacher: new Set([
    "school:dashboard",
    "pupils:read_own_class",
    "attendance:mark",
  ]),
};

export function hasPermission(role: StaffRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].has(permission);
}
