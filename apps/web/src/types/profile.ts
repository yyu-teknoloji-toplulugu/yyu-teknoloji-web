import type { UserRole } from "@/types/admin";

export type MembershipLifecycleStatus =
  | "PENDING"
  | "APPROVED"
  | "ACTIVATION_PENDING"
  | "ACTIVE"
  | "SUSPENDED"
  | "REVOKED";

export interface MemberProfile {
  id: string;
  email: string;
  fullName: string;
  department: string | null;
  studentNumber: string | null;
  phone: string | null;
  avatarUrl: string | null;
  role: UserRole;
  membershipStatus: MembershipLifecycleStatus | string | null;
  createdAt: string | null;
}

export interface UpdateMemberProfilePayload {
  fullName: string;
  department?: string | null;
  studentNumber?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
}

export interface ProfileFetchResult {
  profile: MemberProfile | null;
  source: "profile" | "auth-me" | null;
  warning: string | null;
  error: string | null;
}
