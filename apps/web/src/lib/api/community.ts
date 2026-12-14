import {
  mockAnnouncements,
  mockCommittees,
  mockSponsors,
} from "@/mocks/community";
import type {
  AnnouncementItem,
  ApplicationResult,
  CommitteeItem,
  CreateApplicationPayload,
  SponsorItem,
} from "@/types/community";

export async function getCommittees(): Promise<CommitteeItem[]> {
  return mockCommittees;
}

export async function getAnnouncements(
  search?: string,
): Promise<AnnouncementItem[]> {
  const query = search?.trim().toLocaleLowerCase("tr") ?? "";
  const sorted = [...mockAnnouncements].sort((a, b) => {
    if (a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1;
    }
    return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  });

  if (!query) {
    return sorted;
  }

  return sorted.filter((item) =>
    [item.title, item.content].some((field) =>
      field.toLocaleLowerCase("tr").includes(query),
    ),
  );
}

export async function getSponsors(): Promise<SponsorItem[]> {
  return mockSponsors;
}

export async function submitApplication(
  payload: CreateApplicationPayload,
): Promise<ApplicationResult> {
  if (payload.type === "COMMITTEE" && !payload.committeeId) {
    throw new Error("Komite başvuruları için komite seçimi zorunludur.");
  }

  return {
    id: `mock-${Date.now()}`,
    type: payload.type,
    status: "PENDING",
    createdAt: new Date().toISOString(),
  };
}
