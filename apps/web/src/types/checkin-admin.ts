import type { AdminEventListItem } from "@/types/event-admin";

export type ScannerState =
  | "IDLE"
  | "REQUESTING_PERMISSION"
  | "CAMERA_READY"
  | "SCANNING"
  | "QR_DETECTED"
  | "PROCESSING"
  | "SUCCESS"
  | "ALREADY_CHECKED_IN"
  | "INVALID_TICKET"
  | "WRONG_EVENT"
  | "CANCELLED_REGISTRATION"
  | "CAMERA_ERROR"
  | "NETWORK_ERROR"
  | "PERMISSION_DENIED"
  | "UNAUTHORIZED"
  | "VALIDATION_ERROR"
  | "PAUSED"
  | "STOPPED";

export interface CheckInRequest {
  eventId: string;
  qrToken: string;
}

export interface CheckInAttendee {
  id: string;
  fullName: string;
  email: string;
  department: string | null;
  studentNumber: string | null;
}

export interface CheckInResponse {
  alreadyCheckedIn: boolean;
  status: "ATTENDED";
  checkedInAt: string | null;
  attendee: CheckInAttendee;
}

export type CheckInOutcomeCode =
  | "SUCCESS"
  | "ALREADY_CHECKED_IN"
  | "INVALID_TICKET"
  | "WRONG_EVENT"
  | "CANCELLED_REGISTRATION"
  | "UNAUTHORIZED"
  | "NETWORK_ERROR"
  | "VALIDATION_ERROR";

export interface CheckInResult {
  ok: boolean;
  outcome: CheckInOutcomeCode;
  message: string;
  data?: CheckInResponse;
  isMockData: boolean;
}

export interface CheckInError {
  statusCode: number;
  outcome: CheckInOutcomeCode;
  message: string;
}

export type CheckInEvent = AdminEventListItem;
