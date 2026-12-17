import { apiRequest } from "@/lib/api/client";

export interface ActivationVerifyResult {
  valid: boolean;
  fullName: string;
  emailMasked: string;
  department?: string | null;
  existingAccount: boolean;
  expiresAt: string;
}

export async function verifyActivationToken(
  token: string,
): Promise<ActivationVerifyResult> {
  const { data } = await apiRequest<ActivationVerifyResult>(
    "/auth/activation/verify",
    {
      method: "POST",
      body: { token },
    },
  );
  return data;
}

export async function completeAccountActivation(payload: {
  token: string;
  password?: string;
  currentPassword?: string;
}): Promise<{ activated: boolean; message: string }> {
  const { data } = await apiRequest<{ activated: boolean; message: string }>(
    "/auth/activation/complete",
    {
      method: "POST",
      body: payload,
    },
  );
  return data;
}

export async function resendActivationEmail(
  email: string,
): Promise<{ accepted: boolean; message: string }> {
  const { data } = await apiRequest<{ accepted: boolean; message: string }>(
    "/auth/activation/resend",
    {
      method: "POST",
      body: { email },
    },
  );
  return data;
}

export async function requestPasswordReset(
  email: string,
): Promise<{ accepted: boolean; message: string }> {
  const { data } = await apiRequest<{ accepted: boolean; message: string }>(
    "/auth/forgot-password",
    {
      method: "POST",
      body: { email },
    },
  );
  return data;
}

export async function confirmPasswordReset(payload: {
  token: string;
  newPassword: string;
}): Promise<{ reset: boolean; message: string }> {
  const { data } = await apiRequest<{ reset: boolean; message: string }>(
    "/auth/reset-password",
    {
      method: "POST",
      body: payload,
    },
  );
  return data;
}
