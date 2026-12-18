import { apiRequest } from "@/lib/api/client";

export type MembershipStatus =
  | "PENDING"
  | "APPROVED"
  | "ACTIVATION_PENDING"
  | "ACTIVE"
  | "SUSPENDED"
  | "REVOKED";

export interface AdminMemberItem {
  id: string;
  userId: string | null;
  applicationId: string | null;
  fullName: string;
  email: string;
  department: string | null;
  status: MembershipStatus;
  approvedAt: string | null;
  activatedAt: string | null;
  suspendedAt: string | null;
  revokedAt: string | null;
  statusReason: string | null;
  createdAt: string;
  userRole: string | null;
  latestToken: {
    expiresAt: string;
    usedAt: string | null;
    revokedAt: string | null;
  } | null;
}

export interface LegacyApprovedApplicationItem {
  id: string;
  fullName: string;
  email: string;
  department: string;
  reviewedAt: string | null;
  createdAt: string;
}

export interface AdminMembersListResponse {
  items: AdminMemberItem[];
  total: number;
  page: number;
  limit: number;
  stats: {
    total: number;
    active: number;
    activationPending: number;
    suspended: number;
  };
  legacyApprovedApplications: LegacyApprovedApplicationItem[];
}

export interface AdminMemberDetail extends AdminMemberItem {
  studentNumber: string | null;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    isActive: boolean;
    createdAt: string;
  } | null;
  application: {
    id: string;
    status: string;
    grade: string;
    createdAt: string;
    reviewedAt: string | null;
  } | null;
  approvedBy: { id: string; fullName: string } | null;
  emailDeliveries: Array<{
    id: string;
    templateType: string;
    status: string;
    attempts: number;
    lastError: string | null;
    sentAt: string | null;
    createdAt: string;
  }>;
}

export async function listAdminMembers(
  accessToken: string,
  params: { page?: number; limit?: number; q?: string; status?: string },
): Promise<AdminMembersListResponse> {
  const { data } = await apiRequest<AdminMembersListResponse>("/admin/members", {
    method: "GET",
    accessToken,
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      q: params.q || undefined,
      status: params.status || undefined,
    },
  });
  return data;
}

export async function getAdminMemberDetail(
  accessToken: string,
  id: string,
): Promise<AdminMemberDetail> {
  const { data } = await apiRequest<AdminMemberDetail>(
    `/admin/members/${encodeURIComponent(id)}`,
    {
      method: "GET",
      accessToken,
    },
  );
  return data;
}

export async function inviteMemberFromApplication(
  accessToken: string,
  applicationId: string,
): Promise<{
  membershipId: string;
  emailDeliveryStatus: string;
  emailError: string | null;
}> {
  const { data } = await apiRequest<{
    membershipId: string;
    emailDeliveryStatus: string;
    emailError: string | null;
  }>(
    `/admin/members/invite-from-application/${encodeURIComponent(applicationId)}`,
    {
      method: "POST",
      accessToken,
      body: {},
    },
  );
  return data;
}

export async function resendAdminMemberActivation(
  accessToken: string,
  membershipId: string,
): Promise<{
  membershipId: string;
  emailDeliveryStatus: string;
  emailError: string | null;
}> {
  const { data } = await apiRequest<{
    membershipId: string;
    emailDeliveryStatus: string;
    emailError: string | null;
  }>(`/admin/members/${encodeURIComponent(membershipId)}/resend-activation`, {
    method: "POST",
    accessToken,
    body: {},
  });
  return data;
}

export async function updateAdminMembershipStatus(
  accessToken: string,
  membershipId: string,
  payload: { status: "ACTIVE" | "SUSPENDED" | "REVOKED"; reason?: string },
): Promise<{ id: string; status: MembershipStatus }> {
  const { data } = await apiRequest<{ id: string; status: MembershipStatus }>(
    `/admin/members/${encodeURIComponent(membershipId)}/status`,
    {
      method: "PATCH",
      accessToken,
      body: payload,
    },
  );
  return data;
}
