export interface CommitteeLead {
  id: string;
  fullName: string;
  avatarUrl: string | null;
}

export interface CommitteeItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string | null;
  lead: CommitteeLead | null;
}

export interface AnnouncementAuthor {
  id: string;
  fullName: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  slug: string;
  content: string;
  isPinned: boolean;
  publishedAt: string;
  author: AnnouncementAuthor;
}

export interface SponsorItem {
  id: string;
  name: string;
  logoUrl: string | null;
  websiteUrl: string | null;
  tier: string;
}

export type ApplicationType = "MEMBERSHIP" | "COMMITTEE";
export type ApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface CreateApplicationPayload {
  type: ApplicationType;
  fullName: string;
  email: string;
  phone?: string;
  studentNumber?: string;
  department: string;
  grade: string;
  motivation: string;
  committeeId?: string;
}

export interface ApplicationResult {
  id: string;
  type: ApplicationType;
  status: ApplicationStatus;
  createdAt: string;
}
